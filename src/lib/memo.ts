import "server-only";
import { unstable_cache } from "next/cache";

// One small in-memory cache for everything we fetch or render. Concurrent
// callers share the same promise, and failures are never remembered.
const store = new Map<string, { at: number; ttl: number; value: Promise<unknown> }>();
const MAX = 1500;

export function memo<T>(key: string, ttl: number, fn: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.value as Promise<T>;
  const value = fn();
  store.delete(key);
  store.set(key, { at: Date.now(), ttl, value });
  value.catch(() => {
    if (store.get(key)?.value === value) store.delete(key);
  });
  while (store.size > MAX) store.delete(store.keys().next().value!);
  return value;
}

/** When the cached value for `key` was fetched, for honest "checked at" copy. */
export const fetchedAt = (key: string) => store.get(key)?.at ?? null;

// The last good answer for each key, kept for when GitHub says "slow down".
const lastGood = new Map<string, unknown>();

/**
 * Like memo, but the answer is also kept in Next's shared cache, so every
 * server and every deploy region reads the same copy instead of asking GitHub
 * again. Once `seconds` pass, the old copy is still served while a fresh one is
 * fetched in the background. If GitHub fails and we have ever seen an answer,
 * that answer is used instead of an error.
 */
export function shared<T>(key: string, seconds: number, fn: () => Promise<T>): Promise<T> {
  return memo(key, Math.min(seconds * 1000, 15 * 60_000), async () => {
    try {
      const value = await persistent(key, seconds, fn);
      lastGood.set(key, value);
      if (lastGood.size > MAX) lastGood.delete(lastGood.keys().next().value!);
      return value;
    } catch (e) {
      if (lastGood.has(key) && !isMissing(e)) return lastGood.get(key) as T;
      throw e;
    }
  });
}

const isMissing = (e: unknown) => typeof e === "object" && e !== null && (e as { code?: string }).code === "not_found";

async function persistent<T>(key: string, seconds: number, fn: () => Promise<T>): Promise<T> {
  try {
    return await unstable_cache(fn, ["gh", key], { revalidate: seconds, tags: [`gh:${key.split(":")[0]}`] })();
  } catch (e) {
    // outside a request (scripts, tests) there is no shared cache to use
    if (e instanceof Error && /incrementalCache|static generation store|invariant/i.test(e.message)) return fn();
    throw e;
  }
}
