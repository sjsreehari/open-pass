import type { MergedPull } from "./github";
import { rejection } from "./passport";

// The people behind Open Pass, found flying under every page. GitHub adds
// everyone else by itself once their first change is merged.

/** `login` is a GitHub username. Without one, a name is shown but leads nowhere. */
export type Member = { name: string; login?: string };

export const TEAM: Member[] = [
  { name: "sjsreehari", login: "sjsreehari" },
  { name: "Deva Nandan", login: "Xer0oo7" },
];

/** The team first, then whoever GitHub knows of who isn't in it. */
export const wholeCrew = (merged: string[]): Member[] => {
  const known = new Set(TEAM.map((m) => m.login?.toLowerCase()));
  return [...TEAM, ...merged.filter((l) => !known.has(l.toLowerCase())).map((login) => ({ name: login, login }))];
};

// ── Crew wings: the badge for a change merged into Open Pass itself ──

/** Who was here before there was anything to merge into. They wear founding wings, without a number. */
const FOUNDERS = new Set([...TEAM.map((m) => m.login?.toLowerCase()), "vcvk2006"]);
export const isFounder = (login: string) => FOUNDERS.has(login.toLowerCase());

/** Lowest first. The sleeve gets one more stripe with each. */
export const CREW_RANKS = [
  { name: "Ground crew", min: 1 },
  { name: "Cabin crew", min: 3 },
  { name: "First officer", min: 5 },
  { name: "Captain", min: 10 },
  { name: "Commander", min: 25 },
] as const;
export const FOUNDING = "Founding crew";
/** 0 to 4. */
export const crewRank = (merges: number) => Math.max(0, CREW_RANKS.findLastIndex((r) => merges >= r.min));

export type CrewChange = Pick<MergedPull, "repo" | "owner" | "author" | "mergedBy" | "stars" | "additions" | "deletions" | "title" | "mergedAt" | "number">;
export type CrewEntry = { login: string; merges: number; number: number };

/**
 * Everyone on the crew, in the order they joined. Numbers are for life, so
 * nothing that changes later may move them: a merge must always have been
 * someone else's decision, however many stars the project has by now.
 */
export function crewRoll(changes: CrewChange[]): CrewEntry[] {
  const roll = new Map<string, CrewEntry>();
  const inOrder = [...changes].sort((a, b) => a.mergedAt.localeCompare(b.mergedAt) || a.number - b.number);
  for (const c of inOrder) {
    if (isFounder(c.author) || rejection({ ...c, stars: 0 })) continue;
    const key = c.author.toLowerCase(), known = roll.get(key);
    if (known) known.merges++;
    // someone who deletes their account becomes "ghost" on GitHub, and still keeps their place
    else roll.set(key, { login: c.author, merges: 1, number: roll.size + 1 });
  }
  return [...roll.values()];
}

export const crewNumber = (n: number) => String(n).padStart(3, "0");
