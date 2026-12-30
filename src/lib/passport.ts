import type { MergedPull, Profile } from "./github";
import { EN, type T } from "./lang";
import type { Activity } from "./travel/ring";
import { classFor, KINDS, LEVELS, levelFor, type Kind, type Level, type VisaClass } from "./work";

/** One kind of work done for one project: this is what a stamp stands for. */
export type WorkStamp = {
  kind: Kind;
  count: number;
  level: Level;
  pulls: MergedPull[]; // newest first
  /** the merge that earned the current level; its date is struck on the stamp */
  earned: MergedPull;
};

/** Everything someone has done for one project: a visa and its stamps. */
export type Visa = {
  repo: string;
  owner: string;
  ownerAvatar: string;
  stars: number;
  language: string | null;
  languageColor: string | null;
  tier: VisaClass;
  pulls: MergedPull[]; // newest first
  first: MergedPull;
  firstMergedAt: string;
  additions: number;
  deletions: number;
  /** Repo has 1k+ stars: shown as a landmark */
  landmark: boolean;
  work: WorkStamp[]; // most practised first
};

const same = (a: string | null, b: string) => a?.toLowerCase() === b.toLowerCase();

/**
 * Anti-gaming. A stamp says "someone else accepted my work", so it never
 * counts your own repos, or merges you approved yourself in a small project.
 * Returns why a merge doesn't count, or null when it does.
 */
export function rejection(p: Pick<MergedPull, "repo" | "owner" | "author" | "mergedBy" | "stars" | "additions" | "deletions" | "title">, t: T = EN): string | null {
  if (same(p.owner, p.author)) return t("@{who} owns {repo}, and nobody can stamp their own passport.", { who: p.author, repo: p.repo });
  if (same(p.mergedBy, p.author) && p.stars < 50) return t("@{who} merged this themselves, in a project with fewer than 50 stars.", { who: p.author });
  const changed = p.additions + p.deletions;
  if (changed < 3) return t("It changed fewer than 3 lines.");
  const title = p.title.toLowerCase();
  if (changed < 20 && (/^(fix(ed)?\s+)?(a\s+)?typo(s)?\b/.test(title) || /\bwhitespace\b/.test(title))) return t("It only fixed a typo or whitespace.");
  return null;
}
export const countsTowardPassport = (p: MergedPull) => rejection(p) === null;

function workOf(pulls: MergedPull[]): WorkStamp[] {
  return KINDS.map((kind) => pulls.filter((p) => p.kind === kind))
    .filter((l) => l.length)
    .map((list) => {
      const level = levelFor(list.length);
      return { kind: list[0].kind, count: list.length, level, pulls: list, earned: list[list.length - LEVELS[level].min] };
    })
    .sort((a, b) => b.count - a.count || b.earned.mergedAt.localeCompare(a.earned.mergedAt));
}

export function buildVisas(pulls: MergedPull[]): Visa[] {
  const byRepo = new Map<string, MergedPull[]>();
  for (const p of pulls.filter(countsTowardPassport)) {
    const list = byRepo.get(p.repo) ?? [];
    list.push(p);
    byRepo.set(p.repo, list);
  }
  const visas: Visa[] = [];
  for (const [repo, list] of byRepo) {
    list.sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));
    const first = list[list.length - 1];
    const p0 = list[0];
    visas.push({
      repo,
      owner: p0.owner,
      ownerAvatar: p0.ownerAvatar,
      stars: p0.stars,
      language: p0.language,
      languageColor: p0.languageColor,
      tier: classFor(list.length),
      pulls: list,
      first,
      firstMergedAt: first.mergedAt,
      additions: list.reduce((s, p) => s + p.additions, 0),
      deletions: list.reduce((s, p) => s + p.deletions, 0),
      landmark: p0.stars >= 1000,
      work: workOf(list),
    });
  }
  // Most significant first: class, then how well known the project is
  const rank: Record<VisaClass, number> = { citizen: 3, resident: 2, visa: 1, entry: 0 };
  return visas.sort((a, b) => rank[b.tier] - rank[a.tier] || b.stars - a.stars);
}

