/**
 * Hallmark — Key Rotation & Signer Abstraction Test Suite
 * ─────────────────────────────────────────────────────────────────────────────
 * Validates:
 *   - The Signer interface and custom KMS implementation
 *   - Key rotation: key-2 signs new credentials, key-1 stays in JWKS,
 *     and previously issued credentials continue to verify.
 */

import { describe, it, expect } from "vitest";
import {
  generateKeyPair,
  signCredential,
  verifyCredential,
  type UnsignedCredential,
} from "../lib/crypto/signing";
import {
  Signer,
  EnvEd25519Signer,
  EnvKeyRegistry,
} from "../lib/crypto/signer";

describe("Signer Abstraction & KMS Pluggability", () => {
  it("allows plugging in a custom Signer (e.g. KMS)", async () => {
    const kp = await generateKeyPair();

    // Mock KMS Signer implementing the Signer interface
    class MockKmsSigner implements Signer {
      readonly keyId = "kms-key-prod-01";
      readonly algorithm = "Ed25519";

      async getPublicKey(): Promise<string> {
        return kp.publicKey;
      }

      async sign(data: Uint8Array): Promise<Uint8Array> {
        // Simulates remote KMS signing call
        const inner = new EnvEd25519Signer(kp.privateKey, this.keyId, kp.publicKey);
        return inner.sign(data);
      }
    }

    const kmsSigner = new MockKmsSigner();
    const unsigned: UnsignedCredential = {
      "@context": ["https://www.w3.org/ns/credentials/v2"],
      id: "https://hallmark.dev/v/kms-cred-01",
      type: ["VerifiableCredential"],
      issuer: { id: "https://hallmark.dev", name: "Hallmark" },
      validFrom: "2026-10-17T00:00:00.000Z",
      credentialSubject: {
        githubLogin: "alice",
        githubId: 101,
        achievement: {
          badgeType: "contributor",
          level: "gold",
          repo: "owner/repo",
          criteria: "KMS test",
          evidence: {},
        },
      },
    };

    const { signed, contentHash } = await signCredential(
      unsigned,
      kmsSigner,
      "https://hallmark.dev"
    );

    expect(signed.proof.verificationMethod).toBe(
      "https://hallmark.dev/.well-known/keys.json#kms-key-prod-01"
    );

    const result = await verifyCredential(signed, await kmsSigner.getPublicKey(), contentHash);
    expect(result.valid).toBe(true);
    expect(result.signatureValid).toBe(true);
  });
});

