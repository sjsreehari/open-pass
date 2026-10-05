/**
 * Hallmark — GitHub GraphQL Data Fetcher
 * ─────────────────────────────────────────────────────────────────────────────
 * Fetches user contributions, pull requests, code reviews, and repository details
 * using GitHub's GraphQL API. Results are cached in-memory to avoid GitHub rate limits.
 */

import { USER_CONTRIBUTIONS_QUERY, REPO_DETAILS_QUERY } from "./queries";
import { UserRepoMetrics, PullRequestEvidence, ReviewEvidence } from "../rules/types";
import { githubApiCache } from "../cache/lru";

const GITHUB_GRAPHQL_ENDPOINT = "https://api.github.com/graphql";

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string; type?: string }>;
}

export async function fetchGitHubGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  token?: string
): Promise<T> {
  const cacheKey = `gh_gql_${JSON.stringify({ query: query.slice(0, 50), variables })}`;
  const cached = githubApiCache.get(cacheKey) as T | undefined;
  if (cached) {
    return cached;
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": "Hallmark-Badge-Issuer/1.0",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL API request failed with status: ${res.status} ${res.statusText}`);
  }

  const json = (await res.json()) as GraphQLResponse<T>;

  if (json.errors && json.errors.length > 0) {
    throw new Error(`GitHub GraphQL error: ${json.errors.map((e) => e.message).join(", ")}`);
  }

  if (!json.data) {
    throw new Error("No data returned from GitHub GraphQL API");
  }

  // Cache response for 10 minutes (600s)
  githubApiCache.set(cacheKey, json.data, 600);
  return json.data;
}

interface UserContributionsData {
  user: {
    id: string;
    databaseId: number;
    login: string;
    avatarUrl: string;
    name: string | null;
    contributionsCollection: {
      pullRequestContributions: {
        nodes: Array<{
          pullRequest: {
            id: string;
            number: number;
            title: string;
            url: string;
            state: string;
            merged: boolean;
            mergedAt: string | null;
            createdAt: string;
            additions: number;
            deletions: number;
            changedFiles: number;
            repository: {
              nameWithOwner: string;
              isPrivate: boolean;
              isFork: boolean;
              stargazerCount: number;
              owner: {
                login: string;
              };
            };
          };
        }>;
      };
      pullRequestReviewContributions: {
        nodes: Array<{
          pullRequestReview: {
            state: "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED";
            submittedAt: string;
            pullRequest: {
              number: number;
              url: string;
              repository: {
                nameWithOwner: string;
              };
            };
          };
        }>;
      };
    };
  };
}

/**
 * Fetches and aggregates PR and review metrics for a specific user and repository.
 */
export async function fetchUserRepoMetrics(
  username: string,
  repoFullName: string,
  token?: string
): Promise<UserRepoMetrics> {
  const [repoOwner, repoName] = repoFullName.split("/");
  if (!repoOwner || !repoName) {
    throw new Error(`Invalid repoFullName: ${repoFullName}. Expected format: 'owner/name'`);
  }

  const data = await fetchGitHubGraphQL<UserContributionsData>(
    USER_CONTRIBUTIONS_QUERY,
    { login: username },
    token
  );

  const user = data.user;
  const prNodes = user.contributionsCollection.pullRequestContributions.nodes;
  const reviewNodes = user.contributionsCollection.pullRequestReviewContributions.nodes;

  // Filter PRs targeting this repository
  const repoPRs: PullRequestEvidence[] = [];
  let repoStars = 0;

  for (const node of prNodes) {
    const pr = node.pullRequest;
    if (pr.repository.nameWithOwner.toLowerCase() === repoFullName.toLowerCase()) {
      repoStars = pr.repository.stargazerCount;
      if (pr.merged && pr.mergedAt) {
        repoPRs.push({
          number: pr.number,
          title: pr.title,
          url: pr.url,
          createdAt: pr.createdAt,
          mergedAt: pr.mergedAt,
          additions: pr.additions,
          deletions: pr.deletions,
          changedFiles: pr.changedFiles,
        });
      }
    }
  }

  // Filter reviews given on this repository
  const repoReviews: ReviewEvidence[] = [];
  for (const node of reviewNodes) {
    const rev = node.pullRequestReview;
    if (rev.pullRequest.repository.nameWithOwner.toLowerCase() === repoFullName.toLowerCase()) {
      repoReviews.push({
        prNumber: rev.pullRequest.number,
        prUrl: rev.pullRequest.url,
        submittedAt: rev.submittedAt,
        state: rev.state,
      });
    }
  }

  const isRepoOwner = repoOwner.toLowerCase() === username.toLowerCase();

  return {
    userLogin: user.login,
    userId: user.databaseId,
    repoFullName,
    repoOwnerLogin: repoOwner,
    repoStars,
    repoContributorCount: 10, // estimated if not fetched separately
    mergedPRs: repoPRs,
    reviewsGiven: repoReviews,
    isRepoOwner,
  };
}
