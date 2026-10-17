import { describe, it, expect } from "vitest";
import {
  filterLegitimatePRs,
  calculateActivityMonths,
  evaluateContributorBadge,
} from "../../lib/rules/contributor";
import { UserRepoMetrics, PullRequestEvidence, ReviewEvidence } from "../../lib/rules/types";

describe("Contributor Rules Engine & Anti-Gaming", () => {
  const baseMetrics: UserRepoMetrics = {
    userLogin: "alice",
    userId: 1001,
    repoFullName: "facebook/react",
    repoOwnerLogin: "facebook",
    repoStars: 220000,
    repoContributorCount: 1500,
    mergedPRs: [],
    reviewsGiven: [],
    isRepoOwner: false,
  };

  function createPR(overrides: Partial<PullRequestEvidence> = {}): PullRequestEvidence {
    return {
      number: 1,
      title: "Fix state synchronization bug",
      url: "https://github.com/facebook/react/pull/1",
      createdAt: "2025-01-01T10:00:00.000Z",
      mergedAt: "2025-01-01T15:00:00.000Z",
      additions: 10,
      deletions: 2,
      changedFiles: 2,
      ...overrides,
    };
  }

  describe("filterLegitimatePRs", () => {
    it("filters out PRs with less than min changed lines", () => {
      const prs = [
        createPR({ additions: 1, deletions: 1 }), // total 2 lines (< 3)
        createPR({ additions: 2, deletions: 1 }), // total 3 lines (>= 3)
      ];
      const valid = filterLegitimatePRs(prs, 3);
      expect(valid.length).toBe(1);
    });

    it("filters out PRs opened and merged in under 10 seconds", () => {
      const fastPR = createPR({
        createdAt: "2025-01-01T10:00:00.000Z",
        mergedAt: "2025-01-01T10:00:05.000Z", // 5 seconds
        additions: 20,
      });
      const normalPR = createPR({
        createdAt: "2025-01-01T10:00:00.000Z",
        mergedAt: "2025-01-01T10:15:00.000Z", // 15 minutes
        additions: 20,
      });
      const valid = filterLegitimatePRs([fastPR, normalPR]);
      expect(valid.length).toBe(1);
      expect(valid[0]?.mergedAt).toBe(normalPR.mergedAt);
    });

    it("excludes non-merged PRs", () => {
      const unmergedPR = createPR({ mergedAt: "" });
      const valid = filterLegitimatePRs([unmergedPR]);
      expect(valid.length).toBe(0);
    });
  });

  describe("evaluateContributorBadge", () => {
    it("does not issue contributor badges to repo owners", () => {
      const ownerMetrics: UserRepoMetrics = {
        ...baseMetrics,
        isRepoOwner: true,
        mergedPRs: [createPR()],
      };
      const result = evaluateContributorBadge(ownerMetrics);
      expect(result.eligible).toBe(false);
      expect(result.highestLevel).toBeNull();
    });

    it("awards Bronze badge for 1 merged PR", () => {
      const metrics: UserRepoMetrics = {
        ...baseMetrics,
        mergedPRs: [createPR()],
      };
      const result = evaluateContributorBadge(metrics);
      expect(result.eligible).toBe(true);
      expect(result.highestLevel).toBe("bronze");
      expect(result.levelsEarned).toEqual(["bronze"]);
      expect(result.nextLevelProgress?.nextLevel).toBe("silver");
    });

    it("awards Silver badge for 5 merged PRs", () => {
      const prs = Array.from({ length: 5 }, (_, i) =>
        createPR({
          number: i + 1,
          createdAt: `2025-01-0${i + 1}T10:00:00.000Z`,
          mergedAt: `2025-01-0${i + 1}T15:00:00.000Z`,
        })
      );
      const metrics: UserRepoMetrics = { ...baseMetrics, mergedPRs: prs };
      const result = evaluateContributorBadge(metrics);
      expect(result.highestLevel).toBe("silver");
      expect(result.levelsEarned).toContain("bronze");
      expect(result.levelsEarned).toContain("silver");
    });

    it("awards Gold badge for 15 PRs and 5 reviews with sufficient stars", () => {
      const prs = Array.from({ length: 15 }, (_, i) =>
        createPR({
          number: i + 1,
          createdAt: `2025-01-01T10:00:00.000Z`,
          mergedAt: `2025-01-02T10:00:00.000Z`,
        })
      );
      const reviews: ReviewEvidence[] = Array.from({ length: 5 }, (_, i) => ({
        prNumber: 100 + i,
        prUrl: `https://github.com/facebook/react/pull/${100 + i}`,
        submittedAt: `2025-01-05T12:00:00.000Z`,
        state: "APPROVED",
      }));

      const metrics: UserRepoMetrics = {
        ...baseMetrics,
        repoStars: 100, // >= 10 stars
        mergedPRs: prs,
        reviewsGiven: reviews,
      };
      const result = evaluateContributorBadge(metrics);
      expect(result.highestLevel).toBe("gold");
    });

    it("does not award Gold if reviews are insufficient", () => {
      const prs = Array.from({ length: 15 }, (_, i) =>
        createPR({ number: i + 1 })
      );
      const metrics: UserRepoMetrics = {
        ...baseMetrics,
        repoStars: 100,
        mergedPRs: prs,
        reviewsGiven: [], // 0 reviews
      };
      const result = evaluateContributorBadge(metrics);
      expect(result.highestLevel).toBe("silver");
    });

    it("awards Platinum badge for 30 PRs, 20 reviews, and 6+ months of activity", () => {
      const prs = Array.from({ length: 30 }, (_, i) =>
        createPR({
          number: i + 1,
          createdAt: i < 15 ? "2024-01-01T10:00:00.000Z" : "2024-08-01T10:00:00.000Z",
          mergedAt: i < 15 ? "2024-01-02T10:00:00.000Z" : "2024-08-02T10:00:00.000Z",
        })
      );
      const reviews: ReviewEvidence[] = Array.from({ length: 20 }, (_, i) => ({
        prNumber: 200 + i,
        prUrl: `https://github.com/facebook/react/pull/${200 + i}`,
        submittedAt: "2024-05-01T12:00:00.000Z",
        state: "APPROVED",
      }));

      const metrics: UserRepoMetrics = {
        ...baseMetrics,
        repoStars: 1000,
        repoContributorCount: 50,
        mergedPRs: prs,
        reviewsGiven: reviews,
      };
      const result = evaluateContributorBadge(metrics);
      expect(result.highestLevel).toBe("platinum");
      expect(result.levelsEarned).toEqual(["bronze", "silver", "gold", "platinum"]);
    });

    it("rejects evaluation when GitHub account age is below threshold", () => {
      const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
      const metrics: UserRepoMetrics = {
        ...baseMetrics,
        userAccountCreatedAt: fiveDaysAgo,
        mergedPRs: [createPR()],
      };

      const result = evaluateContributorBadge(metrics, { minAccountAgeDays: 30 });
      expect(result.eligible).toBe(false);
      expect(result.highestLevel).toBeNull();
      expect(result.criteriaMet).toContain("below the minimum required threshold of 30 days");
    });

    it("allows evaluation when GitHub account age exceeds threshold", () => {
      const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
      const metrics: UserRepoMetrics = {
        ...baseMetrics,
        userAccountCreatedAt: ninetyDaysAgo,
        mergedPRs: [createPR()],
      };

      const result = evaluateContributorBadge(metrics, { minAccountAgeDays: 30 });
      expect(result.eligible).toBe(true);
      expect(result.highestLevel).toBe("bronze");
    });

    it("applies configurable thresholds from ContributorRulesConfig / BadgeRule", () => {
      const prs = [createPR({ number: 1 }), createPR({ number: 2 })];
      const metrics: UserRepoMetrics = {
        ...baseMetrics,
        mergedPRs: prs,
      };

      // Custom rule: Bronze requires 3 PRs instead of 1
      const customConfig = {
        tiers: {
          bronze: { minPRs: 3 },
        },
      };

      const resultBefore = evaluateContributorBadge(metrics, customConfig);
      expect(resultBefore.eligible).toBe(false);
      expect(resultBefore.highestLevel).toBeNull();
      expect(resultBefore.nextLevelProgress?.missingRequirements).toContain(
        "Need 3 merged PR (current: 2)"
      );

      // Now with 3 PRs
      const threePRs = [...prs, createPR({ number: 3 })];
      const resultAfter = evaluateContributorBadge(
        { ...metrics, mergedPRs: threePRs },
        customConfig
      );
      expect(resultAfter.eligible).toBe(true);
      expect(resultAfter.highestLevel).toBe("bronze");
    });
  });

  describe("self-merge anti-gaming filter", () => {
    it("rejects PRs where merger == author", () => {
      const selfMergedPR = createPR({
        authorLogin: "alice",
        mergedByLogin: "alice",
      });
      const peerMergedPR = createPR({
        authorLogin: "alice",
        mergedByLogin: "bob",
      });

      const valid = filterLegitimatePRs([selfMergedPR, peerMergedPR], "alice");
      expect(valid.length).toBe(1);
      expect(valid[0]?.mergedByLogin).toBe("bob");
    });

    it("handles case-insensitive login matching for merger == author", () => {
      const selfMergedPR = createPR({
        authorLogin: "Alice",
        mergedByLogin: "ALICE",
      });
      const valid = filterLegitimatePRs([selfMergedPR], "alice");
      expect(valid.length).toBe(0);
    });
  });

  describe("calculateActivityMonths", () => {
    it("returns 0 for empty or single dates", () => {
      expect(calculateActivityMonths([])).toBe(0);
      expect(calculateActivityMonths(["2025-01-01"])).toBe(0);
    });

    it("calculates approximate months accurately", () => {
      const months = calculateActivityMonths([
        "2024-01-01T00:00:00Z",
        "2024-07-01T00:00:00Z",
      ]);
      expect(months).toBeGreaterThanOrEqual(5.8);
      expect(months).toBeLessThanOrEqual(6.2);
    });
  });
});
