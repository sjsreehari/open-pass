import type { AchievementStats, MergedPull } from "../github";
import { buildVisas, countsTowardPassport } from "../passport";

// Seven achievement badges. Each one shows a real number, and its metal
// climbs copper, silver, gold, platinum, aurora as the number grows.

export const METALS = ["copper", "silver", "gold", "platinum", "aurora"] as const;
export type Level = (typeof METALS)[number];
export type TotalKind = "merged" | "projects" | "top" | "issues" | "reviews" | "landmark" | "years";
/** The seven totals, and the wings only people who worked on Open Pass itself can have. */
export type BadgeKind = TotalKind | "crew";

/** What each metal takes, copper first. For the top badge it is a rank, so lower is better. */
export const STEPS: Record<TotalKind, number[]> = {
  merged: [1, 10, 25, 100, 250],
  projects: [1, 3, 5, 10, 25],
  top: [50, 25, 10, 3, 1],
  issues: [1, 5, 15, 50, 150],
  reviews: [1, 10, 50, 150, 500],
  landmark: [1000, 5000, 10000, 50000, 100000],
  years: [1, 2, 4, 7, 10],
};

export type Badge = {
  kind: BadgeKind;
  title: string;
  /** what the ribbon says */
  short: string;
  /** the line under the ribbon */
  line: string;
  /** big text on the banner */
  value: string;
  /** small line under it */
  label: string;
  /** one sentence for share text and alt text */
  sentence: string;
  how: string;
  earned: boolean;
  level: Level;
  /** what the next metal needs, if there is one */
  next: { level: Level; need: string; progress: number } | null;
  /** only on crew wings. `number` is null for the founding crew */
  crew?: { login: string; rank: string; step: number; number: number | null };
};

