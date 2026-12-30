/* eslint-disable @next/next/no-img-element -- pre-sized render */
import Link from "@/components/Link";
import { Shell } from "@/components/SiteChrome";
import { VerifyForm } from "@/components/VerifyForm";
import { RULES } from "@/lib/guide";
import { pageMeta } from "@/lib/seo";
import { pageT } from "@/lib/words";

// one page for each language, made ahead of time
export const dynamicParams = false;
export { everyLang as generateStaticParams } from "@/lib/words";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const t = await pageT(params);
  return pageMeta({
    t,
    title: t("Verify an open source contribution"),
    description: t("Paste a badge or stamp link, a GitHub pull request or a username, and see whether the contribution is real and what it was for."),
    path: "/verify",
  });
};

export default async function VerifyPage({ params }: Props) {
  const t = await pageT(params);
  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-8">
        <div className="grid items-center gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h1 className="text-[clamp(2.4rem,5vw,4rem)] leading-[0.96] ">{t("Is this stamp real?")}</h1>
          <p className="mt-4 mb-8 max-w-lg text-lg leading-relaxed text-ink-soft">{t("Paste a link from someone's README, a pull request, or their GitHub username.")}</p>
          <VerifyForm />
          <p className="mt-1 text-ink-soft">{t("Nothing to paste?")} <Link href="/v/facebook/react/27513" className="font-semibold text-ink underline decoration-lilac decoration-2 underline-offset-4 hover:decoration-cover">{t("Check a real React pull request")}</Link></p>
        </div>
        <img src="/art/open.webp" alt={t("An open passport with a visa on one page and four stamps on the other")} width={1600} height={1200} className="order-first h-auto w-full rounded-2xl lg:order-none" />
        </div>
        <div className="mt-16">
          <h2 className="text-3xl">{t("What a stamp has to pass")}</h2>
          <dl className="mt-6 grid gap-x-12 border-t border-line sm:grid-cols-2">
            {RULES.map(({ name, text }) => (
              <div key={name} className="border-b border-line py-5">
                <dt className="text-lg font-bold">{t(name)}</dt>
                <dd className="mt-0.5 leading-relaxed text-ink-soft">{t(text)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </main>
    </Shell>
  );
}
