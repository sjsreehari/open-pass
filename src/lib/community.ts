import "server-only";
import { loadPassport } from "./documents";
import { FEATURED, isFeatured } from "./featured";
import { memo, shared } from "./memo";
import type { Passport } from "./passport";
import { hasRedis, redis, scoped } from "./redis";

// The big number on the home page: every merged pull request in the passports
// visitors opened, each person counted once. It is a real sum, never a made-up
// one, and leaves out the well-known people we put on the page ourselves.

const TOTALS = scoped("passports:v1"); // username -> merges when last read
const SUM = scoped("passports:sum:v1");
const LATEST = scoped("passports:latest:v1"); // username, by when it was last opened
const SHOWN = 14;

const local = { totals: new Map<string, number>(), latest: new Map<string, number>() };

type Opened = { login: string; total: number; latest: boolean };

async function write(list: Opened[]) {
  if (!hasRedis) {
    for (const o of list) {
      local.totals.set(o.login, o.total);
      if (o.latest) local.latest.set(o.login, Date.now());
    }
    return;
  }
  const [known] = await redis([["HMGET", TOTALS, ...list.map((o) => o.login)]]);
  const before = known.result as (string | null)[];
  await redis([
    ["HSET", TOTALS, ...list.flatMap((o) => [o.login, o.total])],
    ["INCRBY", SUM, list.reduce((n, o, i) => n + o.total - Number(before[i] ?? 0), 0)],
    ...list.filter((o) => o.latest).map((o) => ["ZADD", LATEST, Date.now(), o.login]),
    ["ZREMRANGEBYRANK", LATEST, 0, -(SHOWN * 4)],
  ]);
}

/** Adds an opened passport to the count. Never fails the page. */
export async function opened(p: Passport): Promise<void> {
  const login = p.profile.login;
  if (!p.total) return;
  // at most once every ten minutes per person
  await memo(`opened:${login}`, 600_000, () => write([{ login, total: p.total, latest: true }])).catch(() => {});
}

export type Community = { merges: number; people: string[]; projects: string[] };

/** What the home page shows, refreshed every five minutes. */
export const community = () =>
  shared("community:v2", 300, async (): Promise<Community> => {
    const featured = (await Promise.all(FEATURED.map((f) => loadPassport(f).catch(() => null)))).filter((p) => p !== null);
    if (featured.length) await write(featured.map((p) => ({ login: p.profile.login, total: p.total, latest: false }))).catch(() => {});

    let merges = 0, latest: string[] = [];
    if (hasRedis) {
      const [sum, names, ours] = await redis([["GET", SUM], ["ZRANGE", LATEST, 0, SHOWN - 1, "REV"], ["HMGET", TOTALS, ...FEATURED]]);
      merges = (Number(sum.result) || 0) - (ours.result as (string | null)[]).reduce((n, v) => n + Number(v ?? 0), 0);
      latest = names.result as string[];
    } else {
      merges = [...local.totals].reduce((n, [login, total]) => (isFeatured(login) ? n : n + total), 0);
      latest = [...local.latest].sort((a, b) => b[1] - a[1]).slice(0, SHOWN).map(([l]) => l);
    }
    const people = [...new Set([...latest, ...featured.map((p) => p.profile.login)])].slice(0, SHOWN);
    // one project per owner, most starred first
    const owners = new Map<string, string>();
    for (const v of featured.flatMap((p) => p.visas).sort((a, b) => b.stars - a.stars)) if (!owners.has(v.owner)) owners.set(v.owner, v.repo);
    return { merges, people, projects: [...owners.values()].slice(0, SHOWN) };
  });
