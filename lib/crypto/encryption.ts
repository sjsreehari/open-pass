/**
 * Hallmark — Token Encryption at Rest
 * ─────────────────────────────────────────────────────────────────────────────
 * AES-256-GCM authenticated encryption for sensitive tokens (such as GitHub OAuth
 * access tokens). Encrypted values are stored as base64 strings with IV and auth tag.
 *
 * Requirements:
 * - TOKEN_ENCRYPTION_KEY must be a 64-character hex string (32 bytes).
 */

import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12; // 96-bit IV recommended for GCM
const AUTH_TAG_LENGTH = 16; // 128-bit authentication tag

function getEncryptionKey(): Buffer {
  const hexKey = process.env.TOKEN_ENCRYPTION_KEY;
  if (!hexKey) {
    throw new Error("TOKEN_ENCRYPTION_KEY environment variable is not defined");
  }
  if (hexKey.length !== 64) {
    throw new Error("TOKEN_ENCRYPTION_KEY must be a 64-character hex string (32 bytes)");
  }
  return Buffer.from(hexKey, "hex");
}

export interface EncryptedData {
  encrypted: string; // base64 ciphertext
  iv: string;        // base64 initialization vector
  tag: string;       // base64 authentication tag
}

/**
 * Encrypts a plaintext string using AES-256-GCM.
 */
export function encryptToken(plaintext: string): EncryptedData {
  const key = getEncryptionKey();
  const iv = randomBytes(IV_LENGTH);

  const cipher = createCipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    encrypted: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
  };
}

/**
 * Decrypts ciphertext with IV and auth tag using AES-256-GCM.
 */
export function decryptToken(encryptedBase64: string, ivBase64: string, tagBase64: string): string {
  const key = getEncryptionKey();
  const iv = Buffer.from(ivBase64, "base64");
  const tag = Buffer.from(tagBase64, "base64");
  const encrypted = Buffer.from(encryptedBase64, "base64");

  const decipher = createDecipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString("utf8");
}
