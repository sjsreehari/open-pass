import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import db from "@/lib/db";
import { decryptToken } from "@/lib/crypto/encryption";
import { fetchGitHubGraphQL } from "@/lib/github/fetcher";
import { USER_CONTRIBUTIONS_QUERY } from "@/lib/github/queries";
import { evaluateContributorBadge } from "@/lib/rules/contributor";
import { issueAndStoreCredential } from "@/lib/credentials/issuer";
import { rateLimitCache } from "@/lib/cache/lru";
import { APP_CONFIG, BadgeType } from "@/config/app";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await auth();

  // If not logged in, allow demo scan for local development
  let user = session?.user?.id
    ? await db.user.findUnique({ where: { id: session.user.id } })
    : null;

  if (!user) {
    // Pick first user or demo user
    user = await db.user.findFirst();
  }

  if (!user) {
    return NextResponse.json(
      { error: "User session required or no demo user found in database." },
      { status: 401 }
    );
  }

  // Rate Limiting: 5 scans per hour per user
  const rateLimitKey = `scan_rate_${user.id}`;
  const rateLimitEntry = rateLimitCache.get(rateLimitKey);
  const now = Date.now();

  if (rateLimitEntry) {
    if (rateLimitEntry.count >= APP_CONFIG.RATE_LIMIT.SCAN_REQUESTS_PER_HOUR) {
      const waitMinutes = Math.ceil((rateLimitEntry.resetAt - now) / (1000 * 60));
      return NextResponse.json(
        { error: `Rate limited. Please wait ${waitMinutes} minute(s) before refreshing.` },
        { status: 429 }
      );
    }
    rateLimitEntry.count += 1;
    rateLimitCache.set(rateLimitKey, rateLimitEntry, 3600);
  } else {
    rateLimitCache.set(rateLimitKey, { count: 1, resetAt: now + 3600 * 1000 }, 3600);
  }

  // Decrypt user's GitHub access token if available
  let token: string | undefined;
  if (user.encryptedToken && user.tokenIv) {
    try {
      const [iv, tag] = user.tokenIv.split(":");
      if (iv && tag) {
        token = decryptToken(user.encryptedToken, iv, tag);
      }
    } catch (e) {
      console.warn("Failed to decrypt user token:", e);
    }
  }

  try {
    // Fetch contributions via GitHub GraphQL
    const gqlData = (await fetchGitHubGraphQL(
      USER_CONTRIBUTIONS_QUERY,
      { login: user.githubLogin },
      token
    )) as {
      user: {
        contributionsCollection: {
          pullRequestContributions: {
            nodes: Array<{
              pullRequest: {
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
                  stargazerCount: number;
                  owner: { login: string };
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
                  repository: { nameWithOwner: string };
                };
              };
            }>;
          };
        };
      };
    };

    const prNodes = gqlData.user.contributionsCollection.pullRequestContributions.nodes;
    const reviewNodes = gqlData.user.contributionsCollection.pullRequestReviewContributions.nodes;

    // Group PRs by repository
    const reposMap = new Map<
      string,
      {
        owner: string;
        stars: number;
        prs: Array<{
          number: number;
          title: string;
          url: string;
          createdAt: string;
          mergedAt: string;
          additions: number;
          deletions: number;
          changedFiles: number;
        }>;
        reviews: Array<{
          prNumber: number;
          prUrl: string;
          submittedAt: string;
          state: "APPROVED" | "CHANGES_REQUESTED" | "COMMENTED";
        }>;
      }
    >();

    for (const node of prNodes) {
      const pr = node.pullRequest;
      if (!pr.merged || !pr.mergedAt) continue;

      const repoFullName = pr.repository.nameWithOwner;
      if (!reposMap.has(repoFullName)) {
        reposMap.set(repoFullName, {
          owner: pr.repository.owner.login,
          stars: pr.repository.stargazerCount,
          prs: [],
          reviews: [],
        });
      }

      reposMap.get(repoFullName)!.prs.push({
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

    for (const node of reviewNodes) {
      const rev = node.pullRequestReview;
      const repoFullName = rev.pullRequest.repository.nameWithOwner;
      if (reposMap.has(repoFullName)) {
        reposMap.get(repoFullName)!.reviews.push({
          prNumber: rev.pullRequest.number,
          prUrl: rev.pullRequest.url,
          submittedAt: rev.submittedAt,
          state: rev.state,
        });
      }
    }

    let issuedCount = 0;

    // Evaluate rules for each repo
    for (const [repoFullName, data] of reposMap.entries()) {
      const isRepoOwner = data.owner.toLowerCase() === user.githubLogin.toLowerCase();

      const evaluation = evaluateContributorBadge({
        userLogin: user.githubLogin,
        userId: user.githubId,
        repoFullName,
        repoOwnerLogin: data.owner,
        repoStars: data.stars,
        repoContributorCount: 15,
        mergedPRs: data.prs,
        reviewsGiven: data.reviews,
        isRepoOwner,
      });

      if (evaluation.eligible && evaluation.highestLevel) {
        // Find or create Repo record in DB
        let repoRecord = await db.repo.findUnique({
          where: { fullName: repoFullName },
        });

        if (!repoRecord) {
          repoRecord = await db.repo.create({
            data: {
              fullName: repoFullName,
              githubId: Math.floor(Math.random() * 1000000) + 1000,
              ownerLogin: data.owner,
              stars: data.stars,
            },
          });
        }

        // Issue credential for each earned level (or highest)
        for (const level of evaluation.levelsEarned) {
          await issueAndStoreCredential({
            userId: user.id,
            githubLogin: user.githubLogin,
            githubId: user.githubId,
            badgeType: "contributor" as BadgeType,
            level,
            repoFullName,
            repoId: repoRecord.id,
            criteriaKey: `contributor_${level}`,
            criteriaText: evaluation.criteriaMet,
            evidence: evaluation.evidence,
          });
          issuedCount++;
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: `Scan complete! Evaluated ${reposMap.size} repositories and updated badges.`,
      reposEvaluated: reposMap.size,
      badgesIssued: issuedCount,
    });
  } catch (err) {
    console.error("Scan error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "GitHub scan failed." },
      { status: 500 }
    );
  }
}
