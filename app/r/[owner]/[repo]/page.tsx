import { Metadata } from "next";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import { ShieldCheck, GitPullRequest, ArrowRight, Award } from "lucide-react";
import db from "@/lib/db";

interface ClaimPageProps {
  params: { owner: string; repo: string };
}

export async function generateMetadata({ params }: ClaimPageProps): Promise<Metadata> {
  const repoFullName = `${params.owner}/${params.repo}`;
  return {
    title: `Claim your Contributor Badge for ${repoFullName}`,
    description: `Did you contribute to ${repoFullName}? Claim your cryptographically verified badge now on Hallmark.`,
  };
}

export default async function RepoClaimPage({ params }: ClaimPageProps) {
  const repoFullName = `${params.owner}/${params.repo}`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // Look up repo if stored
  const repo = await db.repo.findFirst({
    where: { fullName: { equals: repoFullName, mode: "insensitive" } },
    include: {
      credentials: {
        where: { revokedAt: null },
        include: { user: true },
        take: 8,
      },
    },
  });

  const verifiedContributors = repo?.credentials ?? [];

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-2xl mx-auto glass-panel rounded-3xl p-8 sm:p-12 text-center space-y-8 shadow-2xl border-cyan-500/20">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400">
          <GitPullRequest className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Contributor Claim
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-outfit text-white">
            Contributed to <span className="text-cyan-400">{repoFullName}</span>?
          </h1>
          <p className="text-sm text-slate-300 max-w-md mx-auto">
            Connect your GitHub account to verify your merged pull requests and receive your signed Open Badge credential.
          </p>
        </div>

        {/* Claim Call-to-action */}
        <div className="pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold font-outfit text-sm shadow-xl shadow-cyan-500/25 transition-all"
          >
            <span>Claim Your Verified Badge</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Existing verified contributors showcase */}
        {verifiedContributors.length > 0 && (
          <div className="pt-8 border-t border-slate-800 space-y-3">
            <div className="text-xs font-mono text-slate-400 uppercase">
              Recent Verified Contributors
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {verifiedContributors.map((c: { id: string; level: string; user: { avatarUrl: string; githubLogin: string } }) => (
                <Link
                  key={c.id}
                  href={`/v/${c.id}`}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 hover:border-cyan-500 transition-colors"
                >
                  <img
                    src={c.user.avatarUrl}
                    alt={c.user.githubLogin}
                    className="w-4 h-4 rounded-full"
                  />
                  <span>@{c.user.githubLogin}</span>
                  <span className="text-[10px] text-cyan-400">({c.level})</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
