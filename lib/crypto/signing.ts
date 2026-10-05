/**
 * Hallmark — Ed25519 Signing & Verification Library
 * ─────────────────────────────────────────────────────────────────────────────
 * Implements credential signing per the Hallmark Verification Spec:
 *   1. Build credential WITHOUT proof
 *   2. Canonicalize with JCS (RFC 8785)
 *   3. SHA-256 hash → contentHash
 *   4. Sign canonical bytes with Ed25519 private key
 *   5. Attach proof object to credential
 *
 * Uses @noble/ed25519 for Ed25519 and Node built-in crypto for SHA-256.
 * All keys are stored and transmitted as base64url strings.
 */

import * as ed from "@noble/ed25519";
import { sha512 } from "@noble/hashes/sha512";
import { createHash } from "crypto";
import { canonicalize } from "./jcs";

// @noble/ed25519 requires sha512 for ed25519 operations
ed.etc.sha512Sync = (...m) => sha512(ed.etc.concatBytes(...m));

// ─── Types ────────────────────────────────────────────────────────────────────

/** The proof object attached to a signed credential. */
export interface CredentialProof {
  type: "Ed25519Signature2020";
  created: string;
  verificationMethod: string;
  proofValue: string; // base64url-encoded Ed25519 signature
}

/** A Hallmark Verifiable Credential (unsigned — no proof field). */
export interface UnsignedCredential {
  "@context": string[];
  id: string;
  type: string[];
  issuer: { id: string; name: string };
  validFrom: string;
  credentialSubject: CredentialSubject;
}

/** A fully signed Hallmark Verifiable Credential. */
export interface SignedCredential extends UnsignedCredential {
  proof: CredentialProof;
}

/** The subject of a credential — the badge holder. */
export interface CredentialSubject {
  githubLogin: string;
  githubId: number;
  achievement: Achievement;
}

/** The badge achievement details. */
export interface Achievement {
  badgeType: "contributor" | "maintainer" | "repo" | "event";
  level: "bronze" | "silver" | "gold" | "platinum";
  repo: string | null;
  criteria: string;
  evidence: EvidenceRecord;
}

/** Evidence data attached to a credential. Stored as-is; not all fields required. */
export interface EvidenceRecord {
  mergedPRs?: number;
  reviews?: number;
  firstContribution?: string;
  prUrls?: string[];
  commits?: number;
  tenure?: string;
  score?: number;
  [key: string]: unknown;
}

/** Result of a signature verification attempt. */
export interface VerificationResult {
  valid: boolean;
  signatureValid: boolean;
  hashMatches: boolean;
  error?: string;
  details: {
    credentialId: string;
    keyId: string;
    contentHash: string;
    computedHash: string;
  };
}

// ─── Key Utilities ────────────────────────────────────────────────────────────

/**
 * Decodes a base64url string to a Uint8Array.
 */
export function base64urlToBytes(b64: string): Uint8Array {
  // Normalize base64url → base64
  const base64 = b64.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    "="
  );
  return Uint8Array.from(Buffer.from(padded, "base64"));
}

/**
 * Encodes a Uint8Array to base64url string.
 */
