#!/usr/bin/env tsx
/**
 * Hallmark — Key Generation Script
 * ─────────────────────────────────────────────────────────────────────────────
 * Generates a new Ed25519 key pair for credential signing.
 * Outputs the base64url-encoded private and public keys to stdout.
 *
 * Usage: pnpm keygen
 *
 * The private key (SIGNING_PRIVATE_KEY) must be kept secret.
 * The public key (SIGNING_PUBLIC_KEY) is served at /.well-known/keys.json.
 *
 * For key rotation:
 *   1. Generate a new key pair with this script.
 *   2. Add the new key to /.well-known/keys.json (keep old keys for verification).
 *   3. Update SIGNING_PRIVATE_KEY and SIGNING_KEY_ID in your env.
 *   4. Old credentials remain verifiable via the old public key.
 */

import { generateKeyPair } from "../lib/crypto/signing";
import * as fs from "fs";
import * as path from "path";
import * as readline from "readline";

const BOLD = "\x1b[1m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const RED = "\x1b[31m";
const CYAN = "\x1b[36m";
const RESET = "\x1b[0m";
const DIM = "\x1b[2m";

function banner() {
  console.log("");
  console.log(`${BOLD}${CYAN}┌─────────────────────────────────────────┐${RESET}`);
  console.log(`${BOLD}${CYAN}│   🔑  Hallmark Key Generator             │${RESET}`);
  console.log(`${BOLD}${CYAN}│   Ed25519 signing key pair               │${RESET}`);
  console.log(`${BOLD}${CYAN}└─────────────────────────────────────────┘${RESET}`);
  console.log("");
}

async function askQuestion(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  banner();

  console.log(`${DIM}Generating Ed25519 key pair...${RESET}`);
  const { privateKey, publicKey } = await generateKeyPair();
  console.log(`${GREEN}✓ Key pair generated successfully!${RESET}\n`);

  const keyId = `key-${Date.now()}`;

  console.log(`${BOLD}Generated Keys:${RESET}`);
  console.log(`${DIM}─────────────────────────────────────────────────${RESET}`);
  console.log(`${BOLD}SIGNING_KEY_ID${RESET}     = ${keyId}`);
  console.log(`${BOLD}SIGNING_PRIVATE_KEY${RESET} = ${privateKey}`);
  console.log(`${BOLD}SIGNING_PUBLIC_KEY${RESET}  = ${publicKey}`);
  console.log(`${DIM}─────────────────────────────────────────────────${RESET}`);
  console.log("");

  // Security warnings
  console.log(`${YELLOW}⚠️  SECURITY WARNINGS:${RESET}`);
  console.log(`${YELLOW}   • NEVER commit SIGNING_PRIVATE_KEY to version control.${RESET}`);
  console.log(`${YELLOW}   • Store it securely (e.g., GitHub Secrets, Vault, etc.).${RESET}`);
  console.log(`${YELLOW}   • The public key (SIGNING_PUBLIC_KEY) is safe to expose.${RESET}`);
  console.log(`${YELLOW}   • Keep old public keys when rotating — old credentials need them.${RESET}`);
  console.log("");

  // Check for existing .env.local
  const envPath = path.join(process.cwd(), ".env.local");
  const envExists = fs.existsSync(envPath);

  if (envExists) {
    const answer = await askQuestion(
      `${CYAN}? .env.local already exists. Update signing keys? (y/N): ${RESET}`
    );

    if (answer.toLowerCase() === "y") {
      let envContent = fs.readFileSync(envPath, "utf-8");

      // Replace or add the signing key variables
      const updates: Record<string, string> = {
        SIGNING_PRIVATE_KEY: privateKey,
        SIGNING_PUBLIC_KEY: publicKey,
        SIGNING_KEY_ID: keyId,
      };

      for (const [key, value] of Object.entries(updates)) {
        const regex = new RegExp(`^${key}=.*$`, "m");
        if (regex.test(envContent)) {
          envContent = envContent.replace(regex, `${key}=${value}`);
        } else {
          envContent += `\n${key}=${value}`;
        }
      }

      fs.writeFileSync(envPath, envContent);
      console.log(`${GREEN}✓ Updated .env.local with new signing keys.${RESET}`);
    } else {
      console.log(
        `${DIM}Skipped. Copy the keys above into your .env.local manually.${RESET}`
      );
    }
  } else {
    const answer = await askQuestion(
      `${CYAN}? .env.local not found. Create it from .env.example? (Y/n): ${RESET}`
    );

    if (answer.toLowerCase() !== "n") {
      const examplePath = path.join(process.cwd(), ".env.example");
      if (!fs.existsSync(examplePath)) {
        console.log(`${RED}✗ .env.example not found. Create .env.local manually.${RESET}`);
        process.exit(1);
      }

      let envContent = fs.readFileSync(examplePath, "utf-8");
      envContent = envContent.replace(/^SIGNING_PRIVATE_KEY=.*$/m, `SIGNING_PRIVATE_KEY=${privateKey}`);
      envContent = envContent.replace(/^SIGNING_PUBLIC_KEY=.*$/m, `SIGNING_PUBLIC_KEY=${publicKey}`);
      envContent = envContent.replace(/^SIGNING_KEY_ID=.*$/m, `SIGNING_KEY_ID=${keyId}`);

      fs.writeFileSync(envPath, envContent);
      console.log(`${GREEN}✓ Created .env.local with signing keys pre-filled.${RESET}`);
      console.log(
        `${YELLOW}  → Still need to fill in: DATABASE_URL, GITHUB_CLIENT_ID,${RESET}`
      );
      console.log(
        `${YELLOW}    GITHUB_CLIENT_SECRET, AUTH_SECRET, TOKEN_ENCRYPTION_KEY, IP_HASH_SALT${RESET}`
      );
    }
  }

  console.log("");
  console.log(`${GREEN}${BOLD}Done! Your signing keys are ready.${RESET}`);
  console.log(
    `${DIM}Next: Set up your GitHub OAuth app and fill in the remaining .env.local vars.${RESET}`
  );
  console.log("");

  // Output a public key JSON for /.well-known/keys.json
  const wellKnownKeys = {
    keys: [
      {
        kid: keyId,
        kty: "OKP",
        crv: "Ed25519",
        x: publicKey,
        use: "sig",
        alg: "EdDSA",
      },
    ],
  };

  console.log(`${BOLD}Public key JSON (for .well-known/keys.json):${RESET}`);
  console.log(JSON.stringify(wellKnownKeys, null, 2));
  console.log("");
}

main().catch((err) => {
  console.error(`${RED}✗ Key generation failed:${RESET}`, err);
  process.exit(1);
});
