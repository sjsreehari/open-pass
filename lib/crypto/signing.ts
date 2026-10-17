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

// ─── Types ────────────────────────────────────────────────────────────────────

/** Legacy proof format (VC 1.1 era). */
export interface LegacyCredentialProof {
  type: "Ed25519Signature2020";
  created: string;
  verificationMethod: string;
  proofValue: string; // base64url-encoded Ed25519 signature
}

/** W3C Data Integrity Proof format (VC 2.0 / eddsa-jcs-2022 cryptosuite). */
export interface DataIntegrityProof {
  type: "DataIntegrityProof";
  cryptosuite: "eddsa-jcs-2022";
  created: string;
  verificationMethod: string;
  proofPurpose: "assertionMethod";
  proofValue: string; // multibase-encoded signature (e.g. z... for base58-btc)
}

/** The proof object attached to a signed credential (supports Data Integrity & legacy). */
export type CredentialProof = DataIntegrityProof | LegacyCredentialProof;

/** A Hallmark Verifiable Credential (unsigned — no proof field). */
export interface UnsignedCredential {
  "@context": string[];
  id: string;
  type: string[];
  issuer: { id: string; name: string };
  validFrom: string;
  credentialSubject: CredentialSubject;
  credentialStatus?: {
    id: string;
    type: string;
    statusPurpose?: string;
    [key: string]: unknown;
  };
}

/** A fully signed Hallmark Verifiable Credential. */
export interface SignedCredential extends UnsignedCredential {
  proof: CredentialProof;
}

