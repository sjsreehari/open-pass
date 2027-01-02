import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { after } from "next/server";
/* eslint-disable @next/next/no-img-element -- generated badge SVGs */
import { KindGlyph } from "@/components/KindGlyph";
import { BadgeTray } from "@/components/passport/BadgePage";
import { Book } from "@/components/passport/Book";
import { FirstBadges } from "@/components/FirstBadges";
import { CheckMerges } from "@/components/passport/CheckMerges";
import { FirstStamp } from "@/components/passport/FirstStamp";
import { MakeYoursLink } from "@/components/passport/MakeYours";
import { buildPages, diplomaticSrc, proofUrl, stampSrc, visaSrc } from "@/components/passport/pages";
import { SinceLastVisit } from "@/components/passport/SinceLastVisit";
import { Heartbeat } from "@/components/LiveCount";
import { JsonLd } from "@/components/JsonLd";
import { ShareSheet } from "@/components/ShareSheet";
import { pageMeta } from "@/lib/seo";
import { Notice, Shell } from "@/components/SiteChrome";
import { UsernameForm } from "@/components/UsernameForm";
import type { Badge } from "@/lib/badge/achievements";
import { careerBadges } from "@/lib/badge/badges";
import { badgeSrc, careerReadme } from "@/lib/badge/shelf";
import { appUrl, ART, isValidLogin } from "@/lib/config";
import { isDemo } from "@/lib/demo";
import { opened } from "@/lib/community";
import { getDesign } from "@/lib/design/store";
import { loadPassport } from "@/lib/documents";
import { getActivity, getMaintained, getMerges, GitHubError } from "@/lib/github";
import { upkeepStep } from "@/lib/maintainer";
import { compact } from "@/lib/passport";
import { record } from "@/lib/share";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { PLANE } from "@/lib/travel/world";
import { did, KIND_INFO, LEVELS } from "@/lib/work";
import { lower, upper } from "@/lib/lang";
import { pageT } from "@/lib/words";

