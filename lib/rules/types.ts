/**
 * Hallmark — Badge Rule Engine Types
 * ─────────────────────────────────────────────────────────────────────────────
 * Defines the criteria, metrics, evidence, and evaluation results for all badges.
 */

import { BadgeType, BadgeLevel } from "@/config/app";

export interface PullRequestEvidence {
  number: number;
  title: string;
  url: string;
  mergedAt: string;
  createdAt: string;
  additions: number;
  deletions: number;
  changedFiles: number;
  isDraft?: boolean;
  authorLogin?: string;
  mergedByLogin?: string;
}

export interface ReviewEvidence {
  prNumber: number;
  prUrl: string;
  submittedAt: string;
  state: "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED";
}

export interface UserRepoMetrics {
  userLogin: string;
  userId: number;
  userAccountCreatedAt?: string;
  repoFullName: string;
  repoOwnerLogin: string;
  repoStars: number;
  repoContributorCount: number;
  mergedPRs: PullRequestEvidence[];
  reviewsGiven: ReviewEvidence[];
  firstContributionDate?: string;
  latestContributionDate?: string;
  isRepoOwner: boolean;
  hasWriteAccess?: boolean;
  hasAdminAccess?: boolean;
  isCodeOwner?: boolean;
}

export interface TierThresholds {
  minPRs: number;
  minReviews?: number;
  minStars?: number;
  minContributors?: number;
  minMonths?: number;
  minChangedLines?: number;
}

export interface ContributorRulesConfig {
  minAccountAgeDays?: number;
  rejectSelfMerges?: boolean;
  minPRChangedLines?: number;
  tiers?: {
    bronze?: Partial<TierThresholds>;
    silver?: Partial<TierThresholds>;
    gold?: Partial<TierThresholds>;
    platinum?: Partial<TierThresholds>;
  };
}

export interface EvaluationResult {
  eligible: boolean;
  highestLevel: BadgeLevel | null;
  levelsEarned: BadgeLevel[];
  criteriaMet: string;
  evidence: {
    mergedPRs: number;
    reviews: number;
    firstContribution?: string;
    activityMonths?: number;
    prUrls: string[];
    [key: string]: unknown;
  };
  nextLevelProgress?: {
    nextLevel: BadgeLevel;
    percent: number;
    missingRequirements: string[];
  };
}

export interface RepoHealthMetrics {
  fullName: string;
  lastCommitDate: string;
  hasReadme: boolean;
  hasLicense: boolean;
  hasContributing: boolean;
  hasCodeOfConduct: boolean;
  hasSecurityPolicy: boolean;
  goodFirstIssueCount: number;
  scorecardScore?: number; // 0 to 10
}
