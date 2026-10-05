/**
 * Hallmark — Contributor Badge Rules Engine
 * ─────────────────────────────────────────────────────────────────────────────
 * Implements evaluation and anti-gaming filtering for Contributor badges.
 *
 * Rules:
 *   Bronze:   1 merged PR
 *   Silver:   5 merged PRs
 *   Gold:     15 merged PRs + 5 reviews given + repo >= 10 stars
 *   Platinum: 30 merged PRs + 20 reviews given + activity across 6+ months
 *             + repo >= 50 stars + repo >= 5 contributors
 *
 * Anti-Gaming Checks:
 *   1. Must not be the user's own repo (for contributor badge)
 *   2. Must be merged (not merely closed)
 *   3. Exclude PRs with under 3 changed lines (unless opted in)
 *   4. Exclude PRs opened and merged within 10 seconds by the same user (self-merge farming)
 *   5. Star & contributor minimum thresholds for high tiers
 */

import { APP_CONFIG, BadgeLevel } from "@/config/app";
import { UserRepoMetrics, EvaluationResult, PullRequestEvidence } from "./types";

/**
 * Filters out trivial or suspected gaming PRs.
 */
export function filterLegitimatePRs(
  prs: PullRequestEvidence[],
  minChangedLines = APP_CONFIG.MIN_PR_CHANGED_LINES
): PullRequestEvidence[] {
  return prs.filter((pr) => {
    // 1. Must be merged
    if (!pr.mergedAt) return false;

    // 2. Minimum line changes check (additions + deletions >= minChangedLines)
    const totalChanges = (pr.additions || 0) + (pr.deletions || 0);
    if (totalChanges < minChangedLines) {
      return false;
    }

    // 3. Fast self-merge detection (opened and merged in < 10 seconds)
    const createdAt = new Date(pr.createdAt).getTime();
    const mergedAt = new Date(pr.mergedAt).getTime();
    if (mergedAt - createdAt < 10 * 1000) {
      return false;
    }

    return true;
  });
}

/**
 * Calculates activity duration in months between earliest and latest PR/review.
 */
export function calculateActivityMonths(dates: string[]): number {
  if (dates.length < 2) return 0;
  const timestamps = dates.map((d) => new Date(d).getTime()).filter((t) => !isNaN(t));
  if (timestamps.length < 2) return 0;

  const min = Math.min(...timestamps);
  const max = Math.max(...timestamps);
  const diffDays = (max - min) / (1000 * 60 * 60 * 24);
  return Math.round((diffDays / 30.4375) * 10) / 10; // decimal months
}

/**
 * Evaluates a user's eligibility for Contributor badges in a specific repository.
 */
