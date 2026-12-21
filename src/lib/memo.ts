import "server-only";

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
