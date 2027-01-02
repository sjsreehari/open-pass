import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { BadgeWall, type WallBadge } from "@/components/badges/BadgeWall";
import { FirstBadges } from "@/components/FirstBadges";
import { proofUrl } from "@/components/passport/pages";
import { Notice, Shell } from "@/components/SiteChrome";
import { METALS } from "@/lib/badge/achievements";
import { careerBadges, projectBadges } from "@/lib/badge/badges";
import { forWhat, RANKS, type Rank } from "@/lib/badge/ranks";
import { badgeTitle, careerPage } from "@/lib/badge/shelf";
import { appUrl, isValidLogin } from "@/lib/config";
import { isDemo } from "@/lib/demo";
import { FIRST_ISSUES } from "@/lib/guide";
import { loadPassport } from "@/lib/documents";
import { GitHubError } from "@/lib/github";
import { pageMeta } from "@/lib/seo";
import { lower, upper } from "@/lib/lang";
import { pageT } from "@/lib/words";

type Props = { params: Promise<{ lang: string; login: string }>; searchParams: Promise<{ badge?: string | string[] }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { login } = await params, t = await pageT(params);
  const { badge } = await searchParams;
  if (!isValidLogin(login)) return {};
  const kind = typeof badge === "string" && /^[a-z]{2,12}$/.test(badge) ? badge : "all";
  const p = await loadPassport(login).catch(() => null);
  return pageMeta({
    t,
    title: t("@{login}'s open source badges", { login }),
    description: t("GitHub README badges @{login} earned from projects that merged their code. Every number is checked against GitHub.", { login }),
    path: `/@${p?.profile.login ?? login}/badges`,
    image: `/og/badge/${login}/${kind}`,
    index: !!p?.visas.length && !isDemo(login),
  });
}

export default async function BadgesPage({ params, searchParams }: Props) {
  const { login: asked } = await params, t = await pageT(params);
  const { badge } = await searchParams;
  if (!isValidLogin(asked)) notFound();

  let p, projects, career;
  try {
    p = await loadPassport(asked);
    [projects, career] = await Promise.all([projectBadges(p), careerBadges(asked, t)]);
  } catch (e) {
    const known = e instanceof GitHubError;
    return (
      <Shell>
        <Notice title={known && e.code === "not_found" ? t("There's no @{login} on GitHub", { login: asked }) : t("We couldn't read GitHub")} body={known && e.code !== "not_found" ? t(e.message) : t("Check the spelling, or try again in a minute.")} />
      </Shell>
    );
  }
  const { login } = p.profile;
  const any = projects.length > 0 || career.some((b) => b.earned);

  const metal = (r: Rank) => lower(t(RANKS[r].name), t.lang);

  const wall: WallBadge[] = [
    ...projects.map((b): WallBadge => ({
      id: `${b.repo}/${b.kind}`,
      src: `/badge/${login}/${b.repo}/${b.kind}`,
      share: `/share/${login}/badge/${b.repo}/${b.kind}`,
      page: proofUrl(login, b.repo, b.kind),
      group: b.repo,
      title: upper(forWhat(t, b.kind, b.count)),
      about: t("{name} badge from {repo}", { name: t(RANKS[b.rank].name), repo: b.repo }),
      rank: b.rank,
      earned: true,
      next: b.next && { progress: b.next.progress, need: t("Turns {metal} after {n} more", { metal: metal(b.next.rank), n: b.next.need }) },
      text: t("{what} in {repo}. You can check every pull request behind it:", { what: upper(forWhat(t, b.kind, b.count)), repo: b.repo }),
    })),
    ...career.map((b): WallBadge => ({
      id: b.kind,
      src: `/badge/${login}/${b.kind}`,
      share: `/share/${login}/career/${b.kind}`,
      page: careerPage(login, b.kind),
      group: b.crew ? t("Open Pass crew") : t("Across every project"),
      tag: b.crew?.rank,
      title: badgeTitle(b),
      about: b.how,
      rank: (METALS.indexOf(b.level) + 2) as Rank,
      earned: b.earned,
      next: b.next && { progress: b.next.progress, need: t(b.earned ? "Turns {metal} at {need}" : "Earned in {metal} at {need}", { metal: metal((METALS.indexOf(b.next.level) + 2) as Rank), need: b.next.need }) },
      text: b.crew && !b.crew.number ? t("{sentence}. My open source passport:", { sentence: b.sentence }) : t("{sentence}. Checked against GitHub on my open source passport.", { sentence: upper(b.sentence) }),
    })),
  ];
  // the totals come first, then each project in passport order, so the page reads like the book
  const order = new Map<string, number>([[t("Open Pass crew"), -2], [t("Across every project"), -1], ...p.visas.map((v, i) => [v.repo, i] as [string, number])]);
  wall.sort((a, b) => (order.get(a.group) ?? 1e6) - (order.get(b.group) ?? 1e6) || Number(b.earned) - Number(a.earned));

  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-2xl">
            <h1 className="text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.03]">{any ? t("@{login}'s badges", { login }) : t("No badges yet")}</h1>
            <p className="mt-3 text-lg leading-relaxed text-ink-soft">
              {any
                ? t("Your totals across open source come first, then a badge from each project. Put them in a README, or share them anywhere.")
                : t("Any one of these gets you the first. It shows up here by itself.")}
              {isDemo(login) && <span className="ml-1.5 rounded bg-[#ffe9a3] px-1.5 py-0.5 text-[15px] text-[#0d1117]">{t("Sample badges, made-up projects")}</span>}
            </p>
          </div>
          <Link href={`/@${login}`} className="font-semibold underline decoration-lilac decoration-2 underline-offset-4 hover:decoration-cover">{t("Back to the passport")}</Link>
        </div>
        {!any && (
          <section className="mb-16" aria-label={t("First badge")}>
            <FirstBadges />
            <div className="mt-8 sm:text-center"><a href={FIRST_ISSUES} target="_blank" rel="noopener noreferrer" className="btn">{t("Find a good first issue")}</a></div>
          </section>
        )}
        <BadgeWall login={login} base={appUrl()} badges={wall} initial={typeof badge === "string" ? badge : undefined} />
      </main>
    </Shell>
  );
}