/** `mark` picks the emblem on the traveller card. */
export type Archetype = { name: string; line: string; mark: Kind | "minimalist" };

// One per kind of work, so the title always agrees with the breakdown beside it.
const ARCHETYPES: Record<Kind, Omit<Archetype, "mark">> = {
  fix: { name: "The Bug Hunter", line: "You find what's broken and you fix it." },
  performance: { name: "The Speed Demon", line: "You make other people's code faster." },
  docs: { name: "The Docs Hero", line: "You make projects understandable." },
  tests: { name: "The Test Pilot", line: "You make sure it stays working." },
  security: { name: "The Locksmith", line: "You close the doors others left open." },
  refactor: { name: "The Tidier", line: "You leave the code easier to work in." },
  build: { name: "The Engineer", line: "You keep the machinery running." },
  feature: { name: "The Builder", line: "You ship features people use." },
};

export function archetypeFor(pulls: MergedPull[]): Archetype {
  const adds = pulls.reduce((s, p) => s + p.additions, 0);
  const dels = pulls.reduce((s, p) => s + p.deletions, 0);
  if (pulls.length >= 3 && dels > adds * 1.2) {
    return { name: "The Minimalist", line: "You leave codebases smaller than you found them.", mark: "minimalist" };
  }
  const count = (k: Kind) => pulls.filter((p) => p.kind === k).length;
  const mark = KINDS.reduce((best, k) => (count(k) > count(best) ? k : best), KINDS[0]);
  return { ...ARCHETYPES[mark], mark };
}

/** The big numbers under the photo. Before the first merge they come from the year on GitHub, and nothing is shown as a zero. */
export function tally(p: Passport, year: Pick<Activity, "total" | "commits" | "active"> | null, t: T = EN): [n: number, label: string][] {
  const count = (n: number, one: string, more: string): [number, string] => [n, t.n(n, one, more)];
  const stamps = p.visas.reduce((s, v) => s + v.work.length, 0);
  const all = p.visas.length ? [count(p.total, "merge", "merges"), count(p.visas.length, "visa", "visas"), count(stamps, "stamp", "stamps")] : year ? [count(year.total, "contribution", "contributions"), count(year.commits, "commit", "commits"), count(year.active, "active day", "active days")] : [];
  return all.filter(([n]) => n > 0);
}

export type Passport = {
  profile: Profile;
  visas: Visa[];
  merges: number;
  /** what to print as the number of merges: every one GitHub has, even past what we read */
  total: number;
  orgs: number;
  since: string | null;
  /** GitHub has more merges than one lookup can read: totals are a floor */
  partial: boolean;
  /** totals per kind of work, most practised first */
  kinds: { kind: Kind; count: number }[];
};

export function buildPassport(profile: Profile, pulls: MergedPull[], summary?: { total: number; earliest: string | null }): Passport {
  const visas = buildVisas(pulls);
  const counted = pulls.filter(countsTowardPassport);
  const first = counted.reduce<string | null>((m, p) => (!m || p.mergedAt < m ? p.mergedAt : m), null);
  // for prolific people the oldest merges fall outside what search returns
  const partial = !!summary;
  return {
    profile,
    visas,
    merges: counted.length,
    total: summary ? Math.max(summary.total, counted.length) : counted.length,
    orgs: new Set(visas.map((s) => s.owner.toLowerCase())).size,
    since: partial && summary?.earliest && (!first || summary.earliest < first) ? summary.earliest : first,
    partial,
    kinds: KINDS.map((kind) => ({ kind, count: counted.filter((p) => p.kind === kind).length }))
      .filter((k) => k.count)
      .sort((x, y) => y.count - x.count),
  };
}

export const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${n}`;
