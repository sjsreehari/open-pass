import { Metadata } from "next";
import { auth } from "@/auth";
import db from "@/lib/db";
import { BadgeCard } from "@/components/dashboard/BadgeCard";
import { ScanButton } from "@/components/dashboard/ScanButton";
import { APP_CONFIG, BadgeLevel, BadgeType } from "@/config/app";
import { ShieldCheck, Award, GitPullRequest, ExternalLink } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage your cryptographically verifiable open source badges.",
};

export default async function DashboardPage() {
  const session = await auth();

  // Find user by session or fallback to first demo user for local test exploration
  let user = session?.user?.id
    ? await db.user.findUnique({
        where: { id: session.user.id },
        include: {
          credentials: {
            include: { repo: true },
            orderBy: { issuedAt: "desc" },
          },
        },
      })
    : null;

  if (!user) {
    user = await db.user.findFirst({
      include: {
        credentials: {
          include: { repo: true },
          orderBy: { issuedAt: "desc" },
        },
      },
    });
  }

  interface DashboardCredentialItem {
    id: string;
    badgeType: string;
    level: string;
    criteriaKey: string;
    contentHash: string;
    issuedAt: Date;
    isPublic: boolean;
    repo?: { fullName: string } | null;
  }

  const credentials = (user?.credentials ?? []) as DashboardCredentialItem[];
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // Tier counts
  const bronzeCount = credentials.filter((c: DashboardCredentialItem) => c.level === "bronze").length;
  const silverCount = credentials.filter((c: DashboardCredentialItem) => c.level === "silver").length;
  const goldCount = credentials.filter((c: DashboardCredentialItem) => c.level === "gold").length;
  const platinumCount = credentials.filter((c: DashboardCredentialItem) => c.level === "platinum").length;

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* User Header & Stats Bar */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <img
                src={user?.avatarUrl ?? "https://github.com/ghost.png"}
                alt={user?.githubLogin ?? "Developer"}
                className="w-16 h-16 rounded-2xl border-2 border-cyan-500/40 object-cover shadow-lg shadow-cyan-500/10"
              />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-cyan-500 flex items-center justify-center text-slate-950">
                <ShieldCheck className="w-3.5 h-3.5 stroke-[2.5]" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold font-outfit text-white">
                  {user?.name ?? user?.githubLogin ?? "Open Source Contributor"}
                </h1>
                <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2 py-0.5 rounded-full">
                  @{user?.githubLogin ?? "demo-contributor"}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Your credentials are signed with Ed25519 and publicly verifiable.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            {/* Quick Tier Stats Pills */}
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-amber-900/40 text-xs font-mono text-amber-500">
                🥉 {bronzeCount}
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700/40 text-xs font-mono text-slate-300">
                🥈 {silverCount}
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-yellow-700/40 text-xs font-mono text-yellow-400">
                🥇 {goldCount}
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-cyan-800/40 text-xs font-mono text-cyan-400">
                💎 {platinumCount}
              </div>
            </div>

            <ScanButton />
          </div>
        </div>

        {/* Public Profile Link Ribbon */}
        {user?.githubLogin && (
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono">
              Public Profile URL:{" "}
              <Link
                href={`/u/${user.githubLogin}`}
                className="text-cyan-400 hover:underline font-semibold"
              >
                {appUrl}/u/{user.githubLogin}
              </Link>
            </span>
            <Link
              href={`/u/${user.githubLogin}`}
              className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
            >
              View Public Showcase <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Badges Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold font-outfit text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-cyan-400" />
              Verified Badges ({credentials.length})
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              Auto-updating dynamic SVG embeds
            </span>
          </div>

          {credentials.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
                <GitPullRequest className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">No Badges Found Yet</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Click &quot;Scan Eligible Badges&quot; above to inspect your GitHub pull requests and issue your first cryptographically signed badge!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {credentials.map((cred: DashboardCredentialItem) => (
                <BadgeCard
                  key={cred.id}
                  id={cred.id}
                  badgeType={cred.badgeType as BadgeType}
                  level={cred.level as BadgeLevel}
                  repoFullName={cred.repo?.fullName ?? null}
                  criteriaText={cred.criteriaKey.replace(/_/g, " ")}
                  issuedAt={cred.issuedAt.toISOString()}
                  isPublic={cred.isPublic}
                  contentHash={cred.contentHash}
                  appUrl={appUrl}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
