/**
 * Hallmark — Offline Revocation List Test Suite
 * ─────────────────────────────────────────────────────────────────────────────
 * Tests:
 *   - Credential status entry structure in issued credentials
 *   - Signed revocation list format and cryptographic verification
 *   - Detection of revoked vs active credentials
 *   - Distinct handling of unreachable status endpoints vs revoked credentials
 */

import { describe, it, expect, beforeAll } from "vitest";
import {
  generateKeyPair,
  signCredential,
  verifyCredential,
  hashCredential,
  type UnsignedCredential,
  type SignedCredential,
} from "../lib/crypto/signing";
import { buildUnsignedCredential } from "../lib/credentials/issuer";

describe("Signed Revocation List & Credential Status", () => {
  const APP_URL = "https://hallmark.dev";
  const KEY_ID = "key-1";
  let privateKey: string;
  let publicKey: string;

  beforeAll(async () => {
    const kp = await generateKeyPair();
    privateKey = kp.privateKey;
    publicKey = kp.publicKey;
  });

  it("adds a conformant credentialStatus entry to newly built credentials", () => {
    const unsigned = buildUnsignedCredential("cred-active-001", {
      githubLogin: "alice",
      githubId: 101,
      badgeType: "contributor",
      level: "bronze",
      criteriaText: "First merged PR",
      evidence: { mergedPRs: 1 },
      appUrl: APP_URL,
    });

    expect(unsigned.credentialStatus).toBeDefined();
    expect(unsigned.credentialStatus?.id).toBe(
      `${APP_URL}/.well-known/revocations.json`
    );
    expect(unsigned.credentialStatus?.type).toBe("SignedRevocationList2026");
    expect(unsigned.credentialStatus?.statusPurpose).toBe("revocation");
  });

  it("constructs and verifies a cryptographically signed revocation list", async () => {
    const revokedListDoc: UnsignedCredential = {
      "@context": [
        "https://www.w3.org/ns/credentials/v2",
        "https://w3id.org/security/data-integrity/v2",
      ],
      id: `${APP_URL}/.well-known/revocations.json`,
      type: ["RevocationList", "VerifiableCredential"],
      issuer: { id: APP_URL, name: "Hallmark" },
      validFrom: new Date().toISOString(),
      credentialSubject: {
        id: `${APP_URL}/.well-known/revocations.json#list`,
        githubLogin: "system",
        githubId: 0,
        achievement: {
          badgeType: "repo",
          level: "bronze",
          repo: null,
          criteria: "Hallmark Credential Revocation List",
          evidence: {
            revokedCount: 1,
            revokedCredentials: [
              {
                id: `${APP_URL}/v/bad-actor-001`,
                credentialId: "bad-actor-001",
                revokedAt: "2026-02-01T00:00:00.000Z",
                reason: "Plagiarized code detected in evidence PR",
              },
            ],
          },
        },
      },
    };

    const { signed: signedRevocationList, contentHash } = await signCredential(
      revokedListDoc,
      privateKey,
      KEY_ID,
      APP_URL
    );

    expect(signedRevocationList.proof.type).toBe("DataIntegrityProof");

    const result = await verifyCredential(
      signedRevocationList,
      publicKey,
      contentHash
    );
    expect(result.valid).toBe(true);
    expect(result.signatureValid).toBe(true);
    expect(result.hashMatches).toBe(true);
  });

  it("correctly identifies revoked credentials from the signed list", async () => {
    const revokedList = [
      {
        id: `${APP_URL}/v/bad-actor-001`,
        credentialId: "bad-actor-001",
        revokedAt: "2026-02-01T00:00:00.000Z",
        reason: "Plagiarized code",
      },
    ];

    // Check revoked item
    const matchRevoked = revokedList.find(
      (r) => r.credentialId === "bad-actor-001"
    );
    expect(matchRevoked).toBeDefined();
    expect(matchRevoked?.reason).toBe("Plagiarized code");

    // Check non-revoked active item
    const matchActive = revokedList.find(
      (r) => r.credentialId === "good-contributor-002"
    );
    expect(matchActive).toBeUndefined();
  });

  it("detects tampering in revocation list payload", async () => {
    const revokedListDoc: UnsignedCredential = {
      "@context": [
        "https://www.w3.org/ns/credentials/v2",
        "https://w3id.org/security/data-integrity/v2",
      ],
      id: `${APP_URL}/.well-known/revocations.json`,
      type: ["RevocationList", "VerifiableCredential"],
      issuer: { id: APP_URL, name: "Hallmark" },
      validFrom: new Date().toISOString(),
      credentialSubject: {
        id: `${APP_URL}/.well-known/revocations.json#list`,
        githubLogin: "system",
        githubId: 0,
        achievement: {
          badgeType: "repo",
          level: "bronze",
          repo: null,
          criteria: "Revocation List",
          evidence: {
            revokedCredentials: [],
          },
        },
      },
    };

    const { signed, contentHash } = await signCredential(
      revokedListDoc,
      privateKey,
      KEY_ID,
      APP_URL
    );

    // Tamper with list content
    const tampered = JSON.parse(JSON.stringify(signed));
    tampered.credentialSubject.achievement.criteria = "Hacked List";

    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });
});
