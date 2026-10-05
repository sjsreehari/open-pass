/**
 * Hallmark — GitHub GraphQL Queries
 * ─────────────────────────────────────────────────────────────────────────────
 * GraphQL queries to fetch merged PRs, reviews, and repository metadata
 * with minimal requests and payload size.
 */

export const USER_CONTRIBUTIONS_QUERY = `
  query GetUserContributions($login: String!, $from: DateTime, $to: DateTime) {
    user(login: $login) {
      id
      databaseId
      login
      avatarUrl
      name
      contributionsCollection(from: $from, to: $to) {
        pullRequestContributions(first: 100) {
          nodes {
            pullRequest {
              id
              number
              title
              url
              state
              merged
              mergedAt
              createdAt
              additions
              deletions
              changedFiles
              repository {
                nameWithOwner
                isPrivate
                isFork
                stargazerCount
                owner {
                  login
                }
              }
            }
          }
        }
        pullRequestReviewContributions(first: 100) {
          nodes {
            pullRequestReview {
              state
              submittedAt
              pullRequest {
                number
                url
                repository {
                  nameWithOwner
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const REPO_DETAILS_QUERY = `
  query GetRepoDetails($owner: String!, $name: String!) {
    repository(owner: $owner, name: $name) {
      id
      databaseId
      nameWithOwner
      isPrivate
      isFork
      isArchived
      stargazerCount
      forkCount
      description
      defaultBranchRef {
        name
        target {
          ... on Commit {
            history(first: 1) {
              nodes {
                committedDate
              }
            }
          }
        }
      }
      issues(states: OPEN, labels: ["good first issue", "good-first-issue"]) {
        totalCount
      }
    }
  }
`;
