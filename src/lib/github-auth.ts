import "server-only";
import { createSign } from "node:crypto";

// Who we are when we ask GitHub for public data.
//
// In production this is a GitHub App: its own identity and rate limit, with
// read-only access to public data, nothing to do with anyone's personal
// account. Set GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY (the .pem contents, real
// newlines or \n) and GITHUB_APP_INSTALLATION_ID.
//
// For local development a personal token in GITHUB_TOKEN still works. Use a
// fine-grained one with public read-only access, never the one from `gh auth`.

let installation: { token: string; until: number } | null = null;
let pending: Promise<string> | null = null;

const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64url");

function appJwt(appId: string, pem: string): string {
  const now = Math.floor(Date.now() / 1000);
  // GitHub allows ten minutes; back-date a minute for clock drift
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64url(JSON.stringify({ iat: now - 60, exp: now + 9 * 60, iss: appId }));
  const sig = createSign("RSA-SHA256").update(`${head}.${body}`).sign(pem);
  return `${head}.${body}.${b64url(sig)}`;
}

async function installationToken(appId: string, pem: string, id: string): Promise<string> {
  const res = await fetch(`https://api.github.com/app/installations/${id}/access_tokens`, {
    method: "POST",
    headers: { Authorization: `Bearer ${appJwt(appId, pem)}`, Accept: "application/vnd.github+json", "User-Agent": "upstream-passport" },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`GitHub App token request failed with ${res.status}`);
  const json = (await res.json()) as { token: string; expires_at: string };
  // tokens live an hour; renew five minutes early
  installation = { token: json.token, until: new Date(json.expires_at).getTime() - 5 * 60_000 };
  return json.token;
}

/** A token for api.github.com, or null when the server has none configured. */
export async function githubToken(): Promise<string | null> {
  const appId = process.env.GITHUB_APP_ID, id = process.env.GITHUB_APP_INSTALLATION_ID;
  const pem = process.env.GITHUB_APP_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (appId && id && pem) {
    if (installation && Date.now() < installation.until) return installation.token;
    pending ??= installationToken(appId, pem, id).finally(() => { pending = null; });
    return pending;
  }
  // A personal token can often write to its owner's repositories, so the live
  // site never uses one, even if it is set there by mistake.
  if (process.env.VERCEL_ENV === "production") return null;
  return process.env.GITHUB_TOKEN ?? null;
}
