import "server-only";
import { mix, type Design, type Shape } from "../design/schema";
import { getDesign } from "../design/store";
import { loadPassport } from "../documents";
import { getAchievementStats, getMergedPulls } from "../github";
import type { Passport } from "../passport";
import { GLYPHS } from "../stamp/kind-glyphs";
import type { Kind } from "../work";
import { achievements, METALS, type Badge, type BadgeKind } from "./achievements";
import { FOR, nextRank, rankFor, RANKS, type Rank } from "./ranks";
import type { Field, Glyph, SealInput } from "./seal";

// Two shelves, one look. Project badges say what someone did for one project;
// career badges add everything up.

const FIELD: Record<Kind, Field> = { feature: "burst", fix: "mesh", performance: "speed", security: "scales", docs: "lines", tests: "grid", refactor: "weave", build: "blocks" };

export function projectSeal(repo: string, kind: Kind, count: number, design: Design): SealInput {
  const [over, name] = repo.split("/");
  const { shape, name: ribbon } = design.stamps[kind];
  // a project's own drawing goes in the middle; without one, the mark for the kind of work does
  return { shape, emblem: !design.crestPath, inks: design.inks, crest: design.crest, crestPath: design.crestPath, over, name, ribbon, glyph: GLYPHS[kind], line: FOR[kind](count), rank: rankFor(count), field: FIELD[kind] };
}

const CAREER: Record<BadgeKind, { shape: Shape; ink: string; field: Field; glyph: Glyph }> = {
  merged: { shape: "circle", ink: "#6f35d6", field: "burst", glyph: { d: "M6 8.500v7M6 3a2.700 2.700 0 100 5.400A2.700 2.700 0 006 3zM6 15.500a2.700 2.700 0 100 5.400 2.700 2.700 0 000-5.400zM18 12a2.700 2.700 0 100 5.400 2.700 2.700 0 000-5.400zM6 9c.5 3.700 4 5.700 9.200 5.700" } },
  projects: { shape: "hexagon", ink: "#0b5fd0", field: "mesh", glyph: { d: "M12 2.500a9.500 9.500 0 100 19 9.500 9.500 0 000-19zM2.500 12h19M12 2.500c-6 6-6 13 0 19 6-6 6-13 0-19" } },
  top: { shape: "shield", ink: "#b81d36", field: "scales", glyph: { d: "M3 19.500h18v2.500H3zM2.500 6.500l5 4.500L12 3l4.500 8 5-4.500L19.500 17h-15z", fill: true } },
  issues: { shape: "scallop", ink: "#0f7f48", field: "grid", glyph: { d: "M12 2.500a9.500 9.500 0 100 19 9.500 9.500 0 000-19zM7.800 12.400l3 3L16.300 9.500" } },
  reviews: { shape: "page", ink: "#007a8a", field: "lines", glyph: { d: "M1.500 12S5.500 5 12 5s10.500 7 10.500 7-4 7-10.500 7S1.500 12 1.500 12zM12 8.800a3.200 3.200 0 100 6.400 3.200 3.200 0 000-6.400z" } },
  landmark: { shape: "arch", ink: "#c24a08", field: "blocks", glyph: { d: "M3.500 21.500h17M5.500 21.500V11M10 21.500V11M14 21.500V11M18.500 21.500V11M3 10.500L12 3l9 7.500z" } },
  years: { shape: "diamond", ink: "#2b3140", field: "weave", glyph: { d: "M6 2.500h12M6 21.500h12M7.500 2.500c0 5.500 9 7 9 13v6M16.500 2.500c0 5.500-9 7-9 13v6" } },
};

/** Its own colour, its own mark in the middle, and the number as large as it goes. */
const career = (kind: BadgeKind) => {
  const { ink, ...c } = CAREER[kind];
  return { ...c, inks: [ink, mix(ink, "#05061a", 0.42)] as [string, string], emblem: true, big: true };
};

// Under the ribbon, where repeating the badge's label would say the same word twice.
const LINES: Partial<Record<BadgeKind, (one: boolean) => string>> = {
  merged: (one) => (one ? "pull request" : "pull requests"),
  projects: () => "in open source",
  issues: (one) => (one ? "issue" : "issues"),
  reviews: (one) => (one ? "pull request" : "pull requests"),
};

export function careerSeal(login: string, b: Badge): SealInput {
  const rank = (b.earned ? METALS.indexOf(b.level) + 2 : 1) as Rank;
  return { ...career(b.kind), crest: login, over: `@${login}`, name: b.value.replace(/ (stars|years?)$/, ""), ribbon: b.short, line: LINES[b.kind]?.(b.value === "1") ?? (b.kind === "landmark" ? `stars on ${b.label}` : b.kind === "years" ? b.line : b.label), rank };
}

/** The merged badge as it looks at any count, for showing how the metals climb. */
export function mergedSeal(count: number): SealInput {
  const rank = ([250, 100, 25, 10].findIndex((n) => count >= n) + 1 || 5) as 1 | 2 | 3 | 4 | 5;
  return { ...career("merged"), crest: "you", over: "@you", name: String(count), ribbon: "Merged", line: count === 1 ? "pull request" : "pull requests", rank: (7 - rank) as Rank };
}

export type ProjectBadge = { repo: string; kind: Kind; count: number; rank: Rank; seal: SealInput; title: string; next: ReturnType<typeof nextRank> };

/** Project badges, the grandest first. Pass `most` when only the best are needed: each project's design is a download. */
export async function projectBadges(p: Passport, most = Infinity): Promise<ProjectBadge[]> {
  const best = p.visas.flatMap((v) => v.work.map((w) => ({ v, w }))).sort((a, b) => rankFor(b.w.count) - rankFor(a.w.count) || b.w.count - a.w.count).slice(0, most);
  return Promise.all(best.map(async ({ v, w }) => toBadge(v.repo, w.kind, w.count, await getDesign(v.repo, v.ownerAvatar))));
}

const toBadge = (repo: string, kind: Kind, count: number, design: Design): ProjectBadge => ({
  repo, kind, count, rank: rankFor(count), seal: projectSeal(repo, kind, count, design), title: `${RANKS[rankFor(count)].name} badge from ${repo}: ${FOR[kind](count)}`, next: nextRank(count),
});

export async function findProjectBadge(login: string, owner: string, repo: string, kind: string): Promise<{ login: string; badge: ProjectBadge } | null> {
  const p = await loadPassport(login);
  const v = p.visas.find((x) => x.repo.toLowerCase() === `${owner}/${repo}`.toLowerCase());
  const w = v?.work.find((x) => x.kind === kind);
  return v && w ? { login: p.profile.login, badge: toBadge(v.repo, w.kind, w.count, await getDesign(v.repo, v.ownerAvatar)) } : null;
}

/** The seven totals, earned ones first. */
export async function careerBadges(login: string): Promise<Badge[]> {
  const [p, pulls] = await Promise.all([loadPassport(login), getMergedPulls(login)]);
  const stats = await getAchievementStats(login, p.visas.map((v) => ({ repo: v.repo, stars: v.stars, merges: v.pulls.length })));
  const all = achievements(pulls, stats, p);
  return [...all.filter((b) => b.earned), ...all.filter((b) => !b.earned)];
}
