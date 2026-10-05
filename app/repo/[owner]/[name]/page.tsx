import { Metadata } from "next";
import { auth } from "@/auth";
import db from "@/lib/db";
import { APP_CONFIG } from "@/config/app";
import { Shield, Settings, Copy, Check, GitPullRequest, Award } from "lucide-react";
import Link from "next/link";
import { RepoOptInForm } from "@/components/repo/RepoOptInForm";

interface RepoSettingsPageProps {
  params: { owner: string; name: string };
}

export async function generateMetadata({ params }: RepoSettingsPageProps): Promise<Metadata> {
  return {
    title: `Manage ${params.owner}/${params.name} — Badge Settings`,
  };
}

export default async function RepoSettingsPage({ params }: RepoSettingsPageProps) {
  const repoFullName = `${params.owner}/${params.name}`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const claimUrl = `${appUrl}/r/${params.owner}/${params.name}`;
  const readmeSnippet = `[![Get your Contributor Badge](${appUrl}/badge/contributor-claim.svg)](${claimUrl})`;

  const session = await auth();

  // Find repo and opt-in settings
  const repo = await db.repo.findFirst({
    where: { fullName: { equals: repoFullName, mode: "insensitive" } },
    include: {
      optIns: true,
      credentials: {
        include: { user: true },
        orderBy: { issuedAt: "desc" },
      },
    },
  });

  const optIn = repo?.optIns[0];

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="glass-panel rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                Project Owner Settings
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-outfit text-white mt-1">
              {repoFullName}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Configure automated badge issuance, custom thresholds, and claim links for your community.
            </p>
          </div>

          <Link
            href={`https://github.com/${repoFullName}`}
            target="_blank"
            className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-slate-300 hover:text-white"
          >
            GitHub Repo ↗
          </Link>
        </div>

        {/* Claim Link & README Snippet */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <GitPullRequest className="w-4 h-4 text-cyan-400" />
            Contributor Claim Banner
          </h2>
          <p className="text-xs text-slate-400">
            Paste this snippet into your repository&apos;s README to invite contributors to claim their verified badges:
          </p>

          <div className="space-y-2">
            <div className="p-3 rounded-xl bg-black/60 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto">
              <code>{readmeSnippet}</code>
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              Claim URL: <a href={claimUrl} className="text-cyan-400 hover:underline">{claimUrl}</a>
            </div>
          </div>
        </div>

        {/* Opt-In & Custom Thresholds Form */}
        <RepoOptInForm
          repoFullName={repoFullName}
          repoId={repo?.id}
          initialSettings={optIn?.settings as Record<string, unknown> | undefined}
          isActive={optIn?.isActive ?? false}
        />
      </div>
    </div>
  );
}
