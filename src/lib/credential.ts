import "server-only";
import { createPrivateKey, createPublicKey, sign, verify, type KeyObject } from "node:crypto";
import { appUrl, BRAND } from "./config";
import type { MergedPull } from "./github";
import { canonicalize } from "./jcs";

const PKCS8_ED25519_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");

let keys: { priv: KeyObject; pub: KeyObject; kid: string } | null = null;

function getKeys() {
  if (keys) return keys;
  const seed = process.env.UPSTREAM_SIGNING_SEED;
  if (!seed) throw new Error("UPSTREAM_SIGNING_SEED is not set. Run `npm run keygen`.");
  const raw = Buffer.from(seed, "base64url");
  if (raw.length !== 32) throw new Error("UPSTREAM_SIGNING_SEED must be 32 bytes, base64url.");
  const priv = createPrivateKey({ key: Buffer.concat([PKCS8_ED25519_PREFIX, raw]), format: "der", type: "pkcs8" });
  keys = { priv, pub: createPublicKey(priv), kid: process.env.UPSTREAM_KEY_ID ?? "key-1" };
  return keys;
}

export function publicJwks() {
  const { pub, kid } = getKeys();
  const jwk = pub.export({ format: "jwk" });
  return { keys: [{ ...jwk, kid, alg: "EdDSA", use: "sig" }] };
}

export const PROOF_TYPE = "upstream-ed25519-jcs-v1";

export type Credential = Record<string, unknown> & {
  proof: { type: string; verificationMethod: string; created: string; proofValue: string };
};

/**
 * The credential is built only from facts GitHub returns live, so it is
 * deterministic: the same PR always yields the same bytes and (Ed25519 being
 * deterministic) the same signature. Nothing needs to be stored to verify it.
 */
export function unsignedCredential(p: MergedPull, author: string) {
  const base = appUrl();
  const [owner, name] = p.repo.split("/");
  return {
    "@context": ["https://www.w3.org/ns/credentials/v2", "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json"],
    id: `${base}/v/${owner}/${name}/${p.number}`,
    type: ["VerifiableCredential", "OpenBadgeCredential"],
    issuer: { id: base, type: ["Profile"], name: BRAND },
    validFrom: p.mergedAt,
    name: `Merged into ${p.repo}`,
    credentialSubject: {
      id: `https://github.com/${author}`,
      type: ["AchievementSubject"],
      achievement: {
        id: `${base}/stamp/${owner}/${name}`,
        type: ["Achievement"],
        name: `${p.repo} contributor`,
        description: `Authored a pull request merged into ${p.repo}.`,
        criteria: { narrative: "A public pull request authored by the subject and merged by the project's maintainers." },
      },
    },
    evidence: [
      {
        id: p.url,
        type: ["Evidence"],
        name: p.title,
        pullRequest: p.number,
        mergedAt: p.mergedAt,
        mergeCommit: p.mergeCommit,
        additions: p.additions,
        deletions: p.deletions,
        githubSignedMergeCommit: p.githubSigned,
      },
    ],
  };
}

export function signCredential(p: MergedPull, author: string): Credential {
  const { priv, kid } = getKeys();
  const doc = unsignedCredential(p, author);
  const sig = sign(null, Buffer.from(canonicalize(doc)), priv);
  return {
    ...doc,
    proof: {
      type: PROOF_TYPE,
      verificationMethod: `${appUrl()}/.well-known/upstream-keys.json#${kid}`,
      created: p.mergedAt,
      proofValue: sig.toString("base64url"),
    },
  };
}

export function verifyCredential(cred: Credential): boolean {
  const { pub } = getKeys();
  const { proof, ...doc } = cred;
  try {
    return verify(null, Buffer.from(canonicalize(doc)), pub, Buffer.from(proof.proofValue, "base64url"));
  } catch {
    return false;
  }
}
