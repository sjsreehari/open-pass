/**
 * Hallmark — In-Memory LRU Cache with TTL
 * ─────────────────────────────────────────────────────────────────────────────
 * Lightweight, zero-dependency LRU cache with time-to-live support.
 * Used for GitHub API responses, verification logs, and rate limiting fallback.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class MemoryCache<T = unknown> {
  private capacity: number;
  private cache = new Map<string, CacheEntry<T>>();

  constructor(capacity = 500) {
    this.capacity = capacity;
  }

  get(key: string): T | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return undefined;
    }

    // Refresh position for LRU
    this.cache.delete(key);
    this.cache.set(key, entry);
    return entry.value;
  }

  set(key: string, value: T, ttlSeconds: number): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Evict oldest item
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }
}

// Global singletons for app-wide caching
export const githubApiCache = new MemoryCache<unknown>(1000);
export const verifyCache = new MemoryCache<unknown>(2000);
export const githubRecheckCache = new MemoryCache<unknown>(2000);
export const rateLimitCache = new MemoryCache<{ count: number; resetAt: number }>(5000);
