// Generates an Ed25519 signing seed and writes it to .env.local (never commit it).
// Usage: node scripts/keygen.mjs
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const file = new URL("../.env.local", import.meta.url);
let env = existsSync(file) ? readFileSync(file, "utf8") : "";

// .env.example comes with these names and nothing after them, which isn't a seed yet
const has = (name) => new RegExp(`^${name}=[ \\t]*["']?[^\\s"']`, "m").test(env);
const put = (name, value) => {
  const line = new RegExp(`^${name}=.*$`, "m");
  if (line.test(env)) env = env.replace(line, `${name}=${value}`);
  else env += `${env && !env.endsWith("\n") ? "\n" : ""}${name}=${value}\n`;
};

if (has("UPSTREAM_SIGNING_SEED")) {
  console.log("A signing seed already exists in .env.local. Delete it first to rotate.");
  process.exit(0);
}

put("UPSTREAM_SIGNING_SEED", randomBytes(32).toString("base64url"));
if (!has("UPSTREAM_KEY_ID")) put("UPSTREAM_KEY_ID", "key-1");
writeFileSync(file, env);
console.log("Wrote a new Ed25519 signing seed to .env.local");
