import "server-only";

/**
 * One copy per server. Next bundles pages and route handlers separately, so a
 * plain module variable exists twice: two caches, and limits that count double.
 */
export function once<T>(name: string, make: () => T): T {
  const all = ((globalThis as { __upstream?: Record<string, unknown> }).__upstream ??= {});
  return (all[name] ??= make()) as T;
}
