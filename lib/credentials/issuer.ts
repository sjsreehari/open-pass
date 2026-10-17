/**
 * Hallmark — Credential Issuance Service
 * ─────────────────────────────────────────────────────────────────────────────
 * Implements the credential issuance pipeline according to the W3C Verifiable Credentials
 * and Open Badges 3.0 specification:
 *   1. Assemble UnsignedCredential document
 *   2. Canonicalize with JCS (RFC 8785)
 *   3. SHA-256 contentHash calculation
 *   4. Sign with Ed25519 private key
 *   5. Store in database with keyId, contentHash, and unique constraints
 */

import { nanoid } from "nanoid";
import { APP_CONFIG, BadgeType, BadgeLevel } from "@/config/app";
import {
  UnsignedCredential,
  SignedCredential,
  signCredential,
  Achievement,
  EvidenceRecord,
} from "@/lib/crypto/signing";
import { Signer, getActiveSigner, EnvEd25519Signer } from "@/lib/crypto/signer";
import db from "@/lib/db";

export interface IssueCredentialParams {
  userId: string;
  githubLogin: string;
  githubId: number;
  badgeType: BadgeType;
  level: BadgeLevel;
  repoFullName?: string | null;
  repoId?: string | null;
  criteriaKey: string;
  criteriaText: string;
  evidence: EvidenceRecord;
  appUrl?: string;
  privateKeyB64?: string;
  signer?: Signer;
  keyId?: string;
}

/**
 * Builds the canonical W3C OpenBadge 3.0 JSON credential without proof.
 */
export function buildUnsignedCredential(
  credentialId: string,
  params: {
    githubLogin: string;
    githubId: number;
    badgeType: BadgeType;
    level: BadgeLevel;
    repoFullName?: string | null;
    criteriaText: string;
    evidence: EvidenceRecord;
    appUrl: string;
  }
): UnsignedCredential {
  const achievement: Achievement = {
    badgeType: params.badgeType,
    level: params.level,
    repo: params.repoFullName ?? null,
    criteria: params.criteriaText,
    evidence: params.evidence,
  };

  return {
    "@context": [
      "https://www.w3.org/ns/credentials/v2",
      "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
      "https://w3id.org/security/data-integrity/v2",
    ],
    id: `${params.appUrl}/v/${credentialId}`,
    type: ["VerifiableCredential", "OpenBadgeCredential"],
    issuer: {
      id: params.appUrl,
      name: APP_CONFIG.ISSUER_NAME,
    },
    validFrom: new Date().toISOString(),
    credentialSubject: {
      id: `https://github.com/${params.githubLogin}`,
      githubLogin: params.githubLogin,
      githubId: params.githubId,
      achievement,
    },
    credentialStatus: {
      id: `${params.appUrl}/.well-known/revocations.json`,
      type: "SignedRevocationList2026",
      statusPurpose: "revocation",
    },
  };
}

/**
 * Issues a new signed credential and persists it in the database.
 */
export async function issueAndStoreCredential(
  params: IssueCredentialParams
): Promise<{
  credentialId: string;
  signed: SignedCredential;
  contentHash: string;
}> {
  const appUrl = params.appUrl ?? process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  let signer: Signer;

  if (params.signer) {
    signer = params.signer;
  } else if (params.privateKeyB64) {
    signer = new EnvEd25519Signer(
      params.privateKeyB64,
      params.keyId ?? APP_CONFIG.ACTIVE_KEY_ID
    );
  } else {
    signer = await getActiveSigner();
  }

  const keyId = signer.keyId;

  // Generate 12-char unique nanoid for URL brevity: /v/<id>
  const credentialId = nanoid(APP_CONFIG.CREDENTIAL_ID_LENGTH);

  // 1. Build unsigned document
  const unsigned = buildUnsignedCredential(credentialId, {
    githubLogin: params.githubLogin,
    githubId: params.githubId,
    badgeType: params.badgeType,
    level: params.level,
    repoFullName: params.repoFullName,
    criteriaText: params.criteriaText,
    evidence: params.evidence,
    appUrl,
  });

  // 2. Canonicalize & sign
  const { signed, contentHash } = await signCredential(unsigned, signer, appUrl);

  // 3. Persist to database (upsert to handle re-issuance cleanly)
  await db.credential.upsert({
    where: {
      userId_repoId_badgeType_level: {
        userId: params.userId,
        repoId: params.repoId ?? "",
        badgeType: params.badgeType,
        level: params.level,
      },
    },
    create: {
      id: credentialId,
      userId: params.userId,
      repoId: params.repoId ?? null,
      badgeType: params.badgeType,
      level: params.level,
      criteriaKey: params.criteriaKey,
      json: signed as unknown as object,
      contentHash,
      keyId,
    },
    update: {
      json: signed as unknown as object,
      contentHash,
      keyId,
      issuedAt: new Date(),
      revokedAt: null,
      revokedReason: null,
    },
  });

  return { credentialId, signed, contentHash };
}
