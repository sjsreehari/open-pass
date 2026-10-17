import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import db from "@/lib/db";
import { BadgeImage } from "@/components/badges/BadgeImage";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";
import { Ribbon } from "@/components/ui/Ribbon";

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

  let user: any = null;
  try {
    user = await db.user.findFirst({
      where: { githubLogin: { equals: login, mode: "insensitive" } },
      include: {
        credentials: {
          where: { isPublic: true, revokedAt: null },
          include: { repo: true },
          orderBy: { issuedAt: "desc" },
        },
      },
    });
  } catch {
    // Database offline
  }

  if (!user && (login === "octocat" || login === "demo")) {
    user = {
      githubLogin: "octocat",
      name: "The Octocat",
      avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
      credentials: [
        {
          id: "octo-react-gold",
          level: "gold",
          badgeType: "contributor",
          issuedAt: new Date("2026-03-12"),
          criteriaKey: "contributor_gold",
          repo: { fullName: "facebook/react" },
        },
        {
          id: "octo-next-plat",
          level: "platinum",
          badgeType: "contributor",
          issuedAt: new Date("2026-02-18"),
          criteriaKey: "contributor_platinum",
          repo: { fullName: "vercel/next.js" },
        },
        {
          id: "octo-tw-silver",
          level: "silver",
          badgeType: "contributor",
          issuedAt: new Date("2026-01-10"),
          criteriaKey: "contributor_silver",
          repo: { fullName: "tailwindlabs/tailwindcss" },
        },
      ],
    };
  }

  if (!user) {
    notFound();
  }

  interface ProfileCredential {
    id: string;
    level: string;
    badgeType: string;
    issuedAt: Date;
    criteriaKey: string;
    repo?: { fullName: string } | null;
  }

  const credentials = (user.credentials ?? []) as ProfileCredential[];

  return (
    <div className="space-y-10 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* ─── Profile Header Window ─────────────────────────────────────────── */}
      <section>
        <Window
          title="PUBLIC CONTRIBUTOR PROFILE"
          id="user-profile-header-win"
          className="bg-paper text-ink shadow-brutal-xl"
          headerBg="bg-ink text-paper"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-2">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 border-3 border-ink bg-hazard text-ink font-display font-black text-3xl flex items-center justify-center shrink-0 shadow-brutal-sm">
                ❖
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-4xl font-display font-extrabold uppercase text-ink">
                    @{user.githubLogin}
                  </h1>
                  <span className="px-2 py-0.5 border border-ink bg-status-verified font-mono text-[10px] font-black uppercase text-ink">
                    VERIFIED CONTRIBUTOR
                  </span>
                </div>
                <p className="font-mono text-xs text-ink/75 uppercase tracking-wide">
                  {credentials.length} Cryptographically Verifiable Badges Earned
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`https://github.com/${user.githubLogin}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="secondary" size="md">
                  GITHUB PROFILE ↗
                </Button>
              </a>
              <Link href="/dashboard">
                <Button variant="hazard" size="md">
                  CLAIM YOUR BADGE →
                </Button>
              </Link>
            </div>
          </div>
        </Window>
      </section>

      {/* ─── Badges Showcase Grid ──────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="font-mono text-sm font-black uppercase tracking-widest text-ink dark:text-paper flex items-center gap-2">
          <span className="w-3 h-3 bg-hazard border-2 border-ink inline-block" />
          <span>VERIFIED BADGES &amp; ACHIEVEMENTS ({credentials.length})</span>
        </h2>

        {credentials.length === 0 ? (
          <Window title="NO PUBLIC BADGES" className="bg-paper text-ink shadow-brutal-lg">
            <div className="p-8 text-center space-y-2 font-mono text-xs">
              <p className="font-bold uppercase">No public badges to display.</p>
              <p className="text-ink/70">
                This contributor hasn&apos;t published badges yet.
              </p>
            </div>
          </Window>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {credentials.map((c) => (
              <div
                key={c.id}
                className="border-3 border-ink bg-paper text-ink shadow-brutal-lg flex flex-col justify-between overflow-hidden"
              >
                <div className="p-3 border-b-3 border-ink bg-white flex items-center justify-between font-mono text-xs">
                  <span className="font-black uppercase text-[10px] px-2 py-0.5 border border-ink bg-hazard">
                    {c.level}
                  </span>
                  <span className="font-bold text-ink truncate max-w-[140px]">
                    {c.repo?.fullName ?? c.badgeType}
                  </span>
                </div>

                <div className="p-6 flex flex-col items-center text-center space-y-3">
                  <BadgeImage id={c.id} tier={c.level} size={110} />
                  <div>
                    <h3 className="font-mono text-sm font-black uppercase text-ink">
                      {c.level} {c.badgeType}
                    </h3>
                    <p className="font-mono text-[11px] text-ink/75 truncate max-w-[200px]">
                      {c.repo?.fullName || "Open Source"}
                    </p>
                  </div>
                </div>

                <div className="p-3 border-t-3 border-ink bg-paper">
                  <Link href={`/v/${c.id}`} className="w-full">
                    <Button variant="hazard" size="sm" className="w-full text-xs">
                      VERIFY SIGNATURE →
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
