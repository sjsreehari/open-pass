import "server-only";
import { Busy, gate } from "./gate";
import { GitHubError } from "./github-error";
import { once } from "./once";

// Every request to api.github.com goes through here, so the site can never
// hammer GitHub, whatever its visitors do. GitHub blocks accounts and apps that
// keep calling after being told to stop.

type Pool = "graphql" | "core"; // GitHub counts these separately

const TIMEOUT = 12_000;
/** Stop while this much of the hourly allowance is left. */
const RESERVE = 250;
const resumeAt = once("github-resume", (): Record<Pool, number> => ({ graphql: 0, core: 0 }));
// GitHub allows 100 requests at a time across everything
const inTurn = once("github-turns", () => ({ graphql: gate(30, 1000), core: gate(15, 1000) }));

const slowDown = () => new GitHubError("GitHub is rate limiting us. Try again in a few minutes.", "rate_limited");
const pause = (pool: Pool, until: number) => {
  // never longer than an hour, whatever a header says
  resumeAt[pool] = Math.max(resumeAt[pool], Math.min(until, Date.now() + 3_600_000));
};

function heed(pool: Pool, res: Response) {
  const now = Date.now();
  const num = (h: string) => (res.headers.has(h) ? Number(res.headers.get(h)) : NaN);
  const left = num("x-ratelimit-remaining"), limit = num("x-ratelimit-limit"), reset = num("x-ratelimit-reset") * 1000;
  if (left <= Math.min(RESERVE, limit * 0.05) && reset > now) pause(pool, reset);

  const wait = num("retry-after");
  if (wait > 0) pause(pool, now + wait * 1000);
  // a 403 on a REST call can also mean "this repository's list is too big", which isn't about us
  else if (res.status === 401 || res.status === 429 || (res.status === 403 && pool === "graphql")) pause(pool, now + 60_000);
}

export async function askGitHub(pool: Pool, url: string, init: RequestInit): Promise<Response> {
  if (Date.now() < resumeAt[pool]) throw slowDown();
  try {
    return await inTurn[pool](async () => {
      // things may have changed while we stood in line
      if (Date.now() < resumeAt[pool]) throw slowDown();
      const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT) });
      heed(pool, res);
      return res;
    });
  } catch (e) {
    if (e instanceof GitHubError) throw e;
    if (e instanceof Busy) throw new GitHubError("A lot of people are here right now. Try again in a minute.", "rate_limited");
    throw new GitHubError("GitHub didn't answer in time.", "upstream");
  }
}
