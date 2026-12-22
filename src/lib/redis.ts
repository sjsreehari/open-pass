import "server-only";

// Upstash Redis over HTTP. Vercel Marketplace adds KV_REST_API_URL and KV_REST_API_TOKEN.
const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

/** False without a database: callers then count in this server's memory. */
export const hasRedis = !!url && !!token;

/** Local work and previews never touch the live site's numbers. */
export const scoped = (key: string) => (process.env.VERCEL_ENV === "production" ? key : `dev:${key}`);

export async function redis(commands: (string | number)[][]): Promise<{ result: unknown }[]> {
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
