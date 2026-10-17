/**
 * Hallmark — Signing Library Unit Tests
 * ─────────────────────────────────────────────────────────────────────────────
 * Tests the complete credential signing and verification flow.
 * Critical: tamper tests MUST fail verification (acceptance criteria).
 */

import { describe, it, expect, beforeAll } from "vitest";
import {
  generateKeyPair,
  signCredential,
  verifyCredential,
  hashCredential,
  base64urlToBytes,
  bytesToBase64url,
  type UnsignedCredential,
  type SignedCredential,
} from "../../lib/crypto/signing";

// ─── Test Fixtures ────────────────────────────────────────────────────────────

const APP_URL = "https://hallmark.dev";
const KEY_ID = "key-1";

function makeUnsignedCredential(overrides?: Partial<UnsignedCredential>): UnsignedCredential {
  return {
    "@context": [
      "https://www.w3.org/ns/credentials/v2",
      "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
    ],
    id: `${APP_URL}/v/abc123def456`,
    type: ["VerifiableCredential", "OpenBadgeCredential"],
    issuer: { id: APP_URL, name: "Hallmark" },
    validFrom: "2026-01-15T10:30:00.000Z",
    credentialSubject: {
      githubLogin: "testuser",
      githubId: 12345,
      achievement: {
        badgeType: "contributor",
        level: "gold",
        repo: "owner/awesome-repo",
        criteria: "Merged 15+ PRs and given 5+ reviews",
        evidence: {
          mergedPRs: 17,
          reviews: 8,
          firstContribution: "2025-06-01T00:00:00.000Z",
          prUrls: [
            "https://github.com/owner/awesome-repo/pull/42",
            "https://github.com/owner/awesome-repo/pull/67",
          ],
        },
      },
    },
    ...overrides,
  };
}

// ─── Key Pair Tests ───────────────────────────────────────────────────────────

describe("generateKeyPair", () => {
  it("generates unique key pairs", async () => {
    const kp1 = await generateKeyPair();
    const kp2 = await generateKeyPair();
    expect(kp1.privateKey).not.toBe(kp2.privateKey);
    expect(kp1.publicKey).not.toBe(kp2.publicKey);
  });

  it("generates valid base64url-encoded keys", async () => {
    const { privateKey, publicKey } = await generateKeyPair();
    // Ed25519 keys are 32 bytes = 43 base64url chars (no padding)
    expect(privateKey).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(publicKey).toMatch(/^[A-Za-z0-9_-]+$/);
    // 32 bytes → 43 base64url chars
    expect(base64urlToBytes(privateKey)).toHaveLength(32);
    expect(base64urlToBytes(publicKey)).toHaveLength(32);
  });
});

// ─── JCS Canonicalization Tests ───────────────────────────────────────────────

describe("hashCredential", () => {
  it("produces deterministic hashes", () => {
    const cred = makeUnsignedCredential();
    const { hash: hash1 } = hashCredential(cred);
    const { hash: hash2 } = hashCredential(cred);
    expect(hash1).toBe(hash2);
  });

  it("produces different hashes for different credentials", () => {
    const cred1 = makeUnsignedCredential({ id: `${APP_URL}/v/cred1111` });
    const cred2 = makeUnsignedCredential({ id: `${APP_URL}/v/cred2222` });
    const { hash: hash1 } = hashCredential(cred1);
    const { hash: hash2 } = hashCredential(cred2);
    expect(hash1).not.toBe(hash2);
  });

  it("hash changes when any field changes", () => {
    const base = makeUnsignedCredential();
    const { hash: baseHash } = hashCredential(base);

    // Change githubLogin
    const modified = makeUnsignedCredential();
    (modified.credentialSubject as { githubLogin: string }).githubLogin = "attacker";
    const { hash: modifiedHash } = hashCredential(modified);

    expect(baseHash).not.toBe(modifiedHash);
  });

  it("produces a 64-char hex SHA-256 hash", () => {
    const cred = makeUnsignedCredential();
    const { hash } = hashCredential(cred);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });
});

// ─── Signing Tests ────────────────────────────────────────────────────────────

