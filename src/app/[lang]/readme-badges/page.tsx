/* eslint-disable @next/next/no-img-element -- generated badge SVGs */
import Link from "@/components/Link";
import { BadgeMaker, PromptField } from "@/components/guide/BadgeMaker";
import { Faq } from "@/components/guide/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/SiteChrome";
import { appUrl, ART } from "@/lib/config";
import { CREW_RANKS } from "@/lib/crew";
import { BADGE_GUIDE, FAQ, METAL_NAMES } from "@/lib/guide";
import { UPKEEP } from "@/lib/maintainer";
import { compact } from "@/lib/passport";
import { article, crumbs, faqGraph, pageMeta, REPO_URL } from "@/lib/seo";
import { rich } from "@/components/Rich";
import { inLang, msg } from "@/lib/lang";
import { pageT } from "@/lib/words";

// one page for each language, made ahead of time
export const dynamicParams = false;
export { everyLang as generateStaticParams } from "@/lib/words";

type Props = { params: Promise<{ lang: string }> };

const path = "/readme-badges";
const title = msg("GitHub README badges for merged pull requests");
const description = msg("Free badges for your GitHub README that count the pull requests, projects and years behind your open source work. Paste one line. No token or workflow.");
export const generateMetadata = async ({ params }: Props) => {
  const t = await pageT(params);
  return pageMeta({ t, title: t(title), description: t(description), path, image: "/og/badge/demo/all" });
};

const ASKED = FAQ.slice(1, 8);
const h2 = "text-[clamp(1.8rem,3.2vw,2.7rem)] leading-[1.05] text-balance";
const lead = "mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft";

export default async function ReadmeBadges({ params }: Props) {
  const t = await pageT(params), here = inLang(t.lang, path), asked = ASKED.map(({ q, a }) => ({ q: t(q), a: t(a) }));
  return (
    <Shell>
      <JsonLd graph={[article(t(title), t(description), here), crumbs(t("README badges"), here), faqGraph(asked)]} />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <h1 className="text-[clamp(2.3rem,4.8vw,3.9rem)] leading-[0.98] text-balance">{t(title)}</h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">{t("Show the work other projects accepted. A badge is one picture with your username in its address, so there is no token, workflow or sign-up, and the number goes up on its own.")}</p>
            <ol className="mt-8 grid gap-3 text-lg">
              {[t("Type your username and pick a badge."), t("Copy the code."), t("Paste it into README.md and commit.")].map((s, i) => (
                <li key={s} className="flex items-baseline gap-4"><span className="display w-5 text-2xl text-accent">{i + 1}</span>{s}</li>
              ))}
            </ol>
            <p className="mt-8 text-ink-soft">{t("New to profile READMEs?")} <Link href="/github-profile-readme" className="link font-semibold text-ink">{t("Start with the guide")}</Link></p>
          </div>
          <BadgeMaker base={appUrl()} />
        </div>

        <section className="mt-24">
          <h2 className={h2}>{t("Eight badges, five metals")}</h2>
          <p className={lead}>{t("Each badge shows a real number. As it grows, the metal climbs from copper to aurora.")}</p>
          <div className="mt-8 overflow-x-auto">
            {/* on a phone each badge is a block, and the roles keep it a table for a screen reader */}
            <table role="table" className="metal-table">
              <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col" className="w-20"><span className="sr-only">{t("Picture")}</span></th><th role="columnheader" scope="col">{t("Badge")}</th>{METAL_NAMES.map((m) => <th key={m} role="columnheader" scope="col">{t(m)}</th>)}</tr></thead>
              <tbody role="rowgroup">
                {BADGE_GUIDE.map((b) => (
                  <tr key={b.kind} role="row">
                    <td role="cell"><img src={`/badge/demo/${b.kind}.svg?still=1&${ART}`} alt={t("Sample {name} badge", { name: t(b.name) })} width={64} height={64} loading="lazy" className="size-16" /></td>
                    <th role="rowheader" scope="row" className="max-w-xs"><span className="block text-lg font-bold">{t(b.name)}</span><span className="block text-[15px] font-normal text-ink-soft">{t(b.shows)}</span></th>
                    {b.steps.map((n, i) => <td key={n} role="cell" className="metal-step"><i aria-hidden>{t(METAL_NAMES[i])}</i>{b.kind === "top" && n > 1 ? t("top {n}", { n }) : b.kind === "landmark" ? t("{n} stars", { n: `${n / 1000}k` }) : b.step(n)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="maintainers" className="mt-24 scroll-mt-6">
          <h2 className={h2}>{t("For people who run projects")}</h2>
          <p className={lead}>{t("Reviewing and merging other people's work is open source too. Once five people have contributed to your own projects, you get this badge and a diplomatic visa in your passport.")}</p>
          <ol className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {UPKEEP.map((u) => (
              <li key={u.name} className="text-center">
                <img src={`/press/maintainer.svg?count=${u.people}&still=1&${ART}`} alt={t("Maintainer badge, {name}", { name: t(u.name) })} width={400} height={412} loading="lazy" className="h-auto w-full" />
                <p className="mt-1 font-bold">{t(u.name)}</p>
                <p className="text-[15px] text-ink-soft text-balance">{u.merges === null ? t("{n} contributors", { n: u.people }) : t("{people} contributors, {merges} merged PRs or {stars} stars", { people: u.people, merges: compact(u.merges), stars: compact(u.stars) })}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="crew" className="mt-24 scroll-mt-6">
          <h2 className={h2}>{t("Join the crew, get your wings")}</h2>
          <p className={lead}>{t("Open Pass is open source too. Get a pull request merged into it and you earn crew wings, with a crew number that is yours for life. They grow as you do.")}</p>
          <ol className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {CREW_RANKS.map((r) => (
              <li key={r.name} className="text-center">
                <img src={`/press/crew.svg?count=${r.min}&still=1&${ART}`} alt={t("{name} wings", { name: t(r.name) })} width={400} height={412} loading="lazy" className="h-auto w-full" />
                <p className="mt-1 font-bold">{t(r.name)}</p>
                <p className="text-[15px] text-ink-soft">{r.min === 1 ? t("First merge") : t("{n} merges", { n: r.min })}</p>
              </li>
            ))}
          </ol>
          <a href={`${REPO_URL}/issues`} className="btn mt-8">{t("Find something to fix")}</a>
        </section>

        <section className="mt-24 grid grid-cols-[minmax(0,1fr)] items-start gap-x-16 gap-y-6 lg:grid-cols-2">
          <div>
            <h2 className={h2}>{t("Using an AI assistant?")}</h2>
            <p className={lead}>{t("Paste this into ChatGPT, Claude, Copilot or Cursor. It reads the badges you have really earned and adds the right code, so it has nothing to make up.")}</p>
            <p className="mt-4 text-ink-soft">{rich(t("The details it needs are in {file}."), { file: <a href="/llms.txt" className="link font-semibold text-ink">llms.txt</a> })}</p>
          </div>
          <PromptField base={appUrl()} />
        </section>

        <section className="mt-24">
          <h2 className={`${h2} mb-8`}>{t("Questions about the badges")}</h2>
          <Faq list={asked} />
        </section>
      </main>
    </Shell>
  );
}
