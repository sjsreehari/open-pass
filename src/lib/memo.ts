import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";
import { once } from "./once";

// One small in-memory cache for everything we fetch or render. Concurrent
// callers share the same promise. Failures are never remembered, except "there is
// no such person", which is kept for a few minutes so asking again costs nothing.
// The least recently used go first when it's full.
const store = once("memo", () => new Map<string, { at: number; ttl: number; size: number; value: Promise<unknown> }>());
const MAX = 1500;
const MAX_BYTES = 256 * 1024 * 1024;
const MISSING_TTL = 5 * 60_000;
const held = once("memo-held", () => ({ bytes: 0 }));

const weigh = (v: unknown) => (Buffer.isBuffer(v) ? v.length : typeof v === "string" ? v.length * 2 : 50_000);
function drop(key: string) {
  held.bytes -= store.get(key)?.size ?? 0;
  store.delete(key);
}

export function memo<T>(key: string, ttl: number, fn: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) {
    store.delete(key);
    store.set(key, hit);
    return hit.value as Promise<T>;
  }
  const value = fn();
  const entry = { at: Date.now(), ttl, size: 0, value };
  drop(key);
  store.set(key, entry);
  const trim = () => {
    while (store.size > MAX || held.bytes > MAX_BYTES) drop(store.keys().next().value!);
  };
  value.then(
    (v) => {
      if (store.get(key) !== entry) return;
      entry.size = weigh(v);
      held.bytes += entry.size;
      trim();
    },
    (e) => {
      if (store.get(key) !== entry) return;
      if (isMissing(e)) entry.ttl = Math.min(ttl, MISSING_TTL);
      else drop(key);
    },
  );
  trim();
  return value;
}

// The last good answer for each key, kept for when GitHub says "slow down".
const lastGood = once("last-good", () => new Map<string, unknown>());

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

/** The tag that lets one answer be thrown away early. Next leaves out a tag over 256 letters, and then it just runs its time. */
const tagOf = (key: string) => `gh:${key}`;

/** Throws one answer away, so whoever asks next gets a new one. Another server may still hold its own copy for up to 15 minutes. */
export function forget(key: string) {
  drop(key);
  revalidateTag(tagOf(key), { expire: 0 });
}

async function persistent<T>(key: string, seconds: number, fn: () => Promise<T>): Promise<T> {
  try {
    return await unstable_cache(fn, ["gh", key], { revalidate: seconds, tags: [`gh:${key.split(":")[0]}`, tagOf(key)] })();
  } catch (e) {
    // outside a request (scripts, tests) there is no shared cache to use
    if (e instanceof Error && /incrementalCache|static generation store|invariant/i.test(e.message)) return fn();
    throw e;
  }
}
