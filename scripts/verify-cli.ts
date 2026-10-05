#!/usr/bin/env tsx
/**
 * Hallmark — Standalone CLI Verifier
 * ─────────────────────────────────────────────────────────────────────────────
 * Verifies a Hallmark credential offline using only the public key.
 * The only network request is fetching the issuer's public keys.
 *
 * Usage:
 *   pnpm verify https://hallmark.dev/v/abc123def456
 *   pnpm verify ./credential.json
 *   npx hallmark-verify https://hallmark.dev/v/abc123def456
 *
 * Exit codes:
 *   0 = valid credential
 *   1 = invalid credential or verification error
 *   2 = usage error
 */

import * as fs from "fs";
import * as path from "path";
import type { SignedCredential } from "../lib/crypto/signing";
import { verifyCredential, base64urlToBytes, bytesToBase64url } from "../lib/crypto/signing";

const BOLD = "\x1b[1m";
const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const RESET = "\x1b[0m";
const DIM = "\x1b[2m";

interface WellKnownKey {
  kid: string;
  kty: string;
  crv: string;
  x: string; // base64url public key
  use?: string;
  alg?: string;
}

interface WellKnownKeys {
  keys: WellKnownKey[];
}

async function fetchCredential(urlOrPath: string): Promise<{
  credential: SignedCredential;
  contentHash: string;
}> {
  if (urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")) {
    // Fetch from URL — append .json to get raw credential
    const jsonUrl = urlOrPath.endsWith(".json")
      ? urlOrPath
      : urlOrPath.replace(/\/$/, "") + ".json";

    const resp = await fetch(jsonUrl);
    if (!resp.ok) {
      throw new Error(`Failed to fetch credential: HTTP ${resp.status} from ${jsonUrl}`);
    }
    const data = await resp.json() as { credential: SignedCredential; contentHash: string };
    return data;
  } else {
    // Read from local file
    const filePath = path.resolve(urlOrPath);
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(raw) as { credential: SignedCredential; contentHash: string };
    return data;
  }
}

async function fetchPublicKey(verificationMethod: string): Promise<string> {
  // Extract key ID from verificationMethod URL
  // e.g. "https://hallmark.dev/.well-known/keys.json#key-1"
  const hashIdx = verificationMethod.indexOf("#");
  if (hashIdx === -1) {
    throw new Error(`Invalid verificationMethod URL (no # fragment): ${verificationMethod}`);
  }

  const keysUrl = verificationMethod.substring(0, hashIdx);
  const keyId = verificationMethod.substring(hashIdx + 1);

  console.log(`${DIM}  Fetching public keys from: ${keysUrl}${RESET}`);

  const resp = await fetch(keysUrl);
  if (!resp.ok) {
    throw new Error(`Failed to fetch public keys: HTTP ${resp.status} from ${keysUrl}`);
  }

  const keysDoc = await resp.json() as WellKnownKeys;
  const key = keysDoc.keys.find((k) => k.kid === keyId);

  if (!key) {
    throw new Error(
      `Key not found: ${keyId} in ${keysUrl}. Available keys: ${keysDoc.keys.map((k) => k.kid).join(", ")}`
    );
  }

  if (key.kty !== "OKP" || key.crv !== "Ed25519") {
    throw new Error(`Unsupported key type: kty=${key.kty}, crv=${key.crv}. Expected OKP/Ed25519.`);
  }

  return key.x; // base64url public key
}