type Props = { params: Promise<{ lang: string; login: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { login: asked } = await params, t = await pageT(params);
  if (!isValidLogin(asked)) return {};
  const p = await loadPassport(asked).catch(() => null);
  const login = p?.profile.login ?? asked, name = p?.profile.name;
  return pageMeta({
    t,
    title: t("{who}: open source passport", { who: name ? `${name} (@${login})` : `@${login}` }),
    description: p?.visas.length
      ? t("{record}. Including {projects}. See the visas, stamps and badges, each checked against GitHub.", { record: record(p, t), projects: t.list(p.visas.slice(0, 3).map((v) => v.repo)) })
      : t("@{login}'s open source passport: visas and stamps from the projects that merged their code.", { login }),
    path: `/@${login}`,
    image: `/og/passport/${login}`,
    // an empty or made-up passport is no use to anyone searching
    index: !!p?.visas.length && !isDemo(login),
  });
}

export default async function PassportPage({ params }: Props) {
  const { login: asked } = await params, t = await pageT(params);
  if (!isValidLogin(asked)) notFound();

  let p;
  try {
    p = await loadPassport(asked);
  } catch (e) {
    const known = e instanceof GitHubError;
    const missing = known && e.code === "not_found";
    return (
      <Shell>
        <Notice title={missing ? t("There's no @{login} on GitHub", { login: asked }) : t("We couldn't read GitHub")} body={missing ? t("Check the spelling and try again.") : known ? t(e.message) : t("Try again in a minute.")}>
          <UsernameForm size="md" />
        </Notice>
      </Shell>
    );
  }
  const read = p;
  if (!isDemo(asked)) after(() => opened(read));

  const { login, name } = p.profile;
  const fresh = !p.visas.length;
  const [designs, badges, english, work, year, { readAt }] = await Promise.all([
    Promise.all(p.visas.map(async (v) => [v.repo, await getDesign(v.repo, v.ownerAvatar)] as const)).then((l) => new Map(l)),
    careerBadges(login, t).catch((): Badge[] => []),
    // code for a README is in English, whoever copies it
    careerBadges(login).catch((): Badge[] => []),
    // for people who run projects of their own; everyone else has no such page
    getMaintained(login).then((w) => (upkeepStep(w) < 0 ? null : w), () => null),
    // nothing to count yet, so show the year they did have; the page does without if GitHub won't say
    fresh ? getActivity(login, TRAVEL_YEAR).catch(() => null) : null,
    // the passport was made from this same answer
    getMerges(asked),
  ]);
  const share = { image: `/share/${login}/passport`, url: `${appUrl()}/@${login}`, text: t("{record}. Here's my open source passport:", { record: record(p, t) }), name: `${login}-passport` };
  const art = [...p.visas.slice(0, 8).flatMap((v) => [visaSrc(login, v), ...v.work.slice(0, 2).map((w) => stampSrc(login, v.repo, w))]), ...(work ? [diplomaticSrc(login, work)] : [])].slice(0, 18);
  const earned = badges.filter((b) => b.earned), more = badges.filter((b) => !b.earned);

  return (
    <Shell over sound>
      {!isDemo(login) && (
        <JsonLd graph={[{
          "@type": "ProfilePage",
          url: `${appUrl()}/@${login}`,
          mainEntity: { "@type": "Person", name: name ?? login, alternateName: login, identifier: login, image: p.profile.avatarUrl, url: `https://github.com/${login}`, sameAs: [`https://github.com/${login}`] },
        }]} />
      )}
      <main>
        <Heartbeat />
        <h1 className="sr-only">{t("{who}'s open source passport", { who: name ?? `@${login}` })}</h1>
        {/* the passport itself comes first, on the same desk as the home page */}
        <div className="tabletop">
          <div className="relative overflow-x-clip px-4 pb-4">
            {/* badges is empty when GitHub didn't answer, which isn't the same as having none */}
            {!isDemo(login) && <SinceLastVisit login={login} stamps={p.visas.reduce((n, v) => n + v.work.length, 0)} badges={badges.length ? earned.length : null} merges={p.total} />}
            <Book id={login} pages={buildPages(t, p, designs, earned, careerReadme(appUrl(), login, english.filter((b) => b.earned)), year, work)} start={2} art={art} tray={earned.length > 0 && <BadgeTray login={login} badges={earned} />} />
          </div>
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-8">
            <p className="display text-[clamp(1.9rem,3.4vw,2.7rem)] leading-tight">{name ?? `@${login}`}</p>
            <p className="mt-1.5 text-[17px] leading-relaxed text-[#c3cbd6]">
              {p.merges > 0 ? t("{record}. Mostly {kinds}.", { record: record(p, t), kinds: t.list(p.kinds.slice(0, 3).map((k) => lower(t(KIND_INFO[k.kind].label), t.lang))) }) : record(p, t)}
            </p>
            {isDemo(login) && <p className="mt-1.5 text-[15px] text-[#cdb0ff]">{t("This is a sample. Its projects are made up.")}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3 empty:hidden">
              {p.merges > 0 && <ShareSheet item={share} label={t("Share passport")} className="btn" />}
              {(!fresh || year) && (
                <Link href={`/@${login}/travel-back`} className={fresh ? "btn" : "btn-quiet !text-white"}>
                  <svg viewBox="-13 -12 30 24" className="size-4" aria-hidden><path d={PLANE} fill="currentColor" /></svg>
                  {`Travel Back ${TRAVEL_YEAR}`}
                </Link>
              )}
              {/* badges for issues and reviews can come before the first stamp */}
              {!fresh ? <Link href={`/@${login}/embed`} className="btn-quiet !text-white">{t("Add to README")}</Link> : earned.length > 0 && <Link href={`/@${login}/badges`} className="btn-quiet !text-white">{t("See the badges")}</Link>}
            </div>
            {!isDemo(login) && <CheckMerges login={login} merges={p.total} readAt={readAt} />}
            <MakeYoursLink login={login} />
          </div>
        </div>

        {fresh && <FirstStamp login={login} contributions={year?.total ?? 0} />}

        {earned.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-8" aria-labelledby="got">
            <h2 id="got" className="text-3xl">{t.n(earned.length, "{who} got this badge", "{who} got these {n} badges", { who: name ? name.split(" ")[0] : `@${login}` })}</h2>
            <p className="mt-2 text-ink-soft">{t("Counted from GitHub across every project. Each one can go on a README, LinkedIn or a story.")}</p>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {earned.map((b) => (
                <li key={b.kind} className="flex flex-col items-center text-center">
                  <Link href={`/@${login}/badges?badge=${b.kind}`} className="block transition hover:-translate-y-1" aria-label={t("{sentence}. Open this badge", { sentence: upper(b.sentence) })}>
                    <img src={badgeSrc(login, b)} alt={upper(b.sentence)} width={180} height={180} loading="lazy" className="h-auto w-[min(180px,40vw)]" />
                  </Link>
                  <p className="mt-2 font-bold">{b.title}</p>
                  <p className={`text-sm text-ink-soft ${b.crew ? "" : "capitalize"}`}>{b.crew?.rank ?? t(upper(b.level))}</p>
                  <div className="mt-3">
                    <ShareSheet label={t("Share")} className="cursor-pointer rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-ink ring-1 ring-[#ccd0e0] transition hover:ring-cover"
                      item={{ image: `/share/${login}/career/${b.kind}`, url: `${appUrl()}/@${login}/badges?badge=${b.kind}`, text: b.crew && !b.crew.number ? `${b.sentence}:` : t("{sentence}. Checked against GitHub:", { sentence: upper(b.sentence) }), name: `${login}-${b.kind}-badge` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* with nothing to show yet, the easiest three come first and the rest are on the badge page */}
        {!earned.length && badges.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-20 pb-20 sm:px-8" aria-labelledby="easiest">
            <h2 id="easiest" className="text-3xl">{t("Three ways to a first badge")}</h2>
            <p className="mt-2 mb-8 text-ink-soft">{t("Any one of these gets you the first. It shows up here by itself.")}</p>
            <FirstBadges />
            <p className="mt-8 sm:text-center"><Link href={`/@${login}/badges`} className="font-semibold underline underline-offset-4">{t("See every badge")}</Link></p>
          </section>
        )}

        {earned.length > 0 && more.length > 0 && (
          <details className={`group mx-auto mt-12 max-w-6xl px-4 sm:px-8 ${fresh ? "pb-20" : ""}`}>
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-ink ring-1 ring-[#ccd0e0] transition hover:ring-cover [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">{t.n(more.length, "Show {n} more badge to earn", "Show {n} more badges to earn")}</span>
              <span className="hidden group-open:inline">{t("Hide badges to earn")}</span>
            </summary>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {more.map((b) => (
                <li key={b.kind} className="flex flex-col items-center text-center">
                  <img src={`/badge/${login}/${b.kind}.svg?size=360&still=1&${ART}`} alt={t("{title}, not earned yet", { title: b.title })} width={180} height={180} loading="lazy" className="h-auto w-[min(180px,40vw)]" />
                  <p className="mt-2 font-bold">{b.title}</p>
                  <p className="max-w-[16rem] text-sm text-ink-soft">{b.how}</p>
                </li>
              ))}
            </ul>
          </details>
        )}

        {p.visas.length > 0 && (
          <details className="group mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-8">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border-y border-line py-5 [&::-webkit-details-marker]:hidden">
              <h2 className="text-2xl">{t("Every project, with the evidence ({n})", { n: p.visas.length })}</h2>
              <span className="shrink-0 rounded-xl bg-white px-4 py-2 font-semibold text-ink ring-1 ring-[#ccd0e0]"><span className="group-open:hidden">{t("Show details")}</span><span className="hidden group-open:inline">{t("Hide details")}</span></span>
            </summary>
            <ul className="mt-6 divide-y divide-line border-y border-line bg-white/50">
              {p.visas.map((v) => {
                const d = designs.get(v.repo)!;
                const dates = v.pulls.length === 1 ? t.day(v.firstMergedAt) : t("{from} to {until}", { from: t.day(v.firstMergedAt), until: t.day(v.pulls[0].mergedAt) });
                return (
                  <li key={v.repo} className="grid items-center gap-x-8 gap-y-4 px-3 py-6 sm:px-5 lg:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Link href={proofUrl(login, v.repo)} className="text-xl font-bold break-all hover:underline" style={{ color: d.inks[0] }}>
                          {v.repo}
                        </Link>
                        <span className="rounded-full px-2.5 py-0.5 text-[13px] font-semibold text-white" style={{ background: d.inks[0] }}>
                          {t(d.classes[v.tier])}
                        </span>
                      </div>
                      <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-ink">
                        {`${upper(t.list(v.work.map((w) => did(t, w.kind, w.count))))}.`}
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">{[v.stars ? t("{n} stars", { n: compact(v.stars) }) : null, v.language, dates].filter(Boolean).join(", ")}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 lg:max-w-[440px] lg:justify-end">
                      {v.work.map((w) => (
                        <Link
                          key={w.kind}
                          href={proofUrl(login, v.repo, w.kind)}
                          title={t("{name}, level {numeral}", { name: t(d.stamps[w.kind].name), numeral: LEVELS[w.level].numeral })}
                          className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-sm font-semibold ring-1 ring-line transition hover:ring-cover"
                        >
                          <KindGlyph kind={w.kind} className="size-3.5" />
                          {t(KIND_INFO[w.kind].label)}
                          <span className="text-ink-soft">{w.count}</span>
                        </Link>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          </details>
        )}
      </main>
    </Shell>
  );
}
