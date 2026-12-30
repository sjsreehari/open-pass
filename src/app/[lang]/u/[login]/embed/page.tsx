import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { EmbedStudio, type EmbedStamp } from "@/components/EmbedStudio";
import { Notice, Shell } from "@/components/SiteChrome";
import { forWhat } from "@/lib/badge/ranks";
import { appUrl, isValidLogin } from "@/lib/config";
import { getDesign } from "@/lib/design/store";
import { loadPassport } from "@/lib/documents";
import { GitHubError } from "@/lib/github";
import { LEVELS } from "@/lib/work";
import { upper } from "@/lib/lang";
import { pageT } from "@/lib/words";

type Props = { params: Promise<{ lang: string; login: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await pageT(params);
  return { title: t("README badges for @{login}", { login: (await params).login }), robots: { index: false, follow: true } };
}

export default async function EmbedPage({ params }: Props) {
  const { login: asked } = await params, t = await pageT(params);
  if (!isValidLogin(asked)) notFound();
  let p;
  try {
    p = await loadPassport(asked);
  } catch (e) {
    return <Shell><Notice title={t("We couldn't read GitHub")} body={e instanceof GitHubError ? t(e.message) : t("Try again in a minute.")} /></Shell>;
  }
  const { login } = p.profile;
  if (!p.visas.length) {
    return (
      <Shell>
        <Notice title={t("No stamps to embed yet")} body={t("Your first stamp appears after a project you don't own merges one of your pull requests.")}>
          <Link href={`/@${login}`} className="inline-block rounded-xl bg-cover px-5 py-3 font-semibold text-white">{t("Open the passport")}</Link>
        </Notice>
      </Shell>
    );
  }
  const stamps: EmbedStamp[] = (
    await Promise.all(
      p.visas.slice(0, 30).map(async (v) => {
        const d = await getDesign(v.repo, v.ownerAvatar);
        return v.work.map((w) => ({ repo: v.repo, kind: w.kind, name: t(d.stamps[w.kind].name), level: LEVELS[w.level].numeral, count: w.count, line: upper(forWhat(t, w.kind, w.count)) }));
      }),
    )
  ).flat();

  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:px-8">
        <h1 className="text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.03]">{t("Badges for your README")}</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
          {t("Pick the ones you're proud of and paste the code. Each one links to its evidence, and upgrades itself as more of your work gets merged.")}
        </p>
        <EmbedStudio login={login} base={appUrl()} stamps={stamps} />
        <p className="mt-10 text-ink-soft">
          {t("Want totals across every project, or something to share?")} <Link href={`/@${login}/badges`} className="font-semibold text-ink underline underline-offset-4">{t("Open your badge wall")}</Link>.
        </p>
      </main>
    </Shell>
  );
}
