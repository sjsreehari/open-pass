/**
 * Hallmark — Cryptographic Signer & Key Management Abstraction
 * ─────────────────────────────────────────────────────────────────────────────
 * Defines the Signer interface to decouple credential signing from local
 * environment variables, allowing seamless integration with Hardware Security
 * Modules (HSMs) or Cloud KMS (AWS KMS, GCP Cloud KMS, HashiCorp Vault).
 */

import * as ed from "@noble/ed25519";
import { base64urlToBytes, bytesToBase64url } from "./signing";
import { APP_CONFIG } from "@/config/app";

/**
 * Standard interface for cryptographic signing providers.
 */
export interface Signer {
  /** Identifier for this key (e.g. "key-1", "key-2", or KMS key ARN/URI). */
  readonly keyId: string;

  /** Algorithm used by this signer (e.g. "Ed25519"). */
  readonly algorithm: string;

  /** Retrieves the base64url-encoded public key. */
  getPublicKey(): Promise<string>;

  /**
   * Signs raw bytes and returns the signature.
   * For Ed25519, input is the message bytes and output is the 64-byte signature.
   */
  sign(data: Uint8Array): Promise<Uint8Array>;
}

/**
 * Standard JWK representation for public keys exposed via JWKS.
 */
export interface JsonWebKey {
  kid: string;
  kty: string;
  crv: string;
  x: string;
  use: string;
  alg: string;
}

/**
 * In-memory / environment variable backed Ed25519 Signer.
 */
export class EnvEd25519Signer implements Signer {
  readonly algorithm = "Ed25519";
  private publicKeyB64?: string;

  constructor(
    private readonly privateKeyB64: string,
    readonly keyId: string,
    publicKeyB64?: string
  ) {
    this.publicKeyB64 = publicKeyB64;
  }

  async getPublicKey(): Promise<string> {
    if (this.publicKeyB64) {
      return this.publicKeyB64;
    }
    const privBytes = base64urlToBytes(this.privateKeyB64);
    const pubBytes = await ed.getPublicKeyAsync(privBytes);
    this.publicKeyB64 = bytesToBase64url(pubBytes);
    return this.publicKeyB64;
  }

  async sign(data: Uint8Array): Promise<Uint8Array> {
    const privBytes = base64urlToBytes(this.privateKeyB64);
    return ed.signAsync(data, privBytes);
  }
}

/**
 * Registry interface for key management and rotation.
 */
export interface KeyRegistry {
  getActiveSigner(): Promise<Signer>;
  getPublicKey(keyId: string): Promise<string | null>;
  getAllPublicKeys(): Promise<JsonWebKey[]>;
}

/**
 * Environment-backed KeyRegistry supporting key rotation.
 * Loads active signing key from SIGNING_PRIVATE_KEY and historical public
 * keys from SIGNING_PREVIOUS_KEYS JSON string or environment variables.
 */
export class EnvKeyRegistry implements KeyRegistry {
  constructor(private readonly env: Record<string, string | undefined> = process.env) {}

  async getActiveSigner(): Promise<Signer> {
    const privateKey = this.env.SIGNING_PRIVATE_KEY;
    const keyId = this.env.SIGNING_KEY_ID || APP_CONFIG.ACTIVE_KEY_ID;
    const publicKey = this.env.SIGNING_PUBLIC_KEY;

    if (!privateKey) {
      throw new Error(
        "Cannot load active signer: SIGNING_PRIVATE_KEY is missing from environment"
      );
    }

    return new EnvEd25519Signer(privateKey, keyId, publicKey);
  }

  async getPublicKey(keyId: string): Promise<string | null> {
    const all = await this.getAllPublicKeys();
    const found = all.find((k) => k.kid === keyId);
    return found ? found.x : null;
  }

  async getAllPublicKeys(): Promise<JsonWebKey[]> {
    const keys: JsonWebKey[] = [];
    const activeKeyId = this.env.SIGNING_KEY_ID || APP_CONFIG.ACTIVE_KEY_ID;

    // 1. Active key
    if (this.env.SIGNING_PUBLIC_KEY) {
      keys.push({
        kid: activeKeyId,
        kty: "OKP",
        crv: "Ed25519",
        x: this.env.SIGNING_PUBLIC_KEY,
        use: "sig",
        alg: "EdDSA",
      });
    } else if (this.env.SIGNING_PRIVATE_KEY) {
      const signer = new EnvEd25519Signer(this.env.SIGNING_PRIVATE_KEY, activeKeyId);
      const pub = await signer.getPublicKey();
      keys.push({
        kid: activeKeyId,
        kty: "OKP",
        crv: "Ed25519",
        x: pub,
        use: "sig",
        alg: "EdDSA",
      });
    }

    // 2. Previous keys from SIGNING_PREVIOUS_KEYS JSON
    // e.g. '[{"kid":"key-1","publicKey":"..."}]'
    const prevJson = this.env.SIGNING_PREVIOUS_KEYS;
    if (prevJson) {
      try {
        const parsed = JSON.parse(prevJson) as Array<{
          kid: string;
          publicKey?: string;
          x?: string;
        }>;
        for (const item of parsed) {
          const pub = item.publicKey || item.x;
          if (item.kid && pub && !keys.some((k) => k.kid === item.kid)) {
            keys.push({
              kid: item.kid,
              kty: "OKP",
              crv: "Ed25519",
              x: pub,
              use: "sig",
              alg: "EdDSA",
            });
          }
        }
      } catch (err) {
        console.warn("Failed to parse SIGNING_PREVIOUS_KEYS environment variable:", err);
      }
    }

    // 3. Previous keys from individual env vars: SIGNING_PUBLIC_KEY_<KEYID>
    for (const [envKey, val] of Object.entries(this.env)) {
      if (val && envKey.startsWith("SIGNING_PUBLIC_KEY_")) {
        const kid = envKey.replace("SIGNING_PUBLIC_KEY_", "").toLowerCase().replace(/_/g, "-");
        if (!keys.some((k) => k.kid === kid)) {
          keys.push({
            kid,
            kty: "OKP",
            crv: "Ed25519",
            x: val,
            use: "sig",
            alg: "EdDSA",
          });
        }
      }
    }

    return keys;
  }
}

/** Global default key registry instance */
export const defaultKeyRegistry = new EnvKeyRegistry();

/** Convenience helper to get the active signer */
export async function getActiveSigner(): Promise<Signer> {
  return defaultKeyRegistry.getActiveSigner();
}
