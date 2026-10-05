import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import db from "@/lib/db";
import { Emblem } from "@/components/badges/Emblem";
import { APP_CONFIG, BadgeLevel, BadgeType } from "@/config/app";
import {
  ShieldCheck,
  Award,
  ExternalLink,
  Code,
  Github,
  CheckCircle2,
} from "lucide-react";

interface ProfilePageProps {
  params: { login: string };
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const login = params.login.toLowerCase();
  const user = await db.user.findFirst({
    where: { githubLogin: { equals: login, mode: "insensitive" } },
    include: {
      credentials: { where: { isPublic: true, revokedAt: null } },
    },
  });

  const title = user
    ? `@${user.githubLogin} — Verified Open Source Credentials`
    : `@${params.login} on Hallmark`;
  const description = `${user?.credentials.length ?? 0} cryptographically verified badges earned on GitHub.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/u/${params.login}/badge.svg`,
        },
      ],
    },
  };
}

export default async function PublicProfilePage({ params }: ProfilePageProps) {
  const login = params.login.toLowerCase();

  const user = await db.user.findFirst({
    where: { githubLogin: { equals: login, mode: "insensitive" } },
    include: {
      credentials: {
        where: { isPublic: true, revokedAt: null },
        include: { repo: true },
        orderBy: { issuedAt: "desc" },
      },
    },
  });

  if (!user) {
    notFound();
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const summaryBadgeUrl = `${appUrl}/u/${user.githubLogin}/badge.svg`;
  const profileUrl = `${appUrl}/u/${user.githubLogin}`;
  const profileReadmeSnippet = `[![${user.githubLogin}'s Hallmark Badges](${summaryBadgeUrl})](${profileUrl})`;

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Profile Showcase Header */}
        <div className="glass-panel rounded-3xl p-8 flex flex-col md:flex-row items-center md:items-start justify-between gap-6 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <img
              src={user.avatarUrl}
              alt={user.githubLogin}
              className="w-24 h-24 rounded-2xl border-2 border-cyan-500/50 shadow-xl shadow-cyan-500/20 object-cover"
            />
            <div className="space-y-1">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <h1 className="text-3xl font-bold font-outfit text-white">
                  {user.name ?? user.githubLogin}
                </h1>
                <a
                  href={`https://github.com/${user.githubLogin}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-white"
                >
                  <Github className="w-5 h-5" />
                </a>
              </div>
              <p className="text-cyan-400 font-mono text-sm">@{user.githubLogin}</p>
              <p className="text-xs text-slate-400 max-w-md pt-1">
                Verified open source contributor on Hallmark. All credentials are cryptographic proof of merged PRs and maintainer commitments.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end gap-2">
            <div className="text-2xl font-bold font-outfit text-white">
              {user.credentials.length}
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Verified Badges
            </div>
          </div>
        </div>

        {/* Profile README Snippet Strip */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={summaryBadgeUrl} alt="Summary badge" className="h-7" />
            <span className="text-xs text-slate-400 hidden lg:inline">
              Add this dynamic badge to your personal GitHub profile README.
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <code className="text-[11px] font-mono bg-black/60 px-3 py-1.5 rounded-lg text-slate-300 truncate max-w-[280px]">
              {profileReadmeSnippet}
            </code>
          </div>
        </div>

        {/* Verified Badges Grid */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold font-outfit text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-cyan-400" />
            Verified Credentials
          </h2>

          {user.credentials.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center text-slate-400">
              No public credentials earned yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {user.credentials.map((cred: {
                id: string;
                level: string;
                badgeType: string;
                criteriaKey: string;
                issuedAt: Date;
                repo?: { fullName: string } | null;
              }) => (
                <Link
                  key={cred.id}
                  href={`/v/${cred.id}`}
                  className="glass-panel rounded-2xl p-6 hover:border-cyan-500/40 transition-all group flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 group-hover:scale-105 transition-transform">
                        <Emblem
                          level={cred.level as BadgeLevel}
                          type={cred.badgeType as BadgeType}
                          size={48}
                        />
                      </div>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Verified
                      </span>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono text-cyan-400 uppercase font-bold tracking-wider">
                        {cred.level} {cred.badgeType}
                      </div>
                      <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">
                        {cred.repo?.fullName ?? "Open Source"}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {cred.criteriaKey.replace(/_/g, " ")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
                    <span>Issued {new Date(cred.issuedAt).toLocaleDateString()}</span>
                    <span className="text-cyan-400 flex items-center gap-1 group-hover:underline">
                      Inspect Proof <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
