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
 *   3. Exclude PRs with under 3 changed lines (unless configured otherwise)
 *   4. Exclude PRs opened and merged within 10 seconds (self-merge farming)
 *   5. Exclude PRs where merger == author (self-merges)
 *   6. Minimum GitHub account age check (anti-sybil / sockpuppet defense)
 *   7. Configurable thresholds via ContributorRulesConfig / BadgeRule
 */

import { APP_CONFIG, BadgeLevel } from "@/config/app";
import {
  UserRepoMetrics,
  EvaluationResult,
  PullRequestEvidence,
  ContributorRulesConfig,
} from "./types";

/**
 * Filters out trivial or suspected gaming PRs.
 */
export function filterLegitimatePRs(
  prs: PullRequestEvidence[],
  userLoginOrMinLines?: string | number,
  options?: {
    minChangedLines?: number;
    rejectSelfMerges?: boolean;
  }
): PullRequestEvidence[] {
  let userLogin: string | undefined;
  let minChangedLines = options?.minChangedLines ?? APP_CONFIG.MIN_PR_CHANGED_LINES;
  const rejectSelfMerges = options?.rejectSelfMerges ?? true;

  if (typeof userLoginOrMinLines === "number") {
    minChangedLines = userLoginOrMinLines;
  } else if (typeof userLoginOrMinLines === "string") {
    userLogin = userLoginOrMinLines;
  }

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

    // 4. Reject PRs where merger == author (self-merges)
    if (rejectSelfMerges && pr.mergedByLogin) {
      const author = (pr.authorLogin ?? userLogin ?? "").toLowerCase();
      if (author && pr.mergedByLogin.toLowerCase() === author) {
        return false;
      }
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
 * Supports customizable thresholds via ContributorRulesConfig.
 */
export function evaluateContributorBadge(
  metrics: UserRepoMetrics,
  config?: ContributorRulesConfig
): EvaluationResult {
  // Anti-gaming 1: Do not issue external contributor badges on user's own repos
  if (metrics.isRepoOwner) {
    return {
      eligible: false,
      highestLevel: null,
      levelsEarned: [],
      criteriaMet: "User is the owner of this repository; not eligible for external contributor badge.",
      evidence: { mergedPRs: 0, reviews: 0, prUrls: [] },
    };
  }

  // Anti-gaming 2: Minimum GitHub account age check (e.g. 30 days)
  const minAccountAgeDays = config?.minAccountAgeDays ?? 30;
  if (metrics.userAccountCreatedAt && minAccountAgeDays > 0) {
    const createdTime = new Date(metrics.userAccountCreatedAt).getTime();
    const now = Date.now();
    const ageDays = Math.floor((now - createdTime) / (1000 * 60 * 60 * 24));
    if (ageDays < minAccountAgeDays) {
      return {
        eligible: false,
        highestLevel: null,
        levelsEarned: [],
        criteriaMet: `GitHub account age (${ageDays} days) is below the minimum required threshold of ${minAccountAgeDays} days.`,
        evidence: { mergedPRs: 0, reviews: 0, prUrls: [] },
      };
    }
  }

  // Dynamic thresholds from config or defaults
  const minChangedLines = config?.minPRChangedLines ?? APP_CONFIG.MIN_PR_CHANGED_LINES;
  const rejectSelfMerges = config?.rejectSelfMerges ?? true;

  const bronzeMinPRs = config?.tiers?.bronze?.minPRs ?? 1;
  const silverMinPRs = config?.tiers?.silver?.minPRs ?? 5;
  const goldMinPRs = config?.tiers?.gold?.minPRs ?? 15;
  const goldMinReviews = config?.tiers?.gold?.minReviews ?? 5;
  const goldMinStars = config?.tiers?.gold?.minStars ?? APP_CONFIG.MIN_STARS_FOR_GOLD;
  const platMinPRs = config?.tiers?.platinum?.minPRs ?? 30;
  const platMinReviews = config?.tiers?.platinum?.minReviews ?? 20;
  const platMinMonths = config?.tiers?.platinum?.minMonths ?? 6;
  const platMinStars = config?.tiers?.platinum?.minStars ?? APP_CONFIG.MIN_STARS_FOR_PLATINUM;
  const platMinContributors =
    config?.tiers?.platinum?.minContributors ?? APP_CONFIG.MIN_CONTRIBUTORS_FOR_PLATINUM;

  const validPRs = filterLegitimatePRs(metrics.mergedPRs, metrics.userLogin, {
    minChangedLines,
    rejectSelfMerges,
  });

  const prCount = validPRs.length;
  const reviewCount = metrics.reviewsGiven?.length || 0;

  const allDates: string[] = [
    ...validPRs.map((p) => p.mergedAt),
    ...(metrics.reviewsGiven || []).map((r) => r.submittedAt),
  ];
  const activityMonths = calculateActivityMonths(allDates);
  const firstContribution = allDates.length > 0 ? [...allDates].sort()[0] : undefined;

  const levelsEarned: BadgeLevel[] = [];

  // Bronze
  if (prCount >= bronzeMinPRs) {
    levelsEarned.push("bronze");
  }

  // Silver
  if (prCount >= silverMinPRs) {
    levelsEarned.push("silver");
  }

  // Gold
  const meetsGoldStars = metrics.repoStars >= goldMinStars;
  if (prCount >= goldMinPRs && reviewCount >= goldMinReviews && meetsGoldStars) {
    levelsEarned.push("gold");
  }

  // Platinum
  const meetsPlatinumStars = metrics.repoStars >= platMinStars;
  const meetsPlatinumContributors = metrics.repoContributorCount >= platMinContributors;
  if (
    prCount >= platMinPRs &&
    reviewCount >= platMinReviews &&
    activityMonths >= platMinMonths &&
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
      percent: Math.min(100, Math.round((prCount / bronzeMinPRs) * 100)),
      missingRequirements: [`Need ${bronzeMinPRs} merged PR (current: ${prCount})`],
    };
  } else if (highestLevel === "bronze") {
    nextLevelProgress = {
      nextLevel: "silver",
      percent: Math.min(100, Math.round((prCount / silverMinPRs) * 100)),
      missingRequirements: [`Need ${silverMinPRs} merged PRs (current: ${prCount})`],
    };
  } else if (highestLevel === "silver") {
    const prPct = Math.min(1, prCount / goldMinPRs);
    const revPct = Math.min(1, reviewCount / goldMinReviews);
    const starPct = Math.min(1, metrics.repoStars / goldMinStars);
    const missing: string[] = [];
    if (prCount < goldMinPRs) missing.push(`Need ${goldMinPRs} merged PRs (current: ${prCount})`);
    if (reviewCount < goldMinReviews) missing.push(`Need ${goldMinReviews} code reviews (current: ${reviewCount})`);
    if (!meetsGoldStars) missing.push(`Repo needs ${goldMinStars} stars (current: ${metrics.repoStars})`);

    nextLevelProgress = {
      nextLevel: "gold",
      percent: Math.round(((prPct + revPct + starPct) / 3) * 100),
      missingRequirements: missing,
    };
  } else if (highestLevel === "gold") {
    const prPct = Math.min(1, prCount / platMinPRs);
    const revPct = Math.min(1, reviewCount / platMinReviews);
    const timePct = Math.min(1, activityMonths / platMinMonths);
    const missing: string[] = [];
    if (prCount < platMinPRs) missing.push(`Need ${platMinPRs} merged PRs (current: ${prCount})`);
    if (reviewCount < platMinReviews) missing.push(`Need ${platMinReviews} code reviews (current: ${reviewCount})`);
    if (activityMonths < platMinMonths) missing.push(`Need ${platMinMonths}+ months of activity (current: ${activityMonths} months)`);
    if (!meetsPlatinumStars) missing.push(`Repo needs ${platMinStars} stars (current: ${metrics.repoStars})`);
    if (!meetsPlatinumContributors) missing.push(`Repo needs ${platMinContributors} contributors (current: ${metrics.repoContributorCount})`);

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