export function evaluateContributorBadge(metrics: UserRepoMetrics): EvaluationResult {
  // Anti-gaming: Do not issue external contributor badges on user's own repos
  if (metrics.isRepoOwner) {
    return {
      eligible: false,
      highestLevel: null,
      levelsEarned: [],
      criteriaMet: "User is the owner of this repository; not eligible for external contributor badge.",
      evidence: { mergedPRs: 0, reviews: 0, prUrls: [] },
    };
  }

  const validPRs = filterLegitimatePRs(metrics.mergedPRs);
  const prCount = validPRs.length;
  const reviewCount = metrics.reviewsGiven?.length || 0;

  const allDates: string[] = [
    ...validPRs.map((p) => p.mergedAt),
    ...(metrics.reviewsGiven || []).map((r) => r.submittedAt),
  ];
  const activityMonths = calculateActivityMonths(allDates);
  const firstContribution = allDates.length > 0 ? [...allDates].sort()[0] : undefined;

  const levelsEarned: BadgeLevel[] = [];

  // Bronze: 1 merged PR
  if (prCount >= 1) {
    levelsEarned.push("bronze");
  }

  // Silver: 5 merged PRs
  if (prCount >= 5) {
    levelsEarned.push("silver");
  }

  // Gold: 15 merged PRs + 5 reviews + repo >= MIN_STARS_FOR_GOLD
  const meetsGoldStars = metrics.repoStars >= APP_CONFIG.MIN_STARS_FOR_GOLD;
  if (prCount >= 15 && reviewCount >= 5 && meetsGoldStars) {
    levelsEarned.push("gold");
  }

  // Platinum: 30 merged PRs + 20 reviews + 6+ months activity + repo >= MIN_STARS_FOR_PLATINUM + >= 5 contributors
  const meetsPlatinumStars = metrics.repoStars >= APP_CONFIG.MIN_STARS_FOR_PLATINUM;
  const meetsPlatinumContributors = metrics.repoContributorCount >= APP_CONFIG.MIN_CONTRIBUTORS_FOR_PLATINUM;
  if (
    prCount >= 30 &&
    reviewCount >= 20 &&
    activityMonths >= 6 &&
    meetsPlatinumStars &&
    meetsPlatinumContributors
  ) {
    levelsEarned.push("platinum");
  }

  const highestLevel = levelsEarned.length > 0 ? levelsEarned[levelsEarned.length - 1]! : null;

  let criteriaMet = "No badge earned yet.";
  if (highestLevel === "platinum") {
    criteriaMet = `Merged ${prCount} PRs and submitted ${reviewCount} code reviews across ${activityMonths} months in ${metrics.repoFullName}`;
  } else if (highestLevel === "gold") {
    criteriaMet = `Merged ${prCount} PRs and submitted ${reviewCount} code reviews in ${metrics.repoFullName}`;
  } else if (highestLevel === "silver") {
    criteriaMet = `Merged ${prCount} PRs in ${metrics.repoFullName}`;
  } else if (highestLevel === "bronze") {
    criteriaMet = `Merged first PR in ${metrics.repoFullName}`;
  }

  // Next level progress calculation
  let nextLevelProgress: EvaluationResult["nextLevelProgress"] | undefined;
  if (highestLevel === null) {
    nextLevelProgress = {
      nextLevel: "bronze",
      percent: Math.min(100, Math.round((prCount / 1) * 100)),
      missingRequirements: [`Need 1 merged PR (current: ${prCount})`],
    };
  } else if (highestLevel === "bronze") {
    nextLevelProgress = {
      nextLevel: "silver",
      percent: Math.min(100, Math.round((prCount / 5) * 100)),
      missingRequirements: [`Need 5 merged PRs (current: ${prCount})`],
    };
  } else if (highestLevel === "silver") {
    const prPct = Math.min(1, prCount / 15);
    const revPct = Math.min(1, reviewCount / 5);
    const starPct = Math.min(1, metrics.repoStars / APP_CONFIG.MIN_STARS_FOR_GOLD);
    const missing: string[] = [];
    if (prCount < 15) missing.push(`Need 15 merged PRs (current: ${prCount})`);
    if (reviewCount < 5) missing.push(`Need 5 code reviews (current: ${reviewCount})`);
    if (!meetsGoldStars) missing.push(`Repo needs ${APP_CONFIG.MIN_STARS_FOR_GOLD} stars (current: ${metrics.repoStars})`);

    nextLevelProgress = {
      nextLevel: "gold",
      percent: Math.round(((prPct + revPct + starPct) / 3) * 100),
      missingRequirements: missing,
    };
  } else if (highestLevel === "gold") {
    const prPct = Math.min(1, prCount / 30);
    const revPct = Math.min(1, reviewCount / 20);
    const timePct = Math.min(1, activityMonths / 6);
    const missing: string[] = [];
    if (prCount < 30) missing.push(`Need 30 merged PRs (current: ${prCount})`);
    if (reviewCount < 20) missing.push(`Need 20 code reviews (current: ${reviewCount})`);
    if (activityMonths < 6) missing.push(`Need 6+ months of activity (current: ${activityMonths} months)`);
    if (!meetsPlatinumStars) missing.push(`Repo needs ${APP_CONFIG.MIN_STARS_FOR_PLATINUM} stars (current: ${metrics.repoStars})`);
    if (!meetsPlatinumContributors) missing.push(`Repo needs ${APP_CONFIG.MIN_CONTRIBUTORS_FOR_PLATINUM} contributors (current: ${metrics.repoContributorCount})`);

    nextLevelProgress = {
      nextLevel: "platinum",
      percent: Math.round(((prPct + revPct + timePct) / 3) * 100),
      missingRequirements: missing,
    };
  }

  return {
    eligible: highestLevel !== null,
    highestLevel,
    levelsEarned,
    criteriaMet,
    evidence: {
      mergedPRs: prCount,
      reviews: reviewCount,
      activityMonths,
      firstContribution,
      prUrls: validPRs.slice(0, 10).map((p) => p.url),
    },
    nextLevelProgress,
  };
}
