import { Metadata } from "next";
import Link from "next/link";
import db from "@/lib/db";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";

interface ClaimPageProps {
  params: { owner: string; repo: string };
}

export async function generateMetadata({ params }: ClaimPageProps): Promise<Metadata> {
  const repoFullName = `${params.owner}/${params.repo}`;
  return {
    title: `Claim Contributor Badge for ${repoFullName} — Hallmark`,
    description: `Did you contribute to ${repoFullName}? Claim your cryptographically verified badge now on Hallmark.`,
  };
}

export default async function RepoClaimPage({ params }: ClaimPageProps) {
  const repoFullName = `${params.owner}/${params.repo}`;

  // Look up repo if stored
  let repo = null;
  try {
    repo = await db.repo.findFirst({
      where: { fullName: { equals: repoFullName, mode: "insensitive" } },
      include: {
        credentials: {
          where: { revokedAt: null },
          include: { user: true },
          take: 8,
        },
      },
    });
  } catch {
    // Database offline
  }

  const verifiedContributors = repo?.credentials ?? [];

  return (
    <div className="min-h-[80vh] py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-2xl mx-auto">
        <Window
          title="CONTRIBUTOR CLAIM"
          id="repo-claim-win"
          className="bg-paper text-ink shadow-brutal-xl"
          headerBg="bg-ink text-paper"
        >
          <div className="p-6 sm:p-10 text-center space-y-6">
            <div className="w-16 h-16 border-3 border-ink bg-hazard text-ink flex items-center justify-center mx-auto text-2xl font-black font-display shadow-brutal-sm">
              ⑂
            </div>

            <div className="space-y-2">
              <span className="px-2.5 py-0.5 border border-ink bg-hazard font-mono text-[10px] font-black uppercase tracking-wider text-ink">
                PUBLIC REPOSITORY
              </span>
              <h1 className="text-3xl sm:text-4xl font-display font-extrabold uppercase text-ink">
                CONTRIBUTED TO<br />
                <span className="bg-ink text-hazard px-2 py-0.5 inline-block border-2 border-ink shadow-brutal-sm mt-1">
                  {repoFullName}
                </span>
                ?
              </h1>
              <p className="font-mono text-xs text-ink/75 max-w-md mx-auto uppercase">
                Connect your GitHub account to verify your merged pull requests and receive your signed Open Badge credential.
              </p>
            </div>

            <div className="pt-2">
              <Link href="/dashboard">
                <Button variant="hazard" size="lg">
                  CLAIM YOUR VERIFIED BADGE →
                </Button>
              </Link>
            </div>

            {/* Existing verified contributors */}
            {verifiedContributors.length > 0 && (
              <div className="pt-8 border-t-2 border-ink space-y-3 font-mono">
                <div className="text-xs font-bold uppercase text-ink">
                  Recent Verified Contributors
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {verifiedContributors.map((c) => (
                    <Link
                      key={c.id}
                      href={`/v/${c.id}`}
                      className="flex items-center gap-2 px-3 py-1 bg-white border-2 border-ink text-xs font-bold uppercase hover:bg-hazard transition-colors shadow-brutal-sm text-ink"
                    >
                      <span>@{c.user.githubLogin}</span>
                      <span className="text-[10px] px-1 bg-ink text-hazard font-black">
                        {c.level}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Window>
      </div>
    </div>
  );
}
