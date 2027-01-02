import "server-only";
import { hasRedis, redis, scoped } from "./redis";

// Who is looking at a passport or a Travel Back right now. Each open tab sends
// a heartbeat; anyone not heard from in WINDOW seconds has left.
//
// With Upstash Redis set up (Vercel Marketplace adds KV_REST_API_URL and
// KV_REST_API_TOKEN) every server copy shares one count. Without it, each
// server copy counts only its own visitors, which is right for local work.

const WINDOW = 150;
const KEY = scoped("presence:v1");
const FRESH = 3000;
const local = new Map<string, number>();

function countLocal(id?: string) {
  const now = Date.now();
  if (id) local.set(id, now);
  for (const [k, t] of local) if (now - t > WINDOW * 1000) local.delete(k);
  if (local.size > 20_000) local.delete(local.keys().next().value!);
  return local.size;
}

// Everyone reading the count within a few seconds shares one answer.
let last: { at: number; count: Promise<number> } | null = null;
export function presence(id?: string): Promise<number> {
  if (id) return beat(id);
  if (!last || Date.now() - last.at > FRESH) last = { at: Date.now(), count: beat() };
  return last.count;
}

/** Records a heartbeat when `id` is given, and returns how many tabs are open. */
async function beat(id?: string): Promise<number> {
  if (!hasRedis) return countLocal(id);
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
