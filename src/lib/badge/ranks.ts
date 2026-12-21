import type { Kind } from "../work";

// A badge is a stamp struck in metal. The first four ranks follow the stamp's
// levels; the last two are only for people who really stayed. Pure.

export type Rank = 1 | 2 | 3 | 4 | 5 | 6;

export const RANKS: Record<Rank, { name: string; min: number; look: string }> = {
  1: { name: "Iron", min: 1, look: "Plain iron rim" },
  2: { name: "Copper", min: 3, look: "Copper rim, engraved field" },
  3: { name: "Silver", min: 8, look: "Silver, with ribbon and laurel" },
  4: { name: "Gold", min: 20, look: "Gold, on a sunburst" },
  5: { name: "Platinum", min: 50, look: "Platinum, sunburst and laurel" },
  6: { name: "Aurora", min: 100, look: "Every colour at once" },
};
export const RANK_LIST = [1, 2, 3, 4, 5, 6] as const satisfies readonly Rank[];

export const rankFor = (count: number): Rank => ([...RANK_LIST].reverse().find((r) => count >= RANKS[r].min) ?? 1) as Rank;

export function nextRank(count: number): { rank: Rank; need: number; progress: number } | null {
  const r = rankFor(count);
  if (r === 6) return null;
  const n = (r + 1) as Rank;
  return { rank: n, need: RANKS[n].min - count, progress: count / RANKS[n].min };
}

/** What the badge is for, in the fewest words: "20 bugs fixed". */
export const FOR: Record<Kind, (n: number) => string> = {
  feature: (n) => `${n} ${n === 1 ? "feature" : "features"} shipped`,
  fix: (n) => `${n} ${n === 1 ? "bug" : "bugs"} fixed`,
  performance: (n) => `${n} ${n === 1 ? "speed-up" : "speed-ups"}`,
  security: (n) => `${n} security ${n === 1 ? "fix" : "fixes"}`,
  docs: (n) => `${n} docs ${n === 1 ? "update" : "updates"}`,
  tests: (n) => `${n} test ${n === 1 ? "merge" : "merges"}`,
  refactor: (n) => `${n} ${n === 1 ? "clean-up" : "clean-ups"}`,
  build: (n) => `${n} build ${n === 1 ? "merge" : "merges"}`,
};
