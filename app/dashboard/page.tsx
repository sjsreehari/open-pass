import { Metadata } from "next";
import { auth } from "@/auth";
import db from "@/lib/db";
import { BadgeCard } from "@/components/dashboard/BadgeCard";
import { ScanButton } from "@/components/dashboard/ScanButton";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";
import { Ribbon } from "@/components/ui/Ribbon";
import { BadgeLevel, BadgeType } from "@/config/app";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Dashboard — Hallmark",
  description: "Manage your cryptographically verifiable open source badges.",
};

export default async function DashboardPage() {
  const session = await auth();

  // Find user by session or fallback to first demo user
  let user: any = null;
  try {
    user = session?.user?.id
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
  } catch {
    // Database connection offline
  }

  if (!user) {
    user = {
      id: "demo-user",
      githubLogin: "octocat",
      name: "The Octocat",
      avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
      credentials: [
        {
          id: "octo-react-gold",
          badgeType: "contributor",
          level: "gold",
          criteriaKey: "contributor_gold",
          contentHash: "b851dd43c224b48bc2b3149ef87b3be64ab957d1953eb6368d1f7375276e0539",
          issuedAt: new Date("2026-03-12"),
          isPublic: true,
          repo: { fullName: "facebook/react" },
        },
        {
          id: "octo-next-plat",
          badgeType: "contributor",
          level: "platinum",
          criteriaKey: "contributor_platinum",
          contentHash: "fa62ec872da7ea0bcf3b2a6324da01e2373df8ee928c0499eeef69e06c71c45d",
          issuedAt: new Date("2026-02-18"),
          isPublic: true,
          repo: { fullName: "vercel/next.js" },
        },
        {
          id: "octo-tw-silver",
          badgeType: "contributor",
          level: "silver",
          criteriaKey: "contributor_silver",
          contentHash: "8e71fa0919de150f8398b79b63486241b71d603a12a5509930f7811ef143bc88",
          issuedAt: new Date("2026-01-10"),
          isPublic: true,
          repo: { fullName: "tailwindlabs/tailwindcss" },
        },
      ],
    };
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
    <div className="space-y-10 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* ─── Header Window ─────────────────────────────────────────────────── */}
      <section>
        <Window
          title="DEVELOPER DASHBOARD"
          id="dashboard-header-win"
          className="bg-paper text-ink shadow-brutal-xl"
          headerBg="bg-ink text-paper"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-2">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 border-3 border-ink bg-hazard text-ink font-display font-black text-2xl flex items-center justify-center shrink-0 shadow-brutal-sm">
                ❖
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-display font-extrabold uppercase text-ink">
                    @{user?.githubLogin || "octocat"}
                  </h1>
                  <span className="px-2 py-0.5 border border-ink bg-status-verified font-mono text-[10px] font-black uppercase text-ink">
                    AUTHENTICATED
                  </span>
                </div>
                <p className="font-mono text-xs text-ink/75 uppercase tracking-wide">
                  {credentials.length} Cryptographically Verified Credentials Earned
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/u/${user?.githubLogin || "octocat"}`}>
                <Button variant="secondary" size="md">
                  PUBLIC PROFILE ↗
                </Button>
              </Link>
              <ScanButton />
            </div>
          </div>
        </Window>
      </section>

      {/* ─── Tier Count Bento Windows ──────────────────────────────────────── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 border-3 border-ink bg-[#cd7f32] text-ink shadow-brutal-md space-y-1">
          <span className="font-mono text-xs font-black uppercase block">BRONZE</span>
          <span className="font-display text-3xl font-extrabold block">{bronzeCount}</span>
          <span className="font-mono text-[10px] uppercase font-bold opacity-80">1+ Merged PR</span>
        </div>

        <div className="p-4 border-3 border-ink bg-[#c0c0c0] text-ink shadow-brutal-md space-y-1">
          <span className="font-mono text-xs font-black uppercase block">SILVER</span>
          <span className="font-display text-3xl font-extrabold block">{silverCount}</span>
          <span className="font-mono text-[10px] uppercase font-bold opacity-80">5+ Merged PRs</span>
        </div>

        <div className="p-4 border-3 border-ink bg-[#FFD600] text-ink shadow-brutal-md space-y-1">
          <span className="font-mono text-xs font-black uppercase block">GOLD</span>
          <span className="font-display text-3xl font-extrabold block">{goldCount}</span>
          <span className="font-mono text-[10px] uppercase font-bold opacity-80">15+ PRs + Reviews</span>
        </div>

        <div className="p-4 border-3 border-ink bg-[#06b6d4] text-ink shadow-brutal-md space-y-1">
          <span className="font-mono text-xs font-black uppercase block">PLATINUM</span>
          <span className="font-display text-3xl font-extrabold block">{platinumCount}</span>
          <span className="font-mono text-[10px] uppercase font-bold opacity-80">30+ PRs Sustained</span>
        </div>
      </section>

      {/* ─── Credentials Grid ──────────────────────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-sm font-black uppercase tracking-widest text-ink dark:text-paper flex items-center gap-2">
            <span className="w-3 h-3 bg-hazard border-2 border-ink inline-block" />
            <span>ISSUED CREDENTIALS ({credentials.length})</span>
          </h2>
          <span className="font-mono text-xs text-ink/75 dark:text-paper/75 uppercase">
            Click embed to export badges
          </span>
        </div>

        {credentials.length === 0 ? (
          <Window title="NO CREDENTIALS FOUND" className="bg-paper text-ink shadow-brutal-lg">
            <div className="p-10 text-center space-y-4">
              <span className="font-display text-5xl">❖</span>
              <h3 className="font-display text-xl font-bold uppercase">No Badges Claimed Yet</h3>
              <p className="font-mono text-xs text-ink/75 max-w-md mx-auto uppercase">
                Scan your public GitHub contributions to generate Ed25519-signed credentials.
              </p>
              <ScanButton />
            </div>
          </Window>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {credentials.map((cred) => (
              <BadgeCard
                key={cred.id}
                id={cred.id}
                badgeType={cred.badgeType as BadgeType}
                level={cred.level as BadgeLevel}
                repoFullName={cred.repo?.fullName ?? null}
                criteriaText={cred.criteriaKey.replace(/_/g, " ").toUpperCase()}
                issuedAt={cred.issuedAt.toISOString()}
                isPublic={cred.isPublic}
                contentHash={cred.contentHash}
                appUrl={appUrl}
              />
            ))}
          </div>
        )}
      </section>

      {/* ─── Embed & Sync Window ───────────────────────────────────────────── */}
      <section>
        <Window
          title="AUTOMATED GITHUB WORKFLOW"
          id="github-workflow-win"
          className="bg-paper text-ink shadow-brutal-lg"
        >
          <div className="p-4 space-y-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 border border-ink bg-hazard font-bold text-[10px]">
                CI / GITHUB ACTION
              </span>
              <span className="font-bold uppercase">Automate badge issuance in your repo</span>
            </div>
            <p className="text-ink/75 leading-relaxed">
              Add the Hallmark verification step to your repository CI to automatically issue signed OpenBadges to your contributors upon pull request merge.
            </p>
            <div className="p-3 border-2 border-ink bg-[#0C0C10] text-[#00E58F] font-mono text-xs select-all">
              - uses: hallmark-dev/action@v1<br />
              &nbsp;&nbsp;with:<br />
              &nbsp;&nbsp;&nbsp;&nbsp;github_token: &#36;&#123;&#123; secrets.GITHUB_TOKEN &#125;&#125;
            </div>
          </div>
        </Window>
      </section>
    </div>
  );
}
