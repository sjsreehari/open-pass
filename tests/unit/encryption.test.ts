import { describe, it, expect, beforeAll } from "vitest";
import { encryptToken, decryptToken } from "../../lib/crypto/encryption";

describe("Token Encryption (AES-256-GCM)", () => {
  beforeAll(() => {
    // 32 bytes hex = 64 hex characters
    process.env.TOKEN_ENCRYPTION_KEY = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  });

  it("encrypts and decrypts a token correctly", () => {
    const rawToken = "gho_16C7e42F292c6912E7710c838347Ae178B4a";
    const encrypted = encryptToken(rawToken);

    expect(encrypted.encrypted).toBeDefined();
    expect(encrypted.iv).toBeDefined();
    expect(encrypted.tag).toBeDefined();
    expect(encrypted.encrypted).not.toBe(rawToken);

    const decrypted = decryptToken(encrypted.encrypted, encrypted.iv, encrypted.tag);
    expect(decrypted).toBe(rawToken);
  });

  it("produces different ciphertext each time due to random IV", () => {
    const rawToken = "ghp_secret_access_token_12345";
    const enc1 = encryptToken(rawToken);
    const enc2 = encryptToken(rawToken);

    expect(enc1.iv).not.toBe(enc2.iv);
    expect(enc1.encrypted).not.toBe(enc2.encrypted);

    expect(decryptToken(enc1.encrypted, enc1.iv, enc1.tag)).toBe(rawToken);
    expect(decryptToken(enc2.encrypted, enc2.iv, enc2.tag)).toBe(rawToken);
  });

  it("fails decryption if ciphertext or tag is modified", () => {
    const rawToken = "my_secret_token";
    const encrypted = encryptToken(rawToken);

    // Tamper with auth tag
    const tamperedTag = Buffer.from(encrypted.tag, "base64");
    tamperedTag[0] = (tamperedTag[0] ?? 0) ^ 0xff;
    const badTag = tamperedTag.toString("base64");

    expect(() => {
      decryptToken(encrypted.encrypted, encrypted.iv, badTag);
    }).toThrow();
  });
});
