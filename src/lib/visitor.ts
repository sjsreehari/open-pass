import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { isFeatured } from "./featured";
import { GitHubError } from "./github-error";
import { once } from "./once";
import { hasRedis, redis, scoped } from "./redis";

// Keeps one visitor from using up what everyone shares: our GitHub allowance
// and the server's time.
//
// A whole campus or office can share one address, so the limits leave room for
// a hundred people behind it. User agents are never trusted: anyone can claim
// to be Googlebot.

const HOUR = 60 * 60;
/** Different people, projects and pull requests one address may look up in an hour. */
const LOOKUPS = 300;

// Addresses are only ever kept scrambled, and forgotten within the hour.
// `||`, because a name with nothing after it in .env.local is an empty string, and that would hide nothing
const salt = process.env.UPSTREAM_SIGNING_SEED || once("visitor-salt", () => randomBytes(32).toString("hex"));

/** An IPv6 visitor owns a whole /64, so that is what counts as one address. */
function network(ip: string): string {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const a = head ? head.split(":") : [], b = tail ? tail.split(":") : [];
  const full = tail === undefined ? a : [...a, ...Array<string>(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b];
  return full.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":");
}

/** Who is asking, or null outside a request (build, scripts) or without an address. */
export async function visitor(): Promise<string | null> {
  let h: Headers;
  try {
    h = await headers();
  } catch {
    return null;
  }
  // Vercel sets x-real-ip itself and overwrites anything a visitor sends
  const ip = (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "").trim();
  return ip ? createHmac("sha256", salt).update(`visitor:${network(ip)}`).digest("base64url").slice(0, 22) : null;
}

const windows = once("visitor-windows", () => new Map<string, { until: number; n: number }>());

/** True while this visitor is within `max` calls a minute on this server. */
export async function within(what: string, max: number): Promise<boolean> {
  const who = await visitor();
  if (!who) return true;
  const key = `${what}:${who}`, now = Date.now();
  let w = windows.get(key);
  if (!w || now > w.until) {
    w = { until: now + 60_000, n: 0 };
    windows.delete(key);
    windows.set(key, w);
    if (windows.size > 10_000) windows.delete(windows.keys().next().value!);
  }
  return ++w.n <= max;
}

const seen = once("visitor-seen", () => new Map<string, { until: number; what: Set<string>; blocked: boolean }>());
const tooMany = () => new GitHubError("Too many lookups from your network. Try again in an hour.", "rate_limited");

/** Call before anything that may ask GitHub about `what`. Asking about the same thing again is free. */
export async function admit(what: string): Promise<void> {
  if (isFeatured(what)) return;
  const who = await visitor();
  if (!who) return;
  const item = what.toLowerCase(), now = Date.now();
  let v = seen.get(who);
  if (!v || now > v.until) {
    v = { until: now + HOUR * 1000, what: new Set(), blocked: false };
    seen.delete(who);
    seen.set(who, v);
    if (seen.size > 5000) seen.delete(seen.keys().next().value!);
  }
  if (v.what.has(item)) return;
  if (v.blocked || v.what.size >= LOOKUPS) throw tooMany();
  v.what.add(item);

  if (!hasRedis) return;
  // the count every server shares; without an answer, this server's own count stands
  const key = scoped(`lookups:${who}`);
  const n = await redis([["SADD", key, item], ["EXPIRE", key, HOUR, "NX"], ["SCARD", key]]).then((r) => Number(r[2].result), () => 0);
  if (n > LOOKUPS) {
    v.blocked = true;
    v.what.delete(item);
    throw tooMany();
  }
}
