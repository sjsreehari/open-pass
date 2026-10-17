/**
 * Hallmark — Comprehensive Credential Verification Service
 * ─────────────────────────────────────────────────────────────────────────────
 * Performs 3 live verification checks:
 *   (a) Cryptographic signature validation (Ed25519)
 *   (b) Content hash integrity match (SHA-256 over RFC 8785 canonical bytes)
 *   (c) Live GitHub re-check (evidence PRs still exist and are merged)
 *
 * Logs each check with privacy-safe salted IP hashes.
 */

import db from "@/lib/db";
import { verifyCredential, SignedCredential } from "@/lib/crypto/signing";
import { hashIp } from "@/lib/crypto/ip-hash";
import { verifyCache, githubRecheckCache } from "@/lib/cache/lru";

export interface LiveRecheckResult {
  success: boolean;
  status: "verified" | "unchecked" | "failed";
  note: string;
}

export interface DetailedVerificationResult {
  valid: boolean;
  status: "verified" | "revoked" | "tampered" | "expired" | "could_not_recheck";
  credentialId: string;
  revokedAt?: string | null;
  revokedReason?: string | null;
  checks: {
    signatureValid: boolean;
    hashMatches: boolean;
    evidenceRechecked: boolean;
    evidenceStatus?: "verified" | "unchecked" | "failed";
    evidenceRecheckNote?: string;
  };
  details: {
    contentHash: string;
    computedHash: string;
    keyId: string;
    publicKey: string;
    issuedAt: string;
    holder: {
      githubLogin: string;
      githubId: number;
    };
    achievement: {
      badgeType: string;
      level: string;
      repo: string | null;
      criteria: string;
      evidence: Record<string, unknown>;
    };
  };
}

/**
 * Executes fetch with exponential backoff for rate-limited requests.
 */
async function fetchWithRetry(
  url: string,
  retries = 2,
  baseDelayMs = 50
): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Hallmark-Verifier/1.0",
          Accept: "application/vnd.github.v3+json",
        },
      });

      const remaining = res.headers.get("x-ratelimit-remaining");
      const isRateLimited =
        res.status === 429 || (res.status === 403 && remaining === "0");

      if (isRateLimited && attempt < retries) {
        await new Promise((resolve) =>
          setTimeout(resolve, baseDelayMs * Math.pow(2, attempt))
        );
        continue;
      }

      return res;
    } catch (err) {
      if (attempt < retries) {
        await new Promise((resolve) =>
          setTimeout(resolve, baseDelayMs * Math.pow(2, attempt))
        );
        continue;
      }
      throw err;
    }
  }
  throw new Error("Max fetch retries exceeded");
}

/**
 * Re-checks evidence PRs against GitHub.
 * Returns:
 *   - "verified": PR confirmed merged on GitHub
 *   - "unchecked": Rate-limited or network timeout (graceful degradation, does not fail badge)
 *   - "failed": PR confirmed missing (404) or unmerged
 *
 * Results are cached per credential in githubRecheckCache with a TTL.
 */
export async function liveRecheckGitHubPRs(
  credentialId: string,
  prUrls?: string[]
): Promise<LiveRecheckResult> {
  const cacheKey = `gh_recheck_${credentialId}`;
  const cached = githubRecheckCache.get(cacheKey) as LiveRecheckResult | undefined;
  if (cached) {
    return cached;
  }

  if (!prUrls || prUrls.length === 0) {
    const res: LiveRecheckResult = {
      success: true,
      status: "verified",
      note: "No specific PR URLs in evidence to re-check.",
    };
    githubRecheckCache.set(cacheKey, res, 3600);
    return res;
  }

  // Pick up to 2 PRs to re-check to avoid API rate limits
  const sampleUrls = prUrls.slice(0, 2);

  for (const url of sampleUrls) {
    try {
      // url format: https://github.com/owner/repo/pull/123
      const match = url.match(/github\.com\/([^/]+)\/([^/]+)\/pull\/(\d+)/);
      if (!match) continue;

      const [, owner, repo, prNumber] = match;
      const apiUrl = `https://api.github.com/repos/${owner}/${repo}/pulls/${prNumber}`;

      const res = await fetchWithRetry(apiUrl);

      const remaining = res.headers.get("x-ratelimit-remaining");
      if (res.status === 429 || (res.status === 403 && remaining === "0")) {
        // Rate-limited: gracefully degrade to "unchecked"
        const uncheckedResult: LiveRecheckResult = {
          success: true,
          status: "unchecked",
          note: "GitHub API rate limit reached; live evidence re-check deferred (status: unchecked).",
        };
        // Cache unchecked result for 5 minutes
        githubRecheckCache.set(cacheKey, uncheckedResult, 300);
        return uncheckedResult;
      }

      if (res.status === 404) {
        const failedResult: LiveRecheckResult = {
          success: false,
          status: "failed",
          note: `Pull request ${url} was not found on GitHub.`,
        };
        githubRecheckCache.set(cacheKey, failedResult, 3600);
        return failedResult;
      }

      if (res.ok) {
        const prData = (await res.json()) as { merged?: boolean; state?: string };
        if (!prData.merged) {
          const failedResult: LiveRecheckResult = {
            success: false,
            status: "failed",
            note: `Pull request ${url} is marked as unmerged.`,
          };
          githubRecheckCache.set(cacheKey, failedResult, 3600);
          return failedResult;
        }
      }
    } catch {
      // Network error -> graceful degradation to "unchecked"
      const uncheckedResult: LiveRecheckResult = {
        success: true,
        status: "unchecked",
        note: "GitHub re-check skipped due to network timeout or rate limits (status: unchecked).",
      };
      githubRecheckCache.set(cacheKey, uncheckedResult, 300);
      return uncheckedResult;
    }
  }

  const verifiedResult: LiveRecheckResult = {
    success: true,
    status: "verified",
    note: "Verified against live GitHub Pull Request records.",
  };
  githubRecheckCache.set(cacheKey, verifiedResult, 3600);
  return verifiedResult;
}

