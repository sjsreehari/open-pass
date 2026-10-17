import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { liveRecheckGitHubPRs, verifyCredentialById } from "@/lib/credentials/verifier";
import { githubRecheckCache, verifyCache } from "@/lib/cache/lru";
import { generateKeyPair, signCredential } from "@/lib/crypto/signing";
import { buildUnsignedCredential } from "@/lib/credentials/issuer";

// Mock the database
vi.mock("@/lib/db", () => ({
  default: {
    credential: {
      findUnique: vi.fn(),
    },
    verificationLog: {
      create: vi.fn().mockResolvedValue({ id: "log-1" }),
    },
  },
}));

import db from "@/lib/db";

describe("Live Recheck & Credential Verifier", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    githubRecheckCache.clear();
    verifyCache.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  describe("liveRecheckGitHubPRs", () => {
    it("returns verified when no PR URLs are provided", async () => {
      const result = await liveRecheckGitHubPRs("cred-empty-pr", []);
      expect(result.success).toBe(true);
      expect(result.status).toBe("verified");
      expect(result.note).toContain("No specific PR URLs");
    });

    it("returns cached result if already present in githubRecheckCache", async () => {
      githubRecheckCache.set(
        "gh_recheck_cached-cred",
        { success: true, status: "verified", note: "From cache" },
        3600
      );

      const fetchMock = vi.fn();
      globalThis.fetch = fetchMock;

      const result = await liveRecheckGitHubPRs("cached-cred", [
        "https://github.com/org/repo/pull/1",
      ]);
      expect(result.status).toBe("verified");
      expect(result.note).toBe("From cache");
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("marks verified when GitHub confirms the PR is merged", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "x-ratelimit-remaining": "50" }),
        json: async () => ({ merged: true, state: "closed" }),
      } as unknown as Response);

      const result = await liveRecheckGitHubPRs("cred-merged", [
        "https://github.com/acme/project/pull/42",
      ]);

      expect(result.success).toBe(true);
      expect(result.status).toBe("verified");
    });

    it("marks failed when PR is not merged", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "x-ratelimit-remaining": "50" }),
        json: async () => ({ merged: false, state: "open" }),
      } as unknown as Response);

      const result = await liveRecheckGitHubPRs("cred-unmerged", [
        "https://github.com/acme/project/pull/42",
      ]);

      expect(result.success).toBe(false);
      expect(result.status).toBe("failed");
      expect(result.note).toContain("unmerged");
    });

    it("marks failed when PR returns 404 Not Found", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        headers: new Headers(),
        json: async () => ({ message: "Not Found" }),
      } as unknown as Response);

      const result = await liveRecheckGitHubPRs("cred-404", [
        "https://github.com/acme/project/pull/999",
      ]);

      expect(result.success).toBe(false);
      expect(result.status).toBe("failed");
      expect(result.note).toContain("not found");
    });

    it("gracefully degrades to unchecked on HTTP 429 rate limit", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        headers: new Headers({ "x-ratelimit-remaining": "0" }),
        json: async () => ({ message: "Rate limited" }),
      } as unknown as Response);

      const result = await liveRecheckGitHubPRs("cred-ratelimit-429", [
        "https://github.com/acme/project/pull/42",
      ]);

      expect(result.success).toBe(true);
      expect(result.status).toBe("unchecked");
      expect(result.note).toContain("rate limit reached");
    });

    it("gracefully degrades to unchecked on HTTP 403 with remaining 0", async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 403,
        headers: new Headers({ "x-ratelimit-remaining": "0" }),
        json: async () => ({ message: "API rate limit exceeded" }),
      } as unknown as Response);

      const result = await liveRecheckGitHubPRs("cred-ratelimit-403", [
        "https://github.com/acme/project/pull/42",
      ]);

      expect(result.success).toBe(true);
      expect(result.status).toBe("unchecked");
    });

    it("gracefully degrades to unchecked on network error", async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error("Network timeout"));

      const result = await liveRecheckGitHubPRs("cred-network-error", [
        "https://github.com/acme/project/pull/42",
      ]);

      expect(result.success).toBe(true);
      expect(result.status).toBe("unchecked");
      expect(result.note).toContain("network timeout or rate limits");
    });
  });

  describe("verifyCredentialById", () => {
    it("returns null if credential not found in database", async () => {
      vi.mocked(db.credential.findUnique).mockResolvedValue(null);

      const result = await verifyCredentialById("missing-id");
      expect(result).toBeNull();
    });

    it("verifies a valid credential and marks valid: true", async () => {
      const { publicKey, privateKey } = await generateKeyPair();
      process.env.SIGNING_PUBLIC_KEY = publicKey;

      const unsigned = buildUnsignedCredential("cred-valid-1", {
        githubLogin: "alice",
        githubId: 100,
        badgeType: "contributor",
        level: "bronze",
        criteriaText: "Merged 1 PR",
        evidence: { mergedPRs: 1, prUrls: ["https://github.com/test/repo/pull/1"] },
        appUrl: "https://hallmark.dev",
      });

      const { signed, contentHash } = await signCredential(
        unsigned,
        privateKey,
        "key-1",
        "https://hallmark.dev"
      );

      vi.mocked(db.credential.findUnique).mockResolvedValue({
        id: "cred-valid-1",
        contentHash,
        keyId: "key-1",
        issuedAt: new Date(),
        revokedAt: null,
        revokedReason: null,
        json: signed as unknown as object,
        user: { id: "user-1" },
        repo: null,
      } as never);

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers({ "x-ratelimit-remaining": "100" }),
        json: async () => ({ merged: true }),
      } as unknown as Response);

      const result = await verifyCredentialById("cred-valid-1");
      expect(result).not.toBeNull();
      expect(result?.valid).toBe(true);
      expect(result?.status).toBe("verified");
      expect(result?.checks.signatureValid).toBe(true);
      expect(result?.checks.hashMatches).toBe(true);
      expect(result?.checks.evidenceRechecked).toBe(true);
      expect(result?.checks.evidenceStatus).toBe("verified");
    });

    it("marks valid: false and status: revoked for revoked credential", async () => {
      const { publicKey, privateKey } = await generateKeyPair();
      process.env.SIGNING_PUBLIC_KEY = publicKey;

      const unsigned = buildUnsignedCredential("cred-revoked-1", {
        githubLogin: "bob",
        githubId: 101,
        badgeType: "contributor",
        level: "silver",
        criteriaText: "Merged 5 PRs",
        evidence: { mergedPRs: 5 },
        appUrl: "https://hallmark.dev",
      });

      const { signed, contentHash } = await signCredential(
        unsigned,
        privateKey,
        "key-1",
        "https://hallmark.dev"
      );

      vi.mocked(db.credential.findUnique).mockResolvedValue({
        id: "cred-revoked-1",
        contentHash,
        keyId: "key-1",
        issuedAt: new Date(),
        revokedAt: new Date("2026-03-01"),
        revokedReason: "Evidence falsified",
        json: signed as unknown as object,
        user: { id: "user-2" },
        repo: null,
      } as never);

      const result = await verifyCredentialById("cred-revoked-1");
      expect(result).not.toBeNull();
      expect(result?.valid).toBe(false);
      expect(result?.status).toBe("revoked");
      expect(result?.revokedReason).toBe("Evidence falsified");
    });

    it("marks valid: true and evidenceStatus: unchecked when GitHub rate limits live recheck", async () => {
      const { publicKey, privateKey } = await generateKeyPair();
      process.env.SIGNING_PUBLIC_KEY = publicKey;

      const unsigned = buildUnsignedCredential("cred-degrade-1", {
        githubLogin: "charlie",
        githubId: 102,
        badgeType: "contributor",
        level: "bronze",
        criteriaText: "Merged 1 PR",
        evidence: { mergedPRs: 1, prUrls: ["https://github.com/test/repo/pull/99"] },
        appUrl: "https://hallmark.dev",
      });

      const { signed, contentHash } = await signCredential(
        unsigned,
        privateKey,
        "key-1",
        "https://hallmark.dev"
      );

      vi.mocked(db.credential.findUnique).mockResolvedValue({
        id: "cred-degrade-1",
        contentHash,
        keyId: "key-1",
        issuedAt: new Date(),
        revokedAt: null,
        revokedReason: null,
        json: signed as unknown as object,
        user: { id: "user-3" },
        repo: null,
      } as never);

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        headers: new Headers({ "x-ratelimit-remaining": "0" }),
        json: async () => ({ message: "rate limited" }),
      } as unknown as Response);

      const result = await verifyCredentialById("cred-degrade-1");
      expect(result).not.toBeNull();
      // Graceful degradation: badge remains valid even if recheck is deferred
      expect(result?.valid).toBe(true);
      expect(result?.status).toBe("verified");
      expect(result?.checks.evidenceStatus).toBe("unchecked");
      expect(result?.checks.evidenceRechecked).toBe(false);
    });

    it("marks valid: false and status: could_not_recheck when evidence PR is missing/unmerged", async () => {
      const { publicKey, privateKey } = await generateKeyPair();
      process.env.SIGNING_PUBLIC_KEY = publicKey;

      const unsigned = buildUnsignedCredential("cred-missing-pr-1", {
        githubLogin: "dave",
        githubId: 103,
        badgeType: "contributor",
        level: "bronze",
        criteriaText: "Merged 1 PR",
        evidence: { mergedPRs: 1, prUrls: ["https://github.com/test/repo/pull/404"] },
        appUrl: "https://hallmark.dev",
      });

      const { signed, contentHash } = await signCredential(
        unsigned,
        privateKey,
        "key-1",
        "https://hallmark.dev"
      );

      vi.mocked(db.credential.findUnique).mockResolvedValue({
        id: "cred-missing-pr-1",
        contentHash,
        keyId: "key-1",
        issuedAt: new Date(),
        revokedAt: null,
        revokedReason: null,
        json: signed as unknown as object,
        user: { id: "user-4" },
        repo: null,
      } as never);

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        headers: new Headers(),
        json: async () => ({ message: "Not found" }),
      } as unknown as Response);

      const result = await verifyCredentialById("cred-missing-pr-1");
      expect(result).not.toBeNull();
      expect(result?.valid).toBe(false);
      expect(result?.status).toBe("could_not_recheck");
      expect(result?.checks.evidenceStatus).toBe("failed");
    });
  });
});
