import type { MergedPull, Profile } from "./github";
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
export function rejection(p: MergedPull): string | null {
  if (same(p.owner, p.author)) return `@${p.author} owns ${p.repo}, and nobody can stamp their own passport.`;
  if (same(p.mergedBy, p.author) && p.stars < 50) return `@${p.author} merged this themselves, in a project with fewer than 50 stars.`;
  const changed = p.additions + p.deletions;
  if (changed < 3) return "It changed fewer than 3 lines.";
  const t = p.title.toLowerCase();
  if (changed < 20 && (/^(fix(ed)?\s+)?(a\s+)?typo(s)?\b/.test(t) || /\bwhitespace\b/.test(t))) return "It only fixed a typo or whitespace.";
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

export type Archetype = { name: string; line: string };

const ARCHETYPES: { name: string; line: string; re: RegExp }[] = [
  { name: "The Bug Hunter", line: "You find what's broken and you fix it.", re: /\b(fix|bug|crash|panic|race|leak|regression|error)\b/ },
  { name: "The Speed Demon", line: "You make other people's code faster.", re: /\b(perf|speed|fast|optimi[sz]|cache|memoi[sz])/ },
  { name: "The Docs Hero", line: "You make projects understandable.", re: /\b(docs?|readme|guide|tutorial|example|documentation)\b/ },
  { name: "The Test Pilot", line: "You make sure it stays working.", re: /\b(test|tests|spec|coverage|ci)\b/ },
  { name: "The Builder", line: "You ship features people use.", re: /\b(add|feat|feature|support|implement|introduce|new)\b/ },
];

export function archetypeFor(pulls: MergedPull[]): Archetype {
  const adds = pulls.reduce((s, p) => s + p.additions, 0);
  const dels = pulls.reduce((s, p) => s + p.deletions, 0);
  if (pulls.length >= 3 && dels > adds * 1.2) {
    return { name: "The Minimalist", line: "You leave codebases smaller than you found them." };
  }
  let best = ARCHETYPES[4];
  let bestScore = 0;
  for (const a of ARCHETYPES) {
    const score = pulls.filter((p) => a.re.test(p.title.toLowerCase())).length;
    if (score > bestScore) {
      best = a;
      bestScore = score;
    }
  }
  return { name: best.name, line: best.line };
}

export type Wrapped = {
  year: number;
  merges: number;
  repos: number;
  orgs: number;
  additions: number;
  deletions: number;
  languages: { name: string; color: string; share: number }[];
  months: number[]; // 12 buckets
  busiestMonth: number;
  landmark: Visa | null;
  firstOfYear: MergedPull | null;
  newStamps: Visa[];
  archetype: Archetype;
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthName = (i: number) => MONTHS[i];

export function buildWrapped(allPulls: MergedPull[], year: number): Wrapped {
  const pulls = allPulls.filter(countsTowardPassport).filter((p) => new Date(p.mergedAt).getUTCFullYear() === year);
  const stamps = buildVisas(pulls);
  const allStamps = buildVisas(allPulls);
  const months = Array(12).fill(0) as number[];
  const langs = new Map<string, { n: number; color: string }>();
  for (const p of pulls) {
    months[new Date(p.mergedAt).getUTCMonth()]++;
    if (p.language) {
      const l = langs.get(p.language) ?? { n: 0, color: p.languageColor ?? "#888" };
      l.n++;
      langs.set(p.language, l);
    }
  }
  const total = [...langs.values()].reduce((s, l) => s + l.n, 0) || 1;
  const sortedByDate = [...pulls].sort((a, b) => a.mergedAt.localeCompare(b.mergedAt));
  return {
    year,
    merges: pulls.length,
    repos: stamps.length,
    orgs: new Set(stamps.map((s) => s.owner.toLowerCase())).size,
    additions: pulls.reduce((s, p) => s + p.additions, 0),
    deletions: pulls.reduce((s, p) => s + p.deletions, 0),
    languages: [...langs.entries()]
      .sort((a, b) => b[1].n - a[1].n)
      .slice(0, 4)
      .map(([name, l]) => ({ name, color: l.color, share: l.n / total })),
    months,
    busiestMonth: months.indexOf(Math.max(...months)),
    landmark: [...stamps].sort((a, b) => b.stars - a.stars)[0] ?? null,
    firstOfYear: sortedByDate[0] ?? null,
    newStamps: allStamps.filter((s) => new Date(s.firstMergedAt).getUTCFullYear() === year),
    archetype: archetypeFor(pulls),
  };
}

export type Passport = {
  profile: Profile;
  visas: Visa[];
  merges: number;
  orgs: number;
  since: string | null;
  /** totals per kind of work, most practised first */
  kinds: { kind: Kind; count: number }[];
};

export function buildPassport(profile: Profile, pulls: MergedPull[]): Passport {
  const visas = buildVisas(pulls);
  const counted = pulls.filter(countsTowardPassport);
  return {
    profile,
    visas,
    merges: counted.length,
    orgs: new Set(visas.map((s) => s.owner.toLowerCase())).size,
    since: counted.reduce<string | null>((m, p) => (!m || p.mergedAt < m ? p.mergedAt : m), null),
    kinds: KINDS.map((kind) => ({ kind, count: counted.filter((p) => p.kind === kind).length }))
      .filter((k) => k.count)
      .sort((x, y) => y.count - x.count),
  };
}

export const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${n}`;