describe("signCredential", () => {
  let privateKey: string;
  let publicKey: string;

  beforeAll(async () => {
    const kp = await generateKeyPair();
    privateKey = kp.privateKey;
    publicKey = kp.publicKey;
  });

  it("attaches a DataIntegrityProof by default", async () => {
    const cred = makeUnsignedCredential();
    const { signed } = await signCredential(cred, privateKey, KEY_ID, APP_URL);
    expect(signed.proof).toBeDefined();
    expect(signed.proof.type).toBe("DataIntegrityProof");
    if (signed.proof.type === "DataIntegrityProof") {
      expect(signed.proof.cryptosuite).toBe("eddsa-jcs-2022");
      expect(signed.proof.proofPurpose).toBe("assertionMethod");
      expect(signed.proof.proofValue.startsWith("z")).toBe(true);
    }
  });

  it("attaches a legacy Ed25519Signature2020 proof when requested", async () => {
    const cred = makeUnsignedCredential();
    const { signed } = await signCredential(cred, privateKey, KEY_ID, APP_URL, {
      suite: "Ed25519Signature2020",
    });
    expect(signed.proof).toBeDefined();
    expect(signed.proof.type).toBe("Ed25519Signature2020");
    expect(signed.proof.proofValue).toBeTruthy();
  });

  it("sets the correct verificationMethod", async () => {
    const cred = makeUnsignedCredential();
    const { signed } = await signCredential(cred, privateKey, KEY_ID, APP_URL);
    expect(signed.proof.verificationMethod).toBe(
      `${APP_URL}/.well-known/keys.json#${KEY_ID}`
    );
  });

  it("returns a non-empty contentHash", async () => {
    const cred = makeUnsignedCredential();
    const { contentHash } = await signCredential(cred, privateKey, KEY_ID, APP_URL);
    expect(contentHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("produces deterministic contentHash across signing calls", async () => {
    const cred = makeUnsignedCredential();
    const { contentHash: h1 } = await signCredential(cred, privateKey, KEY_ID, APP_URL);
    const { contentHash: h2 } = await signCredential(cred, privateKey, KEY_ID, APP_URL);
    expect(h1).toBe(h2);
  });

  it("proofValue is different for different credentials", async () => {
    const cred1 = makeUnsignedCredential({ id: `${APP_URL}/v/aaa111` });
    const cred2 = makeUnsignedCredential({ id: `${APP_URL}/v/bbb222` });
    const { signed: s1 } = await signCredential(cred1, privateKey, KEY_ID, APP_URL);
    const { signed: s2 } = await signCredential(cred2, privateKey, KEY_ID, APP_URL);
    expect(s1.proof.proofValue).not.toBe(s2.proof.proofValue);
  });
});

// ─── Verification Tests (Happy Path) ─────────────────────────────────────────

describe("verifyCredential — happy path", () => {
  let privateKey: string;
  let publicKey: string;
  let signed: SignedCredential;
  let contentHash: string;

  beforeAll(async () => {
    const kp = await generateKeyPair();
    privateKey = kp.privateKey;
    publicKey = kp.publicKey;

    const cred = makeUnsignedCredential();
    const result = await signCredential(cred, privateKey, KEY_ID, APP_URL);
    signed = result.signed;
    contentHash = result.contentHash;
  });

  it("returns valid=true for a correctly signed credential", async () => {
    const result = await verifyCredential(signed, publicKey, contentHash);
    expect(result.valid).toBe(true);
    expect(result.signatureValid).toBe(true);
    expect(result.hashMatches).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it("reports correct key ID", async () => {
    const result = await verifyCredential(signed, publicKey, contentHash);
    expect(result.details.keyId).toBe(KEY_ID);
  });

  it("details contentHash matches stored hash", async () => {
    const result = await verifyCredential(signed, publicKey, contentHash);
    expect(result.details.computedHash).toBe(contentHash);
    expect(result.details.contentHash).toBe(contentHash);
  });
});

// ─── TAMPER TESTS (Critical: all must FAIL verification) ─────────────────────

describe("verifyCredential — TAMPER TESTS (must all fail)", () => {
  let privateKey: string;
  let publicKey: string;
  let signed: SignedCredential;
  let contentHash: string;

  beforeAll(async () => {
    const kp = await generateKeyPair();
    privateKey = kp.privateKey;
    publicKey = kp.publicKey;

    const cred = makeUnsignedCredential();
    const result = await signCredential(cred, privateKey, KEY_ID, APP_URL);
    signed = result.signed;
    contentHash = result.contentHash;
  });

  it("FAILS if githubLogin is changed", async () => {
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    tampered.credentialSubject.githubLogin = "attacker";
    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("FAILS if githubId is changed", async () => {
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    tampered.credentialSubject.githubId = 99999;
    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("FAILS if badge level is changed", async () => {
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    (tampered.credentialSubject.achievement as { level: string }).level = "platinum";
    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("FAILS if mergedPRs count is inflated", async () => {
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    (tampered.credentialSubject.achievement.evidence as { mergedPRs: number }).mergedPRs = 9999;
    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("FAILS if validFrom date is changed", async () => {
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    tampered.validFrom = "2020-01-01T00:00:00.000Z";
    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("FAILS if repo is changed", async () => {
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    (tampered.credentialSubject.achievement as { repo: string }).repo = "attacker/fake-repo";
    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("FAILS with a wrong public key", async () => {
    const otherKp = await generateKeyPair();
    const result = await verifyCredential(signed, otherKp.publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("FAILS if stored contentHash is tampered", async () => {
    const tamperedHash = contentHash.replace(/^./, "0");
    const result = await verifyCredential(signed, publicKey, tamperedHash);
    // Signature should still be valid but hash won't match
    expect(result.hashMatches).toBe(false);
    expect(result.valid).toBe(false);
  });

  it("FAILS if proofValue is altered", async () => {
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    // Flip a character in the signature
    const sig = tampered.proof.proofValue;
    tampered.proof.proofValue = sig.slice(0, -1) + (sig.endsWith("A") ? "B" : "A");
    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("FAILS if issuer name is changed", async () => {
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    (tampered.issuer as { name: string }).name = "FakeIssuer";
    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });
});

// ─── Cross-key Tests ──────────────────────────────────────────────────────────

describe("verifyCredential — key isolation", () => {
  it("credential signed with key A does not verify with key B", async () => {
    const kpA = await generateKeyPair();
    const kpB = await generateKeyPair();

    const cred = makeUnsignedCredential();
    const { signed, contentHash } = await signCredential(
      cred,
      kpA.privateKey,
      KEY_ID,
      APP_URL
    );

    // Verify with wrong public key
    const result = await verifyCredential(signed, kpB.publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("credential signed with key A verifies with key A", async () => {
    const { privateKey, publicKey } = await generateKeyPair();
    const cred = makeUnsignedCredential();
    const { signed, contentHash } = await signCredential(
      cred,
      privateKey,
      KEY_ID,
      APP_URL
    );
    const result = await verifyCredential(signed, publicKey, contentHash);
    expect(result.valid).toBe(true);
  });
});