function printDivider() {
  console.log(`${DIM}${"─".repeat(52)}${RESET}`);
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
    console.log(`
${BOLD}Hallmark Credential Verifier${RESET}

${BOLD}Usage:${RESET}
  pnpm verify <url|file>

${BOLD}Arguments:${RESET}
  url    HTTPS URL to a credential (e.g. https://hallmark.dev/v/abc123)
  file   Path to a local credential JSON file

${BOLD}Examples:${RESET}
  pnpm verify https://hallmark.dev/v/abc123def456
  pnpm verify ./my-credential.json

${BOLD}Exit codes:${RESET}
  0  Valid credential
  1  Invalid credential or error
  2  Usage error
`);
    process.exit(2);
  }

  const input = args[0]!;

  console.log("");
  console.log(`${BOLD}${CYAN}🔍 Hallmark Credential Verifier${RESET}`);
  printDivider();
  console.log(`${DIM}Input: ${input}${RESET}`);
  console.log("");

  // Step 1: Fetch credential
  console.log(`${DIM}[1/3] Loading credential...${RESET}`);
  let credential: SignedCredential;
  let contentHash: string;

  try {
    const data = await fetchCredential(input);
    credential = data.credential;
    contentHash = data.contentHash;
    console.log(`${GREEN}  ✓ Credential loaded (ID: ${credential.id})${RESET}`);
  } catch (err) {
    console.error(
      `${RED}  ✗ Failed to load credential: ${err instanceof Error ? err.message : String(err)}${RESET}`
    );
    process.exit(1);
  }

  // Step 2: Fetch public key
  console.log(`${DIM}[2/3] Fetching public key...${RESET}`);
  let publicKeyB64: string;

  try {
    publicKeyB64 = await fetchPublicKey(credential.proof.verificationMethod);
    const keyId = credential.proof.verificationMethod.split("#").pop();
    console.log(`${GREEN}  ✓ Public key fetched (kid: ${keyId})${RESET}`);
  } catch (err) {
    console.error(
      `${RED}  ✗ Failed to fetch public key: ${err instanceof Error ? err.message : String(err)}${RESET}`
    );
    process.exit(1);
  }

  // Step 3: Verify
  console.log(`${DIM}[3/3] Verifying credential...${RESET}`);
  const result = await verifyCredential(credential, publicKeyB64, contentHash);

  console.log("");
  printDivider();

  // Print results
  const subject = credential.credentialSubject;
  const achievement = subject.achievement;

  console.log(`${BOLD}Credential Details:${RESET}`);
  console.log(`  ID:         ${credential.id}`);
  console.log(`  Holder:     @${subject.githubLogin} (GitHub ID: ${subject.githubId})`);
  console.log(
    `  Badge:      ${achievement.badgeType} / ${achievement.level}${
      achievement.repo ? ` → ${achievement.repo}` : ""
    }`
  );
  console.log(`  Criteria:   ${achievement.criteria}`);
  console.log(`  Issued:     ${credential.validFrom}`);

  console.log("");
  console.log(`${BOLD}Verification Checks:${RESET}`);
  console.log(
    `  Signature:  ${result.signatureValid ? `${GREEN}✓ VALID${RESET}` : `${RED}✗ INVALID${RESET}`}`
  );
  console.log(
    `  Hash:       ${result.hashMatches ? `${GREEN}✓ MATCHES${RESET}` : `${RED}✗ MISMATCH${RESET}`}`
  );
  console.log(`  Hash:       ${result.details.contentHash}`);
  console.log(`  Key ID:     ${result.details.keyId}`);

  if (result.error) {
    console.log(`${YELLOW}  Warning:    ${result.error}${RESET}`);
  }

  printDivider();

  if (result.valid) {
    console.log("");
    console.log(`${BOLD}${GREEN}✅  CREDENTIAL IS VALID${RESET}`);
    console.log(
      `${DIM}The signature is authentic and the credential has not been tampered with.${RESET}`
    );
    console.log("");
    process.exit(0);
  } else {
    console.log("");
    console.log(`${BOLD}${RED}❌  CREDENTIAL IS INVALID${RESET}`);
    if (!result.signatureValid) {
      console.log(`${RED}The signature verification failed — credential may be tampered.${RESET}`);
    }
    if (!result.hashMatches) {
      console.log(
        `${RED}Content hash mismatch — the stored credential does not match what was signed.${RESET}`
      );
    }
    console.log("");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`${RED}Unexpected error: ${err instanceof Error ? err.message : String(err)}${RESET}`);
  process.exit(1);
});
