import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeWall, type WallBadge } from "@/components/badges/BadgeWall";
import { proofUrl } from "@/components/passport/pages";
import { Notice, Shell } from "@/components/SiteChrome";
import { METALS } from "@/lib/badge/achievements";
import { careerBadges, projectBadges } from "@/lib/badge/badges";
import { FOR, RANKS, type Rank } from "@/lib/badge/ranks";
import { appUrl, isValidLogin } from "@/lib/config";
import { isDemo } from "@/lib/demo";
import { loadPassport } from "@/lib/documents";
import { GitHubError } from "@/lib/github";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ login: string }>; searchParams: Promise<{ badge?: string | string[] }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { login } = await params;
  const { badge } = await searchParams;
  if (!isValidLogin(login)) return {};
  const kind = typeof badge === "string" && /^[a-z]{2,12}$/.test(badge) ? badge : "all";
  const p = await loadPassport(login).catch(() => null);
  return pageMeta({
    title: `@${login}'s open source badges`,
    description: `GitHub README badges @${login} earned from projects that merged their code. Every number is checked against GitHub.`,
    path: `/@${p?.profile.login ?? login}/badges`,
    image: `/og/badge/${login}/${kind}`,
    index: !!p?.visas.length && !isDemo(login),
  });
}

const upper = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

export default async function BadgesPage({ params, searchParams }: Props) {
  const { login: asked } = await params;
  const { badge } = await searchParams;
  if (!isValidLogin(asked)) notFound();

  let p, projects, career;
  try {
    p = await loadPassport(asked);
    [projects, career] = await Promise.all([projectBadges(p), careerBadges(asked)]);
  } catch (e) {
    const known = e instanceof GitHubError;
    return (
      <Shell>
        <Notice title={known && e.code === "not_found" ? `There's no @${asked} on GitHub` : "We couldn't read GitHub"} body={known && e.code !== "not_found" ? e.message : "Check the spelling, or try again in a minute."} />
      </Shell>
    );
  }
  const { login } = p.profile;
  const any = projects.length > 0 || career.some((b) => b.earned);

  const wall: WallBadge[] = [
    ...projects.map((b): WallBadge => ({
      id: `${b.repo}/${b.kind}`,
      src: `/badge/${login}/${b.repo}/${b.kind}`,
      share: `/share/${login}/badge/${b.repo}/${b.kind}`,
      page: proofUrl(login, b.repo, b.kind),
      group: b.repo,
      title: upper(FOR[b.kind](b.count)),
      about: `${RANKS[b.rank].name} badge from ${b.repo}`,
      rank: b.rank,
      earned: true,
      next: b.next && { rank: b.next.rank, progress: b.next.progress, need: `after ${b.next.need} more` },
      text: `${upper(FOR[b.kind](b.count))} in ${b.repo}. You can check every pull request behind it:`,
    })),
    ...career.map((b): WallBadge => ({
      id: b.kind,
      src: `/badge/${login}/${b.kind}`,
      share: `/share/${login}/career/${b.kind}`,
      page: `/@${login}/badges?badge=${b.kind}`,
      group: b.crew ? "Open Pass crew" : "Across every project",
      tag: b.crew?.rank,
      title: b.crew ? b.sentence : b.earned ? `${b.value} ${b.kind === "landmark" || b.kind === "top" ? b.line : b.label}` : b.title,
      about: b.how,
      rank: (METALS.indexOf(b.level) + 2) as Rank,
      earned: b.earned,
      next: b.next && { rank: (METALS.indexOf(b.next.level) + 2) as Rank, progress: b.next.progress, need: `at ${b.next.need}` },
      text: b.crew && !b.crew.number ? `${b.sentence}. My open source passport:` : `${upper(b.sentence)}. Checked against GitHub on my open source passport.`,
    })),
  ];
  // the totals come first, then each project in passport order, so the page reads like the book
  const order = new Map<string, number>([["Open Pass crew", -2], ["Across every project", -1], ...p.visas.map((v, i) => [v.repo, i] as [string, number])]);
  wall.sort((a, b) => (order.get(a.group) ?? 1e6) - (order.get(b.group) ?? 1e6) || Number(b.earned) - Number(a.earned));

  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.03]">{any ? `@${login}'s badges` : "No badges yet"}</h1>
            <p className="mt-3 text-lg leading-relaxed text-ink-soft">
              {any
                ? "Your totals across open source come first, then a badge from each project. Put them in a README, or share them anywhere."
                : "The first one appears when a project you don't own merges your pull request."}
              {isDemo(login) && <span className="ml-1.5 rounded bg-[#ffe9a3] px-1.5 py-0.5 text-[15px] text-ink">Sample badges, made-up projects</span>}
            </p>
          </div>
          <Link href={`/@${login}`} className="font-semibold underline decoration-lilac decoration-2 underline-offset-4 hover:decoration-cover">Back to the passport</Link>
        </div>
        <BadgeWall login={login} base={appUrl()} badges={wall} initial={typeof badge === "string" ? badge : undefined} />
      </main>
    </Shell>
  );
}
