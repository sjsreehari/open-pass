/* eslint-disable @next/next/no-img-element -- pre-sized render */
import Link from "@/components/Link";
import { Faq } from "@/components/guide/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/SiteChrome";
import { CLASS_LIST, FAQ, RULES } from "@/lib/guide";
import { crumbs, faqGraph, pageMeta } from "@/lib/seo";
import { LEVELS } from "@/lib/work";
import { inLang } from "@/lib/lang";
import { pageT } from "@/lib/words";

// one page for each language, made ahead of time
export const dynamicParams = false;
export { everyLang as generateStaticParams } from "@/lib/words";

type Props = { params: Promise<{ lang: string }> };

const path = "/how-it-works";
export const generateMetadata = async ({ params }: Props) => {
  const t = await pageT(params);
  return pageMeta({
    t,
    title: t("How it works: what counts and how it is checked"),
    description: t("Which pull requests earn a stamp, how visas and badges grow, where the numbers come from, and how anyone can check that a stamp is real."),
    path,
  });
};

const h2 = "text-[clamp(1.8rem,3.2vw,2.7rem)] leading-[1.05] text-balance";

export default async function HowItWorks({ params }: Props) {
  const t = await pageT(params), faq = FAQ.map(({ q, a }) => ({ q: t(q), a: t(a) }));
  return (
    <Shell>
      <JsonLd graph={[crumbs(t("How it works"), inLang(t.lang, path)), faqGraph(faq)]} />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-8">
        <div className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-2">
          <div>
            <h1 className="text-[clamp(2.4rem,5vw,4rem)] leading-[0.96] text-balance">{t("How a merge becomes a stamp")}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">{t("When a project you don't own merges your pull request, it gives you a visa, and the kind of work you did becomes a stamp. The passport is made from GitHub's public record when someone opens it.")}</p>
          </div>
          <img src="/art/open.webp" alt={t("An open passport with a visa on one page and four project stamps on the other")} width={1600} height={1200} className="h-auto w-full" />
        </div>

        <section className="mt-20">
          <h2 className={h2}>{t("What counts")}</h2>
          <dl className="mt-6 grid gap-x-12 border-t border-line sm:grid-cols-2">
            {RULES.map((r) => (
              <div key={r.name} className="border-b border-line py-5">
                <dt className="text-lg font-bold">{t(r.name)}</dt>
                <dd className="mt-0.5 leading-relaxed text-ink-soft">{t(r.text)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-20 grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <div>
            <h2 className={h2}>{t("Visas grow with trust")}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-soft">{t("One visa for each project. More merges there give it a higher class.")}</p>
            <ul className="mt-5 border-t border-line">
              {CLASS_LIST.map((c) => <li key={c.label} className="flex justify-between gap-6 border-b border-line py-3 text-lg"><strong>{t(c.label)}</strong><span className="text-ink-soft">{t(c.meaning)}</span></li>)}
            </ul>
          </div>
          <div>
            <h2 className={h2}>{t("Stamps grow with practice")}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-soft">{t("There are eight kinds of work: features, bug fixes, performance, security, docs, tests, refactoring, and build and CI work. Doing one again makes its stamp richer.")}</p>
            <ul className="mt-5 border-t border-line">
              {Object.values(LEVELS).map((l) => <li key={l.numeral} className="flex justify-between gap-6 border-b border-line py-3 text-lg"><strong>{l.min === 1 ? t("First merge") : t("{n} merges", { n: l.min })}</strong><span className="text-right text-ink-soft">{t(l.finish)}</span></li>)}
            </ul>
          </div>
        </section>

        <section className="mt-20">
          <h2 className={`${h2} mb-8`}>{t("Questions")}</h2>
          <Faq list={faq} />
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/readme-badges" className="btn">{t("Get a README badge")}</Link>
            <Link href="/verify" className="btn-quiet">{t("Check a stamp")}</Link>
          </div>
        </section>
      </main>
    </Shell>
  );
}
