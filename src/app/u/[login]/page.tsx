import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KindGlyph } from "@/components/KindGlyph";
import { Book } from "@/components/passport/Book";
import { buildPages, day, proofUrl } from "@/components/passport/pages";
import { ShareSheet } from "@/components/ShareSheet";
import { Notice, Shell } from "@/components/SiteChrome";
import { UsernameForm } from "@/components/UsernameForm";
import { appUrl, isValidLogin } from "@/lib/config";
import { coverStyle } from "@/lib/cover";
import { isDemo } from "@/lib/demo";
import { getDesign } from "@/lib/design/store";
import { loadPassport } from "@/lib/documents";
import { GitHubError } from "@/lib/github";
import { compact } from "@/lib/passport";
import { record } from "@/lib/share";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { PLANE } from "@/lib/travel/world";
import { KIND_INFO, LEVELS, listing } from "@/lib/work";

type Props = { params: Promise<{ login: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { login } = await params;
  if (!isValidLogin(login)) return {};
  const title = `@${login}'s open source passport`;
  const images = [`/og/passport/${login}`];
  return {
    title,
    description: "Visas and stamps from the projects that merged their code, checked against GitHub.",
    openGraph: { title, images },
    twitter: { card: "summary_large_image", title, images },
  };
}

export default async function PassportPage({ params }: Props) {
  const { login: asked } = await params;
  if (!isValidLogin(asked)) notFound();

  let p;
  try {
    p = await loadPassport(asked);
  } catch (e) {
    const known = e instanceof GitHubError;
    const missing = known && e.code === "not_found";
    return (
      <Shell>
        <Notice title={missing ? `There's no @${asked} on GitHub` : "We couldn't read GitHub"} body={missing ? "Check the spelling and try again." : known ? e.message : "Try again in a minute."}>
          <UsernameForm size="md" />
        </Notice>
      </Shell>
    );
  }

  const { login, name } = p.profile;
  const designs = new Map(await Promise.all(p.visas.map(async (v) => [v.repo, await getDesign(v.repo, v.ownerAvatar)] as const)));
  const { cloth } = coverStyle(login);
  const share = { image: `/share/${login}/passport`, url: `${appUrl()}/@${login}`, text: `${record(p)}. Here's my open source passport:`, name: `${login}-passport` };

  return (
    <Shell>
      <main>
        <div className="mx-auto max-w-6xl px-4 pt-1 sm:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <div className="max-w-2xl">
              <h1 className="text-[clamp(2rem,4.2vw,3rem)] leading-[1.02] font-extrabold tracking-[-0.02em]" style={{ color: cloth }}>
                {name ?? `@${login}`}
              </h1>
              <p className="mt-2 text-[17px] leading-relaxed text-ink-soft">
                {record(p)}
                {p.merges > 0 && `. Mostly ${listing(p.kinds.slice(0, 3).map((k) => KIND_INFO[k.kind].label.toLowerCase()))}.`}
                {isDemo(login) && <span className="ml-1.5 rounded bg-[#ffe9a3] px-1.5 py-0.5 text-[15px] text-ink">Sample passport, made-up projects</span>}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={`/@${login}/travel-back`} className="flex items-center gap-2 rounded-xl bg-[linear-gradient(105deg,#2a2f7d,#8b4590_55%,#d9594f)] px-5 py-3 font-semibold text-white transition hover:brightness-115">
                <svg viewBox="-13 -12 30 24" className="size-4" aria-hidden><path d={PLANE} fill="currentColor" /></svg>
                {`Travel Back ${TRAVEL_YEAR}`}
              </Link>
              <Link href={`/@${login}/embed`} className="rounded-xl px-5 py-3 font-semibold text-white transition hover:brightness-125" style={{ background: cloth }}>
                Add to a README
              </Link>
              <Link href={`/@${login}/badges`} className="rounded-xl bg-white px-5 py-3 font-semibold text-ink ring-1 ring-[#ccd0e0] transition hover:ring-cover">
                Badges
              </Link>
              {p.merges > 0 && <ShareSheet item={share} />}
            </div>
          </div>
        </div>
        <div className="overflow-x-clip px-4 pb-6">
          <Book id={login} pages={buildPages(p, designs)} start={2} />
        </div>

        {p.visas.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 pt-16 pb-24 sm:px-8" aria-labelledby="entries">
            <h2 id="entries" className="text-3xl font-extrabold tracking-[-0.02em]">Every project, with the evidence</h2>
            <ul className="mt-6 divide-y divide-line border-y border-line bg-white/50">
              {p.visas.map((v) => {
                const d = designs.get(v.repo)!;
                const dates = v.pulls.length === 1 ? day(v.firstMergedAt) : `${day(v.firstMergedAt)} to ${day(v.pulls[0].mergedAt)}`;
                return (
                  <li key={v.repo} className="grid items-center gap-x-8 gap-y-4 px-3 py-6 sm:px-5 lg:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Link href={proofUrl(login, v.repo)} className="text-xl font-bold break-all hover:underline" style={{ color: d.inks[0] }}>
                          {v.repo}
                        </Link>
                        <span className="rounded-full px-2.5 py-0.5 text-[13px] font-semibold text-white" style={{ background: d.inks[0] }}>
                          {d.classes[v.tier]}
                        </span>
                      </div>
                      <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-ink">
                        {`${listing(v.work.map((w) => KIND_INFO[w.kind].did(w.count)))}.`.replace(/^./, (c) => c.toUpperCase())}
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">{[v.stars ? `${compact(v.stars)} stars` : null, v.language, dates].filter(Boolean).join(", ")}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 lg:max-w-[440px] lg:justify-end">
                      {v.work.map((w) => (
                        <Link
                          key={w.kind}
                          href={proofUrl(login, v.repo, w.kind)}
                          title={`${d.stamps[w.kind].name}, level ${LEVELS[w.level].numeral}`}
                          className="flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-sm font-semibold ring-1 ring-line transition hover:ring-cover"
                        >
                          <KindGlyph kind={w.kind} className="size-3.5" />
                          {KIND_INFO[w.kind].label}
                          <span className="text-ink-soft">{w.count}</span>
                        </Link>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-8"><ShareSheet item={share} label="Share this passport" /></div>
          </section>
        )}
      </main>
    </Shell>
  );
}
