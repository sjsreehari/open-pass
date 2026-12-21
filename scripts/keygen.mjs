// Generates an Ed25519 signing seed and writes it to .env.local (never commit it).
// Usage: node scripts/keygen.mjs
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const file = new URL("../.env.local", import.meta.url);
let env = existsSync(file) ? readFileSync(file, "utf8") : "";

if (/^UPSTREAM_SIGNING_SEED=/m.test(env)) {
  console.log("A signing seed already exists in .env.local. Delete it first to rotate.");
  process.exit(0);
}

const seed = randomBytes(32).toString("base64url");
env += `${env && !env.endsWith("\n") ? "\n" : ""}UPSTREAM_SIGNING_SEED=${seed}\nUPSTREAM_KEY_ID=key-1\n`;
writeFileSync(file, env);
console.log("Wrote a new Ed25519 signing seed to .env.local");