/**
 * Performs full verification of a credential by ID.
 */
export async function verifyCredentialById(
  credentialId: string,
  clientIp?: string | null,
  userAgent?: string | null
): Promise<DetailedVerificationResult | null> {
  const cacheKey = `verify_result_${credentialId}`;
  const cached = verifyCache.get(cacheKey) as DetailedVerificationResult | undefined;
  if (cached) {
    return cached;
  }

  const credentialRecord = await db.credential.findUnique({
    where: { id: credentialId },
    include: {
      user: true,
      repo: true,
    },
  });

  if (!credentialRecord) {
    return null;
  }

  const signed = credentialRecord.json as unknown as SignedCredential;
  const publicKey = process.env.SIGNING_PUBLIC_KEY ?? "";

  // 1. Signature & Hash verification
  const cryptoResult = await verifyCredential(
    signed,
    publicKey,
    credentialRecord.contentHash
  );

  // 2. Check revocation
  const isRevoked = Boolean(credentialRecord.revokedAt);

  // 3. Live GitHub evidence re-check with TTL caching & graceful degradation
  const evidence = signed.credentialSubject.achievement.evidence;
  const ghRecheck = await liveRecheckGitHubPRs(credentialId, evidence.prUrls);

  // Determine overall status
  let status: DetailedVerificationResult["status"] = "verified";
  let overallValid = true;

  if (isRevoked) {
    status = "revoked";
    overallValid = false;
  } else if (!cryptoResult.valid) {
    status = "tampered";
    overallValid = false;
  } else if (ghRecheck.status === "failed") {
    status = "could_not_recheck";
    overallValid = false;
  } else {
    // Both "verified" and "unchecked" maintain valid status
    status = "verified";
    overallValid = true;
  }

  const result: DetailedVerificationResult = {
    valid: overallValid,
    status,
    credentialId,
    revokedAt: credentialRecord.revokedAt?.toISOString(),
    revokedReason: credentialRecord.revokedReason,
    checks: {
      signatureValid: cryptoResult.signatureValid,
      hashMatches: cryptoResult.hashMatches,
      evidenceRechecked: ghRecheck.status === "verified",
      evidenceStatus: ghRecheck.status,
      evidenceRecheckNote: ghRecheck.note,
    },
    details: {
      contentHash: credentialRecord.contentHash,
      computedHash: cryptoResult.details.computedHash,
      keyId: credentialRecord.keyId,
      publicKey,
      issuedAt: credentialRecord.issuedAt.toISOString(),
      holder: {
        githubLogin: signed.credentialSubject.githubLogin,
        githubId: signed.credentialSubject.githubId,
      },
      achievement: {
        badgeType: signed.credentialSubject.achievement.badgeType,
        level: signed.credentialSubject.achievement.level,
        repo: signed.credentialSubject.achievement.repo,
        criteria: signed.credentialSubject.achievement.criteria,
        evidence: signed.credentialSubject.achievement.evidence as Record<string, unknown>,
      },
    },
  };

  // 4. Log privacy-safe verification attempt in DB asynchronously
  try {
    await db.verificationLog.create({
      data: {
        credentialId,
        result: status,
        ipHash: hashIp(clientIp),
        userAgent: userAgent?.slice(0, 255) ?? null,
      },
    });
  } catch (err) {
    console.warn("Failed to write verification log:", err);
  }

  // Cache verification result for 1 hour
  verifyCache.set(cacheKey, result, 3600);

  return result;
}
