import type { MergedPull, Profile } from "./github";

// Status grows like a traveller's: entry stamp, visa, residency, citizenship.
export type Tier = "entry" | "visa" | "resident" | "citizen";

export const TIERS: Record<Tier, { label: string; min: number; blurb: string }> = {
  entry: { label: "Entry stamp", min: 1, blurb: "Your first merge" },
  visa: { label: "Visa", min: 3, blurb: "3 merges" },
  resident: { label: "Resident", min: 10, blurb: "10 merges" },
  citizen: { label: "Citizen", min: 25, blurb: "25 merges" },
};

export function tierFor(count: number): Tier {
  if (count >= 25) return "citizen";
  if (count >= 10) return "resident";
  if (count >= 3) return "visa";
  return "entry";
}

export type Stamp = {
  repo: string;
  owner: string;
  ownerAvatar: string;
  stars: number;
  language: string | null;
  languageColor: string | null;
  tier: Tier;
  pulls: MergedPull[]; // newest first
  first: MergedPull; // the PR that earned the stamp
  firstMergedAt: string;
  additions: number;
  deletions: number;
  /** Repo has 1k+ stars: shown as a landmark */
  landmark: boolean;
};

/**
 * Anti-gaming: a merge only counts if it changed at least 3 lines and isn't a
 * pure typo/whitespace fix. The search already excludes repos the person owns.
 */
export function countsTowardPassport(p: MergedPull): boolean {
  if (p.additions + p.deletions < 3) return false;
  const t = p.title.toLowerCase();
  if (/^(fix(ed)?\s+)?(a\s+)?typo(s)?\b/.test(t) && p.additions + p.deletions < 20) return false;
  if (/\bwhitespace\b/.test(t) && p.additions + p.deletions < 20) return false;
  return true;
}

export function buildStamps(pulls: MergedPull[]): Stamp[] {
  const byRepo = new Map<string, MergedPull[]>();
  for (const p of pulls.filter(countsTowardPassport)) {
    const list = byRepo.get(p.repo) ?? [];
    list.push(p);
    byRepo.set(p.repo, list);
  }
  const stamps: Stamp[] = [];
  for (const [repo, list] of byRepo) {
    list.sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));
    const first = list[list.length - 1];
    const p0 = list[0];
    stamps.push({
      repo,
      owner: p0.owner,
      ownerAvatar: p0.ownerAvatar,
      stars: p0.stars,
      language: p0.language,
      languageColor: p0.languageColor,
      tier: tierFor(list.length),
      pulls: list,
      first,
      firstMergedAt: first.mergedAt,
      additions: list.reduce((s, p) => s + p.additions, 0),
      deletions: list.reduce((s, p) => s + p.deletions, 0),
      landmark: p0.stars >= 1000,
    });
  }
  // Most significant first: tier, then repo stars
  const rank: Record<Tier, number> = { citizen: 3, resident: 2, visa: 1, entry: 0 };
  return stamps.sort((a, b) => rank[b.tier] - rank[a.tier] || b.stars - a.stars);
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
  landmark: Stamp | null;
  firstOfYear: MergedPull | null;
  newStamps: Stamp[];
  archetype: Archetype;
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthName = (i: number) => MONTHS[i];

export function buildWrapped(allPulls: MergedPull[], year: number): Wrapped {
  const pulls = allPulls.filter(countsTowardPassport).filter((p) => new Date(p.mergedAt).getUTCFullYear() === year);
  const stamps = buildStamps(pulls);
  const allStamps = buildStamps(allPulls);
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
  stamps: Stamp[];
  merges: number;
  orgs: number;
  since: string | null;
};

export function buildPassport(profile: Profile, pulls: MergedPull[]): Passport {
  const stamps = buildStamps(pulls);
  const counted = pulls.filter(countsTowardPassport);
  const since = counted.length ? counted.reduce((m, p) => (p.mergedAt < m ? p.mergedAt : m), counted[0].mergedAt) : null;
  return {
    profile,
    stamps,
    merges: counted.length,
    orgs: new Set(stamps.map((s) => s.owner.toLowerCase())).size,
    since,
  };
}

export const compact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : `${n}`;
