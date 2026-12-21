import "server-only";

// Who is looking at a passport or a Travel Back right now. Each open tab sends
// a heartbeat; anyone not heard from in WINDOW seconds has left.
//
// With Upstash Redis set up (Vercel Marketplace adds KV_REST_API_URL and
// KV_REST_API_TOKEN) every server copy shares one count. Without it, each
// server copy counts only its own visitors, which is right for local work.

const WINDOW = 75;
const KEY = "presence:v1";
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

const local = new Map<string, number>();

async function redis(commands: (string | number)[][]): Promise<{ result: unknown }[]> {
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(2500),
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  return res.json();
}

function countLocal(id?: string) {
  const now = Date.now();
  if (id) local.set(id, now);
  for (const [k, t] of local) if (now - t > WINDOW * 1000) local.delete(k);
  if (local.size > 20_000) local.delete(local.keys().next().value!);
  return local.size;
}

/** Records a heartbeat when `id` is given, and returns how many tabs are open. */
export async function presence(id?: string): Promise<number> {
  if (!url || !token) return countLocal(id);
  const now = Math.floor(Date.now() / 1000);
  const cmds: (string | number)[][] = [["ZREMRANGEBYSCORE", KEY, "-inf", now - WINDOW]];
  if (id) cmds.push(["ZADD", KEY, now, id], ["EXPIRE", KEY, WINDOW * 4]);
  cmds.push(["ZCARD", KEY]);
  try {
    const out = await redis(cmds);
    return Number(out[out.length - 1].result) || 0;
  } catch {
    return countLocal(id);
  }
}
