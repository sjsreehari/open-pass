/**
 * Hallmark — Standards Compliance Test Suite
 * ─────────────────────────────────────────────────────────────────────────────
 * Validates credential compliance against:
 *   - W3C Verifiable Credentials Data Model v2.0
 *   - 1EdTech Open Badges 3.0
 *   - W3C Data Integrity 1.0 (eddsa-jcs-2022 cryptosuite)
 *   - Backward compatibility with legacy Ed25519Signature2020 proofs
 */

import { describe, it, expect, beforeAll } from "vitest";
import {
  generateKeyPair,
  signCredential,
  verifyCredential,
  type UnsignedCredential,
  type SignedCredential,
} from "../lib/crypto/signing";
import { buildUnsignedCredential } from "../lib/credentials/issuer";

describe("W3C VC 2.0 & Open Badges 3.0 Structure Validation", () => {
  const APP_URL = "https://hallmark.dev";
  const KEY_ID = "key-1";
  let privateKey: string;
  let publicKey: string;
  let signedCred: SignedCredential;
  let contentHash: string;

  beforeAll(async () => {
    const kp = await generateKeyPair();
    privateKey = kp.privateKey;
    publicKey = kp.publicKey;

    const unsigned = buildUnsignedCredential("test-credential-123", {
      githubLogin: "octocat",
      githubId: 583231,
      badgeType: "contributor",
      level: "gold",
      repoFullName: "facebook/react",
      criteriaText: "Merged 15+ pull requests and submitted 5+ code reviews",
      evidence: {
        mergedPRs: 18,
        reviews: 6,
        firstContribution: "2024-03-12T00:00:00Z",
        prUrls: ["https://github.com/facebook/react/pull/28001"],
      },
      appUrl: APP_URL,
    });

    const result = await signCredential(unsigned, privateKey, KEY_ID, APP_URL);
    signedCred = result.signed;
    contentHash = result.contentHash;
  });

  it("includes required @context URIs for VC 2.0, Open Badges 3.0, and Data Integrity", () => {
    expect(Array.isArray(signedCred["@context"])).toBe(true);
    expect(signedCred["@context"]).toContain("https://www.w3.org/ns/credentials/v2");
    expect(signedCred["@context"]).toContain(
      "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json"
    );
    expect(signedCred["@context"]).toContain("https://w3id.org/security/data-integrity/v2");
    // Per VC 2.0: https://www.w3.org/ns/credentials/v2 must be first item
    expect(signedCred["@context"][0]).toBe("https://www.w3.org/ns/credentials/v2");
  });

  it("includes required type elements (VerifiableCredential & OpenBadgeCredential)", () => {
    expect(Array.isArray(signedCred.type)).toBe(true);
    expect(signedCred.type).toContain("VerifiableCredential");
    expect(signedCred.type).toContain("OpenBadgeCredential");
  });

  it("has a valid credential id URI", () => {
    expect(signedCred.id).toMatch(/^https?:\/\/.+/);
    expect(signedCred.id).toBe(`${APP_URL}/v/test-credential-123`);
  });

  it("has a conformant issuer object", () => {
    expect(signedCred.issuer).toBeDefined();
    expect(typeof signedCred.issuer.id).toBe("string");
    expect(signedCred.issuer.id).toMatch(/^https?:\/\/.+/);
    expect(signedCred.issuer.name).toBe("Hallmark");
  });

  it("has a valid validFrom ISO 8601 UTC timestamp", () => {
    expect(signedCred.validFrom).toBeDefined();
    const date = new Date(signedCred.validFrom);
    expect(isNaN(date.getTime())).toBe(false);
    expect(signedCred.validFrom).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });

  it("has a conformant credentialSubject with OpenBadge 3.0 achievement structure", () => {
    const subject = signedCred.credentialSubject;
    expect(subject).toBeDefined();
    expect(subject.id).toBe("https://github.com/octocat");
    expect(subject.githubLogin).toBe("octocat");
    expect(subject.githubId).toBe(583231);

    // Achievement structure per Open Badges 3.0
    expect(subject.achievement).toBeDefined();
    expect(subject.achievement.badgeType).toBe("contributor");
    expect(subject.achievement.level).toBe("gold");
    expect(subject.achievement.repo).toBe("facebook/react");
    expect(subject.achievement.criteria).toBeTruthy();
    expect(subject.achievement.evidence).toBeDefined();
    expect(subject.achievement.evidence.mergedPRs).toBe(18);
  });

  it("has a W3C Data Integrity Proof with eddsa-jcs-2022 cryptosuite", () => {
    const proof = signedCred.proof;
    expect(proof).toBeDefined();
    expect(proof.type).toBe("DataIntegrityProof");
    if (proof.type === "DataIntegrityProof") {
      expect(proof.cryptosuite).toBe("eddsa-jcs-2022");
      expect(proof.proofPurpose).toBe("assertionMethod");
      expect(proof.verificationMethod).toBe(`${APP_URL}/.well-known/keys.json#${KEY_ID}`);
      expect(proof.created).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
      // multibase base58-btc signature begins with 'z'
      expect(proof.proofValue.startsWith("z")).toBe(true);
      expect(proof.proofValue.length).toBeGreaterThan(60);
    }
  });

  it("verifies successfully with verifyCredential", async () => {
    const result = await verifyCredential(signedCred, publicKey, contentHash);
    expect(result.valid).toBe(true);
    expect(result.signatureValid).toBe(true);
    expect(result.hashMatches).toBe(true);
  });
});

