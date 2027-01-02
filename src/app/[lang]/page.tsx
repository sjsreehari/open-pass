/* eslint-disable @next/next/no-img-element -- generated SVGs and pre-sized renders */
import Link from "@/components/Link";
import { type CSSProperties } from "react";
import { JsonLd } from "@/components/JsonLd";
import { pageMeta, siteGraph } from "@/lib/seo";
import { CustomsSlip } from "@/components/landing/CustomsSlip";
import { Featured } from "@/components/landing/Featured";
import { Hero } from "@/components/landing/Hero";
import { SoFar } from "@/components/landing/SoFar";
import { Steps } from "@/components/landing/Steps";
import { InView } from "@/components/motion";
import { Shell } from "@/components/SiteChrome";
import { UsernameForm } from "@/components/UsernameForm";
import { ART } from "@/lib/config";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { msg } from "@/lib/lang";
import { pageT } from "@/lib/words";

// one page for each language, made ahead of time
export const dynamicParams = false;
export { everyLang as generateStaticParams } from "@/lib/words";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const t = await pageT(params);
  return pageMeta({
    t,
    title: t("Open source passport and GitHub README badges | Open Pass"),
    description: t("Turn the pull requests other projects merged into GitHub README badges, stamps and an open source passport. Free, no sign-in, for any GitHub username."),
    path: "/",
    whole: true,
  });
};

const h2 = "text-[clamp(2rem,3.9vw,3.3rem)] leading-[1.02] text-balance";
const lead = "mt-4 max-w-xl text-lg leading-relaxed text-ink-soft";
const wrap = "mx-auto max-w-6xl px-4 sm:px-8";

const PROJECTS = ["tidewater/tide", "lumen-org/lumen", "quill-js/quill-core", "orbital-labs/flightdeck", "fernwood/docs-kit"];
const BADGES: [string, string][] = [["merged", msg("Merged pull requests badge")], ["projects", msg("Projects helped badge")], ["top", msg("Top contributor badge")], ["years", msg("Years contributing badge")]];
const STORIES: [string, string][] = [["year", msg("Travel Back story with a sun made of every day of the year")], ["ticket", msg("Travel Back story with a ticket")], ["postcard", msg("Travel Back story with a postcard")], ["passport", msg("Travel Back story with the passport and 26 merged pull requests")], ["stamps", msg("Travel Back story with five stamps on an open passport")], ["highlight", msg("Travel Back story with a beetle for 12 bugs fixed")]];

export default async function Home({ params }: Props) {
  const t = await pageT(params);
  return (
    <Shell sound>
      <JsonLd graph={siteGraph()} />
      <main>
        <Hero />

        <SoFar t={t} />

        <section id="how" className="scroll-mt-6 border-b border-line bg-card py-20">
          <div className={wrap}>
            <h2 className={h2}>{t("As easy as 1, 2, 3")}</h2>
            <Steps t={t} />
            <p className="mt-10"><Link href="/how-it-works" className="link font-semibold">{t("See how it works")}</Link></p>
          </div>
        </section>

        <section className="py-24">
          <div className={`${wrap} grid items-start gap-x-20 gap-y-20 lg:grid-cols-2`}>
            <div>
              <h2 className={h2}>{t("Badges for your README")}</h2>
              <p className={lead}>{t("They count your merges, projects and years, and update on their own. Share them on LinkedIn and X too.")}</p>
              <div className="mt-8 grid max-w-md grid-cols-2 gap-6">
                {BADGES.map(([kind, name]) => <img key={kind} src={`/badge/demo/${kind}.svg?size=360&${ART}`} alt={t(name)} width={180} height={180} loading="lazy" className="h-auto w-full" />)}
              </div>
              <Link href="/readme-badges" className="btn mt-8">{t("Get a README badge")}</Link>
            </div>
            <div>
              <h2 className={h2}>{`Travel Back ${TRAVEL_YEAR}`}</h2>
              <p className={`${lead} mb-8`}>{t("Your GitHub Wrapped, as a trip. Every project that merged your code is a stop, with pictures to post all the way.")}</p>
              <div className="story-row">
                {STORIES.map(([piece, name]) => <img key={piece} src={`/art/story-${piece}.webp`} alt={t(name)} width={480} height={853} loading="lazy" />)}
              </div>
              <Link href="/travel-back" className="link mt-8 inline-block font-semibold">{t("Travel back through your year")}</Link>
            </div>
          </div>
        </section>

        <section id="featured" className="scroll-mt-6 overflow-x-clip border-t border-line py-24">
          <div className={wrap}>
            <h2 className={h2}>{t("Look inside someone else's")}</h2>
            <p className={`${lead} mb-8`}>{t("Real passports of people whose code you probably run.")}</p>
            <Featured t={t} />
          </div>
        </section>

        <section id="trust" className="scroll-mt-6 border-t border-line bg-card py-24">
          <div className={`${wrap} grid items-center gap-x-16 gap-y-14 lg:grid-cols-2`}>
            <div>
              <h2 className={h2}>{t("Nobody can stamp their own passport")}</h2>
              <p className={lead}>
                {t("Merges into your own repositories never count, and neither does approving yourself in a small project. We read GitHub's public record, sign it, and publish the key, so you don't have to take our word for it.")}
              </p>
              <p className="mt-6"><Link href="/verify" className="link font-semibold">{t("Check a stamp or a pull request")}</Link></p>
            </div>
            <div className="receipt-wrap"><CustomsSlip /></div>
          </div>
        </section>

        <section id="maintainers" className="scroll-mt-6 overflow-x-clip border-t border-line py-24">
          <div className={wrap}>
            <h2 className={h2}>{t("Your project, your stamp")}</h2>
            <p className={lead}>{t("Here is the same bug fix, stamped by five projects. Pick your inks, crest, shapes and words, then commit one file to your repository.")}</p>
            <InView className="stamp-row">
              {PROJECTS.map((r, i) => (
                <img key={r} src={`/press/stamp.svg?repo=${r}&kind=fix&count=${[11, 4, 24, 11, 4][i]}`} alt={t("Bug fix stamp designed by {repo}", { repo: r })} loading="lazy" className="strike-seen loose-ink aspect-square w-full" style={{ "--d": `${0.1 + i * 0.1}s` } as CSSProperties} />
              ))}
            </InView>
            <Link href="/studio" className="btn mt-10">{t("Design your stamps")}</Link>
          </div>
        </section>

        <section className="closing">
          <img src="/art/fan.webp" alt="" width={2000} height={1000} loading="lazy" />
          <div className="closing-words">
            <h2 className={h2}>{t("Yours is already filled in")}</h2>
            <p className="mt-4 mb-8 max-w-xl text-lg leading-relaxed text-ink-soft">{t("No sign-up. If a project has merged your code, the stamps are waiting.")}</p>
            <UsernameForm />
          </div>
        </section>
      </main>
    </Shell>
  );
}