const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k` : String(n));
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Highest level whose threshold is met. Thresholds are ascending; for rank, pass lowerIsBetter. */
function levelFor(value: number, thresholds: number[], lowerIsBetter = false) {
  let idx = -1;
  thresholds.forEach((t, i) => {
    if (lowerIsBetter ? value > 0 && value <= t : value >= t) idx = i;
  });
  return idx;
}

function make(
  kind: TotalKind,
  title: string,
  how: string,
  value: number,
  thresholds: number[],
  text: (v: number) => { value: string; label: string; sentence: string },
  needText: (t: number) => string,
  lowerIsBetter = false,
): Badge {
  const idx = levelFor(value, thresholds, lowerIsBetter);
  const earned = idx >= 0;
  const nextIdx = idx + 1 < thresholds.length ? idx + 1 : -1;
  const t = text(value);
  let progress = 1;
  if (nextIdx >= 0) {
    const target = thresholds[nextIdx];
    progress = lowerIsBetter ? (value > 0 ? Math.min(1, target / value) : 0) : Math.min(1, value / target);
  }
  return {
    kind,
    title,
    short: SHORT[kind],
    line: kind === "landmark" ? `in ${t.label}` : t.label,
    how,
    earned,
    level: METALS[Math.max(0, idx)],
    ...t,
    next: nextIdx >= 0 ? { level: METALS[nextIdx], need: needText(thresholds[nextIdx]), progress } : null,
  };
}

const SHORT: Record<TotalKind, string> = { merged: "Merged", projects: "Projects", top: "Top rank", issues: "Resolved", reviews: "Reviewer", landmark: "Landmark", years: "Years" };

export function achievements(pulls: MergedPull[], stats: AchievementStats, whole?: { total: number; since: string | null; partial?: boolean }, now = new Date()): Badge[] {
  const counted = pulls.filter(countsTowardPassport);
  const stamps = buildVisas(pulls);
  // for prolific people the list is only the newest part, so their totals come from GitHub's own count
  const merged = whole?.total ?? counted.length;
  const projects = stamps.length;
  const partial = whole?.partial === true;
  const recent = pulls.length ? `newest ${pulls.length} merged pull requests` : "recent merged pull requests available";
  const recentRibbon = pulls.length ? `Latest ${pulls.length}` : "Recent only";
  const biggest = stamps.reduce<{ stars: number; repo: string } | null>((m, s) => (!m || s.stars > m.stars ? { stars: s.stars, repo: s.repo } : m), null);
  const first = whole?.since ?? counted.reduce<string | null>((m, p) => (!m || p.mergedAt < m ? p.mergedAt : m), null);
  const years = first ? Math.floor((now.getTime() - new Date(first).getTime()) / (365.25 * 864e5)) : 0;
  const repoName = (r: string) => r.split("/")[1];

  return [
    make(
      "merged", "Merged", "Get pull requests merged into projects you don't own.", merged, STEPS.merged,
      (n) => ({ value: k(n), label: plural(n, "PR merged", "PRs merged"), sentence: `${n} ${plural(n, "pull request", "pull requests")} merged into open source` }),
      (t) => `${t} ${plural(t, "merged PR", "merged PRs")}`,
    ),
    (() => {
      const badge = make(
        "projects", partial ? `Projects (${recentRibbon.toLowerCase()})` : "Projects",
        partial ? `This count covers the ${recent} only. Older merges may include additional projects.` : "Get merged into different open source projects.",
        projects, STEPS.projects,
        (n) => ({
          value: k(n),
          label: plural(n, "project", "projects"),
          sentence: `contributed to ${n} open source ${plural(n, "project", "projects")}${partial ? ` among the ${recent}` : ""}`,
        }),
        (t) => `${t} ${plural(t, "project", "projects")}`,
      );
      if (partial) badge.short = recentRibbon;
      return badge;
    })(),
    make(
      "top", "Top contributor", "Rank among a project's top contributors (projects with 50+ stars).", stats.topRank?.rank ?? 0, STEPS.top,
      (n) => ({
        value: n ? `#${n}` : "#-",
        label: stats.topRank ? `in ${repoName(stats.topRank.repo)}` : "contributor",
        sentence: stats.topRank ? `#${n} contributor to ${stats.topRank.repo}` : "top contributor",
      }),
      (t) => (t === 1 ? "#1 contributor" : `top ${t} contributor`),
      true,
    ),
    make(
      "issues", "Issues resolved", "Report issues in others' projects that get fixed and closed.", stats.issuesResolved, STEPS.issues,
      (n) => ({ value: k(n), label: plural(n, "issue resolved", "issues resolved"), sentence: `${n} ${plural(n, "issue", "issues")} I reported got resolved` }),
      (t) => `${t} ${plural(t, "resolved issue", "resolved issues")}`,
    ),
    make(
      "reviews", "Reviewer", "Review other people's pull requests in open source.", stats.reviews, STEPS.reviews,
      (n) => ({ value: k(n), label: plural(n, "PR reviewed", "PRs reviewed"), sentence: `reviewed ${n} open source ${plural(n, "pull request", "pull requests")}` }),
      (t) => `${t} ${plural(t, "review", "reviews")}`,
    ),
    (() => {
      const badge = make(
        "landmark", partial ? `Landmark (${recentRibbon.toLowerCase()})` : "Landmark",
        partial
          ? `This badge compares only projects in the ${recent}. An older merge may reveal a larger project.`
          : "Get merged into a well-known project. The bigger it is, the better the metal.",
        biggest?.stars ?? 0, STEPS.landmark,
        (n) => ({
          value: `${k(n)} stars`,
          label: biggest ? repoName(biggest.repo) : "project",
          sentence: biggest
            ? `my code is in ${biggest.repo} (${k(n)} stars)${partial ? ` among the ${recent}` : ""}`
            : "landmark project",
        }),
        (t) => `a ${k(t)}-star project`,
      );
      if (partial) badge.short = recentRibbon;
      return badge;
    })(),
    make(
      "years", "Years in open source", "Keep contributing over the years, counted from your first merge.", years, STEPS.years,
      (n) => ({
        value: `${n} ${plural(n, "year", "years")}`,
        label: first ? `since ${new Date(first).getUTCFullYear()}` : "in open source",
        sentence: `${n} ${plural(n, "year", "years")} in open source`,
      }),
      (t) => `${t} ${plural(t, "year", "years")}`,
    ),
  ];
}