describe("Key Rotation (key-1 -> key-2)", () => {
  it("key-2 signs new credentials while key-1 stays in JWKS and verifies old credentials", async () => {
    // 1. Generate key-1 (initial key) and key-2 (new rotated key)
    const key1 = await generateKeyPair();
    const key2 = await generateKeyPair();

    // 2. Issue an old credential with key-1
    const oldCredUnsigned: UnsignedCredential = {
      "@context": [
        "https://www.w3.org/ns/credentials/v2",
        "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
      ],
      id: "https://hallmark.dev/v/old-badge-2025",
      type: ["VerifiableCredential", "OpenBadgeCredential"],
      issuer: { id: "https://hallmark.dev", name: "Hallmark" },
      validFrom: "2025-06-01T00:00:00.000Z",
      credentialSubject: {
        githubLogin: "early-contributor",
        githubId: 501,
        achievement: {
          badgeType: "contributor",
          level: "silver",
          repo: "facebook/react",
          criteria: "5 merged PRs",
          evidence: { mergedPRs: 5 },
        },
      },
    };

    const signer1 = new EnvEd25519Signer(key1.privateKey, "key-1", key1.publicKey);
    const { signed: oldSigned, contentHash: oldHash } = await signCredential(
      oldCredUnsigned,
      signer1,
      "https://hallmark.dev",
      { suite: "Ed25519Signature2020" }
    );
    expect(oldSigned.proof.verificationMethod).toBe(
      "https://hallmark.dev/.well-known/keys.json#key-1"
    );

    // 3. Configure registry after rotation:
    // Active key is key-2; key-1 is kept in historical keys
    const mockEnv = {
      SIGNING_KEY_ID: "key-2",
      SIGNING_PRIVATE_KEY: key2.privateKey,
      SIGNING_PUBLIC_KEY: key2.publicKey,
      SIGNING_PREVIOUS_KEYS: JSON.stringify([
        { kid: "key-1", publicKey: key1.publicKey },
      ]),
    };

    const registry = new EnvKeyRegistry(mockEnv);

    // 4. Verify JWKS lists BOTH key-2 (active) and key-1 (historical)
    const jwksKeys = await registry.getAllPublicKeys();
    expect(jwksKeys).toHaveLength(2);
    expect(jwksKeys.map((k) => k.kid)).toContain("key-2");
    expect(jwksKeys.map((k) => k.kid)).toContain("key-1");

    const key1InJwks = jwksKeys.find((k) => k.kid === "key-1");
    const key2InJwks = jwksKeys.find((k) => k.kid === "key-2");
    expect(key1InJwks?.x).toBe(key1.publicKey);
    expect(key2InJwks?.x).toBe(key2.publicKey);

    // 5. Active signer is now key-2
    const activeSigner = await registry.getActiveSigner();
    expect(activeSigner.keyId).toBe("key-2");

    // 6. Issue a new credential with key-2
    const newCredUnsigned: UnsignedCredential = {
      "@context": [
        "https://www.w3.org/ns/credentials/v2",
        "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
        "https://w3id.org/security/data-integrity/v2",
      ],
      id: "https://hallmark.dev/v/new-badge-2026",
      type: ["VerifiableCredential", "OpenBadgeCredential"],
      issuer: { id: "https://hallmark.dev", name: "Hallmark" },
      validFrom: "2026-10-17T00:00:00.000Z",
      credentialSubject: {
        id: "https://github.com/new-contributor",
        githubLogin: "new-contributor",
        githubId: 802,
        achievement: {
          badgeType: "contributor",
          level: "gold",
          repo: "vercel/next.js",
          criteria: "15 merged PRs and 5 reviews",
          evidence: { mergedPRs: 15, reviews: 5 },
        },
      },
    };

    const { signed: newSigned, contentHash: newHash } = await signCredential(
      newCredUnsigned,
      activeSigner,
      "https://hallmark.dev"
    );
    expect(newSigned.proof.verificationMethod).toBe(
      "https://hallmark.dev/.well-known/keys.json#key-2"
    );

    // 7. Verify OLD credential using key-1 from the JWKS registry -> MUST BE VALID
    const oldPubKey = await registry.getPublicKey("key-1");
    expect(oldPubKey).toBe(key1.publicKey);
    const oldVerification = await verifyCredential(oldSigned, oldPubKey!, oldHash);
    expect(oldVerification.valid).toBe(true);
    expect(oldVerification.signatureValid).toBe(true);

    // 8. Verify NEW credential using key-2 from the JWKS registry -> MUST BE VALID
    const newPubKey = await registry.getPublicKey("key-2");
    expect(newPubKey).toBe(key2.publicKey);
    const newVerification = await verifyCredential(newSigned, newPubKey!, newHash);
    expect(newVerification.valid).toBe(true);
    expect(newVerification.signatureValid).toBe(true);

    // 9. Cross-verification failure check:
    // key-1 CANNOT verify credentials signed by key-2
    const crossCheck1 = await verifyCredential(newSigned, oldPubKey!, newHash);
    expect(crossCheck1.valid).toBe(false);
    expect(crossCheck1.signatureValid).toBe(false);

    // key-2 CANNOT verify credentials signed by key-1
    const crossCheck2 = await verifyCredential(oldSigned, newPubKey!, oldHash);
    expect(crossCheck2.valid).toBe(false);
    expect(crossCheck2.signatureValid).toBe(false);
  });
});