export function bytesToBase64url(bytes: Uint8Array): string {
  return Buffer.from(bytes)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Generates a new Ed25519 key pair and returns both as base64url strings.
 * The private key is the 32-byte seed (NOT the 64-byte concatenated form).
 */
export async function generateKeyPair(): Promise<{
  privateKey: string;
  publicKey: string;
}> {
  const privateKeyBytes = ed.utils.randomPrivateKey();
  const publicKeyBytes = await ed.getPublicKeyAsync(privateKeyBytes);
  return {
    privateKey: bytesToBase64url(privateKeyBytes),
    publicKey: bytesToBase64url(publicKeyBytes),
  };
}

// ─── Hashing ──────────────────────────────────────────────────────────────────

/**
 * Canonicalizes a credential (without proof) using JCS (RFC 8785)
 * and returns the SHA-256 hex digest.
 */
export function hashCredential(credential: UnsignedCredential): {
  canonical: Uint8Array;
  hash: string;
} {
  const canonical = Buffer.from(canonicalize(credential), "utf-8");
  const hash = createHash("sha256").update(canonical).digest("hex");
  return { canonical, hash };
}

// ─── Signing ──────────────────────────────────────────────────────────────────

/**
 * Signs an unsigned credential with the Ed25519 private key from environment.
 *
 * @param credential  - The credential WITHOUT a proof field
 * @param privateKeyB64 - base64url-encoded 32-byte Ed25519 private key seed
 * @param keyId       - Key identifier for rotation tracking (e.g. "key-1")
 * @param appUrl      - Base URL of the issuer (e.g. "https://hallmark.dev")
 * @returns { signed, contentHash } — the signed credential and its content hash
 */
export async function signCredential(
  credential: UnsignedCredential,
  privateKeyB64: string,
  keyId: string,
  appUrl: string
): Promise<{ signed: SignedCredential; contentHash: string }> {
  const privateKeyBytes = base64urlToBytes(privateKeyB64);

  // 1. Canonicalize + hash
  const { canonical, hash: contentHash } = hashCredential(credential);

  // 2. Sign the canonical bytes (NOT the hash — sign the full canonical form)
  const signatureBytes = await ed.signAsync(canonical, privateKeyBytes);
  const proofValue = bytesToBase64url(signatureBytes);

  // 3. Build the proof object
  const proof: CredentialProof = {
    type: "Ed25519Signature2020",
    created: new Date().toISOString(),
    verificationMethod: `${appUrl}/.well-known/keys.json#${keyId}`,
    proofValue,
  };

  // 4. Return signed credential (proof appended last, per VC spec)
  const signed: SignedCredential = { ...credential, proof };

  return { signed, contentHash };
}

// ─── Verification ─────────────────────────────────────────────────────────────

/**
 * Verifies a signed credential against a public key.
 *
 * Checks:
 *   (a) signature is valid for the canonical credential bytes
 *   (b) stored contentHash matches freshly computed hash
 *
 * @param credential    - The full signed credential (with proof)
 * @param publicKeyB64  - base64url-encoded 32-byte Ed25519 public key
 * @param storedHash    - The contentHash stored in the database
 */
export async function verifyCredential(
  credential: SignedCredential,
  publicKeyB64: string,
  storedHash: string
): Promise<VerificationResult> {
  const credentialId = credential.id;
  const keyId = credential.proof.verificationMethod.split("#").pop() ?? "unknown";

  // Extract the unsigned credential (everything except proof)
  const { proof, ...unsigned } = credential;
  const unsignedCredential = unsigned as UnsignedCredential;

  // Compute canonical bytes and hash
  const { canonical, hash: computedHash } = hashCredential(unsignedCredential);

  // Check (b): hash integrity
  const hashMatches = computedHash === storedHash;

  // Check (a): signature validity
  let signatureValid = false;
  let error: string | undefined;

  try {
    const publicKeyBytes = base64urlToBytes(publicKeyB64);
    const signatureBytes = base64urlToBytes(proof.proofValue);
    signatureValid = await ed.verifyAsync(signatureBytes, canonical, publicKeyBytes);
  } catch (err) {
    error = err instanceof Error ? err.message : "Signature verification failed";
    signatureValid = false;
  }

  return {
    valid: signatureValid && hashMatches,
    signatureValid,
    hashMatches,
    error,
    details: {
      credentialId,
      keyId,
      contentHash: storedHash,
      computedHash,
    },
  };
}

/**
 * Fetches the public key from a verification method URL and verifies.
 * Used by the offline CLI verifier.
 *
 * @param credential  - Signed credential to verify
 * @param storedHash  - Content hash to check against
 * @param fetchPublicKey - Async function that fetches the public key given a key ID
 */
export async function verifyCredentialWithFetcher(
  credential: SignedCredential,
  storedHash: string,
  fetchPublicKey: (verificationMethod: string) => Promise<string>
): Promise<VerificationResult> {
  const publicKeyB64 = await fetchPublicKey(credential.proof.verificationMethod);
  return verifyCredential(credential, publicKeyB64, storedHash);
}