describe("Versioned Proof Verification & Backward Compatibility", () => {
  const APP_URL = "https://hallmark.dev";
  const KEY_ID = "key-1";
  let privateKey: string;
  let publicKey: string;

  beforeAll(async () => {
    const kp = await generateKeyPair();
    privateKey = kp.privateKey;
    publicKey = kp.publicKey;
  });

  it("verifies legacy Ed25519Signature2020 credentials without error", async () => {
    const unsigned: UnsignedCredential = {
      "@context": [
        "https://www.w3.org/ns/credentials/v2",
        "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
      ],
      id: `${APP_URL}/v/legacy-001`,
      type: ["VerifiableCredential", "OpenBadgeCredential"],
      issuer: { id: APP_URL, name: "Hallmark" },
      validFrom: "2025-06-01T00:00:00.000Z",
      credentialSubject: {
        githubLogin: "legacyuser",
        githubId: 99999,
        achievement: {
          badgeType: "contributor",
          level: "bronze",
          repo: "owner/repo",
          criteria: "First merged PR",
          evidence: { mergedPRs: 1 },
        },
      },
    };

    const { signed: legacySigned, contentHash: legacyHash } = await signCredential(
      unsigned,
      privateKey,
      KEY_ID,
      APP_URL,
      { suite: "Ed25519Signature2020" }
    );

    expect(legacySigned.proof.type).toBe("Ed25519Signature2020");

    const result = await verifyCredential(legacySigned, publicKey, legacyHash);
    expect(result.valid).toBe(true);
    expect(result.signatureValid).toBe(true);
    expect(result.hashMatches).toBe(true);
  });

  it("detects tampered subject fields in modern Data Integrity credentials", async () => {
    const unsigned: UnsignedCredential = {
      "@context": [
        "https://www.w3.org/ns/credentials/v2",
        "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json",
      ],
      id: `${APP_URL}/v/tamper-test`,
      type: ["VerifiableCredential", "OpenBadgeCredential"],
      issuer: { id: APP_URL, name: "Hallmark" },
      validFrom: "2026-01-15T10:30:00.000Z",
      credentialSubject: {
        githubLogin: "alice",
        githubId: 111,
        achievement: {
          badgeType: "contributor",
          level: "bronze",
          repo: "owner/repo",
          criteria: "1 PR",
          evidence: { mergedPRs: 1 },
        },
      },
    };

    const { signed, contentHash } = await signCredential(unsigned, privateKey, KEY_ID, APP_URL);

    // Tamper with level: bronze -> platinum
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    tampered.credentialSubject.achievement.level = "platinum";

    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.hashMatches).toBe(false);
    expect(result.signatureValid).toBe(false);
  });

  it("detects tampered proof fields in modern Data Integrity credentials", async () => {
    const unsigned: UnsignedCredential = {
      "@context": ["https://www.w3.org/ns/credentials/v2"],
      id: `${APP_URL}/v/proof-tamper`,
      type: ["VerifiableCredential"],
      issuer: { id: APP_URL, name: "Hallmark" },
      validFrom: "2026-01-15T10:30:00.000Z",
      credentialSubject: {
        githubLogin: "bob",
        githubId: 222,
        achievement: {
          badgeType: "contributor",
          level: "silver",
          repo: null,
          criteria: "test",
          evidence: {},
        },
      },
    };

    const { signed, contentHash } = await signCredential(unsigned, privateKey, KEY_ID, APP_URL);

    // Tamper with verificationMethod
    const tampered: SignedCredential = JSON.parse(JSON.stringify(signed));
    tampered.proof.verificationMethod = `${APP_URL}/.well-known/keys.json#key-rogue`;

    const result = await verifyCredential(tampered, publicKey, contentHash);
    expect(result.valid).toBe(false);
    expect(result.signatureValid).toBe(false);
  });
});
