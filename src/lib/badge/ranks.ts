import type { T } from "../lang";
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
export const FOR: Record<Kind, [one: string, more: string]> = {
  feature: ["{n} feature shipped", "{n} features shipped"],
  fix: ["{n} bug fixed", "{n} bugs fixed"],
  performance: ["{n} speed-up", "{n} speed-ups"],
  security: ["{n} security fix", "{n} security fixes"],
  docs: ["{n} docs update", "{n} docs updates"],
  tests: ["{n} test merge", "{n} test merges"],
  refactor: ["{n} clean-up", "{n} clean-ups"],
  build: ["{n} build merge", "{n} build merges"],
};
export const forWhat = (t: T, kind: Kind, n: number) => t.n(n, ...FOR[kind], { n });
