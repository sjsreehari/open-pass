import "server-only";
import { headers } from "next/headers";
import { isFeatured } from "./featured";
import { GitHubError } from "./github-error";

// A guard against one visitor using up our GitHub allowance by looking up
// hundreds of different people. Looking at the same people again is free, and
// GitHub's image proxy and link-preview bots are never limited: their requests
// are cached by the CDN anyway.
//
// This counts per server, so it is a speed bump rather than a wall. Vercel's
// firewall can add a hard limit in front of it without any code.

const WINDOW = 10 * 60_000;
const DISTINCT = 40;
const seen = new Map<string, { since: number; logins: Set<string> }>();
const TRUSTED = /github-camo|camo-|linkedinbot|twitterbot|slackbot|discordbot|facebookexternalhit|whatsapp|telegrambot|googlebot|bingbot/i;

export async function admit(login: string): Promise<void> {
  if (isFeatured(login)) return;
  let h: Headers;
  try {
    h = await headers();
  } catch {
    return; // not inside a request: build, scripts, tests
  }
  if (TRUSTED.test(h.get("user-agent") ?? "")) return;
  const ip = (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "").trim();
  if (!ip) return;

  const now = Date.now();
  let v = seen.get(ip);
  if (!v || now - v.since > WINDOW) {
    v = { since: now, logins: new Set() };
    seen.delete(ip);
    seen.set(ip, v);
  }
  v.logins.add(login.toLowerCase());
  if (seen.size > 5000) seen.delete(seen.keys().next().value!);
  if (v.logins.size > DISTINCT) {
    throw new GitHubError("You've looked up a lot of people in a few minutes. Try again in ten minutes.", "rate_limited");
  }
}
