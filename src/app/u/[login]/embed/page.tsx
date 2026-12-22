import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmbedStudio, type EmbedStamp } from "@/components/EmbedStudio";
import { Notice, Shell } from "@/components/SiteChrome";
import { FOR } from "@/lib/badge/ranks";
import { appUrl, isValidLogin } from "@/lib/config";
import { getDesign } from "@/lib/design/store";
import { loadPassport } from "@/lib/documents";
import { GitHubError } from "@/lib/github";
import { LEVELS } from "@/lib/work";

type Props = { params: Promise<{ login: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `README badges for @${(await params).login}`, robots: { index: false, follow: true } };
}

export default async function EmbedPage({ params }: Props) {
  const { login: asked } = await params;
  if (!isValidLogin(asked)) notFound();
  let p;
  try {
    p = await loadPassport(asked);
  } catch (e) {
    return <Shell><Notice title="We couldn't read GitHub" body={e instanceof GitHubError ? e.message : "Try again in a minute."} /></Shell>;
  }
  const { login } = p.profile;
  if (!p.visas.length) {
    return (
      <Shell>
        <Notice title="No stamps to embed yet" body="Your first stamp appears after a project you don't own merges one of your pull requests.">
          <Link href={`/@${login}`} className="inline-block rounded-xl bg-cover px-5 py-3 font-semibold text-white">Open the passport</Link>
        </Notice>
      </Shell>
    );
  }
  const stamps: EmbedStamp[] = (
    await Promise.all(
      p.visas.slice(0, 30).map(async (v) => {
        const d = await getDesign(v.repo, v.ownerAvatar);
        return v.work.map((w) => ({ repo: v.repo, kind: w.kind, name: d.stamps[w.kind].name, level: LEVELS[w.level].numeral, count: w.count, line: FOR[w.kind](w.count).replace(/^./, (c) => c.toUpperCase()) }));
      }),
    )
  ).flat();

  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:px-8">
        <h1 className="text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.03]">Badges for your README</h1>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Pick the ones you&apos;re proud of and paste the code. Each one links to its evidence, and upgrades itself as more of your work gets merged.
        </p>
        <EmbedStudio login={login} base={appUrl()} stamps={stamps} />
        <p className="mt-10 text-ink-soft">
          Want totals across every project, or something to share? <Link href={`/@${login}/badges`} className="font-semibold text-ink underline underline-offset-4">Open your badge wall</Link>.
        </p>
      </main>
    </Shell>
  );
}