/** The subject of a credential — the badge holder. */
export interface CredentialSubject {
  id?: string;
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

// ─── Key & Encoding Utilities ──────────────────────────────────────────────────

const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/**
 * Encodes a Uint8Array to base58-btc string.
 */
export function bytesToBase58Btc(bytes: Uint8Array): string {
  if (bytes.length === 0) return "";
  const digits: number[] = [0];
  for (let i = 0; i < bytes.length; i++) {
    let carry = bytes[i] ?? 0;
    for (let j = 0; j < digits.length; j++) {
      carry += (digits[j] ?? 0) << 8;
      digits[j] = carry % 58;
      carry = (carry / 58) | 0;
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = (carry / 58) | 0;
    }
  }
  let str = "";
  for (let i = 0; i < bytes.length && bytes[i] === 0; i++) {
    str += BASE58_ALPHABET[0]!;
  }
  for (let i = digits.length - 1; i >= 0; i--) {
    const digit = digits[i];
    if (digit !== undefined) {
      str += BASE58_ALPHABET[digit] ?? "";
    }
  }
  return str;
}

/**
 * Decodes a base58-btc string to a Uint8Array.
 */
export function base58BtcToBytes(str: string): Uint8Array {
  if (str.length === 0) return new Uint8Array(0);
  const bytes: number[] = [0];
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    if (!char) continue;
    const value = BASE58_ALPHABET.indexOf(char);
    if (value === -1) {
      throw new Error(`Invalid base58 character: ${char}`);
    }
    let carry = value;
    for (let j = 0; j < bytes.length; j++) {
      carry += (bytes[j] ?? 0) * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  const leadingZeros: number[] = [];
  for (let i = 0; i < str.length && str[i] === BASE58_ALPHABET[0]; i++) {
    leadingZeros.push(0);
  }
  return new Uint8Array([...leadingZeros, ...bytes.reverse()]);
}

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

export interface SignOptions {
  /**
   * Cryptographic proof suite to use:
   * - "eddsa-jcs-2022" (default): W3C Data Integrity 1.0 proof
   * - "Ed25519Signature2020": VC 1.1-era legacy signature suite
   */
  suite?: "eddsa-jcs-2022" | "Ed25519Signature2020";
  created?: string;
}

/**
 * Signs an unsigned credential with a Signer instance or Ed25519 private key seed.
 * By default creates a W3C Data Integrity Proof (eddsa-jcs-2022 cryptosuite).
 */
export async function signCredential(
  credential: UnsignedCredential,
  signer: { keyId: string; sign: (data: Uint8Array) => Promise<Uint8Array> },
  appUrl?: string,
  options?: SignOptions
): Promise<{ signed: SignedCredential; contentHash: string }>;
export async function signCredential(
  credential: UnsignedCredential,
  privateKey: string,
  keyId?: string,
  appUrl?: string,
  options?: SignOptions
): Promise<{ signed: SignedCredential; contentHash: string }>;
export async function signCredential(
  credential: UnsignedCredential,
  signerOrPrivateKey:
    | { keyId: string; sign: (data: Uint8Array) => Promise<Uint8Array> }
    | string,
  keyIdOrAppUrl?: string,
  maybeAppUrlOrOptions?: string | SignOptions,
  maybeOptions?: SignOptions
): Promise<{ signed: SignedCredential; contentHash: string }> {
  const isSignerObject =
    typeof signerOrPrivateKey === "object" && "sign" in signerOrPrivateKey;

  let keyId: string;
  let appUrl: string;
  let options: SignOptions | undefined;

  if (isSignerObject) {
    keyId = signerOrPrivateKey.keyId;
    appUrl = keyIdOrAppUrl ?? "http://localhost:3000";
    options =
      typeof maybeAppUrlOrOptions === "object"
        ? maybeAppUrlOrOptions
        : maybeOptions;
  } else {
    keyId = keyIdOrAppUrl ?? "key-1";
    appUrl =
      typeof maybeAppUrlOrOptions === "string"
        ? maybeAppUrlOrOptions
        : "http://localhost:3000";
    options = maybeOptions;
  }

  const suite = options?.suite ?? "eddsa-jcs-2022";
  const created = options?.created ?? new Date().toISOString();
  const verificationMethod = `${appUrl}/.well-known/keys.json#${keyId}`;

  // 1. Canonicalize document + compute SHA-256 contentHash
  const { canonical, hash: contentHash } = hashCredential(credential);

  let proof: CredentialProof;

  // Sign helper function dispatching to Signer or raw private key
  const doSign = async (data: Uint8Array): Promise<Uint8Array> => {
    if (isSignerObject) {
      return signerOrPrivateKey.sign(data);
    } else {
      const privateKeyBytes = base64urlToBytes(signerOrPrivateKey);
      return ed.signAsync(data, privateKeyBytes);
    }
  };

  if (suite === "eddsa-jcs-2022") {
    // W3C Data Integrity Proof (eddsa-jcs-2022)
    // 2a. Canonicalize proofConfig (proof without proofValue) and hash it
    const proofConfig = {
      type: "DataIntegrityProof" as const,
      cryptosuite: "eddsa-jcs-2022" as const,
      created,
      verificationMethod,
      proofPurpose: "assertionMethod" as const,
    };
    const proofConfigBytes = Buffer.from(canonicalize(proofConfig), "utf-8");
    const proofConfigHash = createHash("sha256").update(proofConfigBytes).digest();
    const docHashBytes = createHash("sha256").update(canonical).digest();

    // 2b. Sign combined hash (proofConfigHash || docHashBytes)
    const combinedBytes = Buffer.concat([proofConfigHash, docHashBytes]);
    const signatureBytes = await doSign(combinedBytes);

    // 2c. Multibase base58-btc encoding (prefixed with 'z')
    const proofValue = "z" + bytesToBase58Btc(signatureBytes);

    proof = {
      ...proofConfig,
      proofValue,
    };
  } else {
    // Legacy Ed25519Signature2020: sign canonical document bytes directly
    const signatureBytes = await doSign(canonical);
    const proofValue = bytesToBase64url(signatureBytes);

    proof = {
      type: "Ed25519Signature2020",
      created,
      verificationMethod,
      proofValue,
    };
  }

  // 3. Return signed credential (proof appended per VC spec)
  const signed: SignedCredential = { ...credential, proof };

  return { signed, contentHash };
}

// ─── Verification ─────────────────────────────────────────────────────────────

/**
 * Decodes a proofValue string from multibase base58-btc ('z...'), multibase base64url ('u...'),
 * or plain base64url.
 */
function decodeProofValue(proofValue: string, isDataIntegrity = false): Uint8Array {
  if (isDataIntegrity && proofValue.startsWith("z")) {
    return base58BtcToBytes(proofValue.slice(1));
  }
  if (isDataIntegrity && proofValue.startsWith("u")) {
    return base64urlToBytes(proofValue.slice(1));
  }
  // Try base64url first (standard 64-byte Ed25519 signature in base64url)
  try {
    const bytes = base64urlToBytes(proofValue);
    if (bytes.length === 64) return bytes;
  } catch {
    // Ignore and try base58
  }
  // Fallback to base58
  try {
    return base58BtcToBytes(proofValue.startsWith("z") ? proofValue.slice(1) : proofValue);
  } catch {
    return base64urlToBytes(proofValue);
  }
}

/**
 * Verifies a signed credential against a public key.
 * Supports both modern Data Integrity (eddsa-jcs-2022) proofs and legacy
 * Ed25519Signature2020 credentials without breaking existing badges.
 *
 * Checks:
 *   (a) signature is valid for the canonical credential data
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
    const isDataIntegrity = proof.type === "DataIntegrityProof";
    const signatureBytes = decodeProofValue(proof.proofValue, isDataIntegrity);

    if (proof.type === "DataIntegrityProof" && proof.cryptosuite === "eddsa-jcs-2022") {
      // Data Integrity Proof verification: verify combined proofConfigHash || docHashBytes
      const proofConfig = {
        type: proof.type,
        cryptosuite: proof.cryptosuite,
        created: proof.created,
        verificationMethod: proof.verificationMethod,
        proofPurpose: proof.proofPurpose,
      };
      const proofConfigBytes = Buffer.from(canonicalize(proofConfig), "utf-8");
      const proofConfigHash = createHash("sha256").update(proofConfigBytes).digest();
      const docHashBytes = createHash("sha256").update(canonical).digest();
      const combinedBytes = Buffer.concat([proofConfigHash, docHashBytes]);

      signatureValid = await ed.verifyAsync(signatureBytes, combinedBytes, publicKeyBytes);
    } else {
      // Legacy Ed25519Signature2020: verify canonical document bytes directly
      signatureValid = await ed.verifyAsync(signatureBytes, canonical, publicKeyBytes);
    }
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
