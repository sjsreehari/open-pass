import "server-only";
import { createPrivateKey, createPublicKey, sign, verify, type KeyObject } from "node:crypto";
import { appUrl, BRAND } from "./config";
import type { MergedPull } from "./github";
import { canonicalize } from "./jcs";
import type { WorkStamp } from "./passport";
import { KIND_INFO } from "./work";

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

// keeps the first name of the project, so credentials signed before still check out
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
        id: `${base}/@${author}/${owner}/${name}`,
        type: ["Achievement"],
        name: `${p.repo} contributor`,
        description: `Authored a pull request merged into ${p.repo}.`,
        criteria: { narrative: "A public pull request authored by the subject and merged into a project the subject does not own." },
      },
    },
    evidence: [
      {
        id: p.url,
        type: ["Evidence"],
        name: p.title,
        pullRequest: p.number,
        mergedAt: p.mergedAt,
        mergedBy: p.mergedBy,
        mergeCommit: p.mergeCommit,
        additions: p.additions,
        deletions: p.deletions,
        githubSignedMergeCommit: p.githubSigned,
      },
    ],
  };
}

/** One signed record for a whole stamp: every merge of one kind in one project. */
export function signStamp(login: string, repo: string, stamp: WorkStamp): Credential {
  const base = appUrl();
  const info = KIND_INFO[stamp.kind];
  return signDoc(
    {
      "@context": ["https://www.w3.org/ns/credentials/v2", "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json"],
      id: `${base}/@${login}/${repo}/${stamp.kind}`,
      type: ["VerifiableCredential", "OpenBadgeCredential"],
      issuer: { id: base, type: ["Profile"], name: BRAND },
      validFrom: stamp.earned.mergedAt,
      name: `${info.stamp} stamp, level ${stamp.level}: ${repo}`,
      credentialSubject: {
        id: `https://github.com/${login}`,
        type: ["AchievementSubject"],
        achievement: {
          id: `${base}/@${login}/${repo}/${stamp.kind}`,
          type: ["Achievement"],
          name: `${repo}: ${info.stamp}, level ${stamp.level}`,
          description: `${stamp.count} merged pull requests of this kind in ${repo}.`,
          criteria: { narrative: "Public pull requests authored by the subject and merged into a project the subject does not own." },
        },
      },
      evidence: stamp.pulls.map((p) => ({ id: p.url, type: ["Evidence"], name: p.title, pullRequest: p.number, mergedAt: p.mergedAt, mergedBy: p.mergedBy, mergeCommit: p.mergeCommit, githubSignedMergeCommit: p.githubSigned })),
    },
    stamp.pulls[0].mergedAt,
  );
}

export const signCredential = (p: MergedPull, author: string): Credential => signDoc(unsignedCredential(p, author), p.mergedAt);

function signDoc(doc: Record<string, unknown>, created: string): Credential {
  const { priv, kid } = getKeys();
  const sig = sign(null, Buffer.from(canonicalize(doc)), priv);
  return {
    ...doc,
    proof: {
      type: PROOF_TYPE,
      verificationMethod: `${appUrl()}/.well-known/open-pass-keys.json#${kid}`,
      created,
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
