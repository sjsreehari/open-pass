"use client";

/* eslint-disable @next/next/no-img-element -- these are the exact images GitHub will load */
import { useState } from "react";
import { CopyField } from "@/components/CopyField";
import { Lean } from "@/components/motion";
import { ShareSheet } from "@/components/ShareSheet";
import { ART } from "@/lib/config";
import { RANK_LIST, RANKS, type Rank } from "@/lib/badge/ranks";
import { readmeTag } from "@/lib/badge/shelf";
import { useT } from "@/components/Words";

export type WallBadge = {
  id: string;
  /** /badge/ada/tidewater/tide/fix */
  src: string;
  /** /share/ada/badge/tidewater/tide/fix */
  share: string;
  /** where a click in a README lands */
  page: string;
  group: string;
  title: string;
  about: string;
  rank: Rank;
  /** said under the picture instead of the metal: "Captain" */
  tag?: string;
  earned: boolean;
  /** the next metal, and what it takes: "Turns gold after 3 more" */
  next: { need: string; progress: number } | null;
  text: string;
};

export function BadgeWall({ login, base, badges, initial }: { login: string; base: string; badges: WallBadge[]; initial?: string }) {
  const t = useT();
  const [id, setId] = useState(() => (badges.some((b) => b.id === initial) ? initial! : badges[0].id));
  const [readme, setReadme] = useState<string[]>([]);
  const b = badges.find((x) => x.id === id) ?? badges[0];
  const groups = [...new Set(badges.map((x) => x.group))];
  const row = readme.map((k) => badges.find((x) => x.id === k)!);
  const inRow = readme.includes(b.id);

  function pick(next: string) {
    setId(next);
    const u = new URL(window.location.href);
    u.searchParams.set("badge", next);
    window.history.replaceState(null, "", u);
  }

  return (
    <div className="grid grid-cols-1 items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_390px]">
      <aside className="min-w-0 lg:sticky lg:top-6 lg:order-2">
        <Lean className="badge-stage rounded-[22px] bg-[#0d1030] px-6 pt-6 pb-5 text-center text-white">
          <div className="badge-tilt mx-auto w-[min(280px,72%)]">
            <img key={b.id} src={`${b.src}.svg?size=560&${ART}`} alt={b.title} className={`strike w-full ${b.earned ? "" : "opacity-45 grayscale"}`} />
          </div>
          <h2 className="mt-4 text-3xl leading-tight text-balance">{b.title}</h2>
          <p className="mt-1.5 text-[15px] leading-snug text-[#c3c7e2] text-balance">{b.about}</p>
          {b.next && (
            <div className="mt-5 text-left">
              <div className="h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-white" style={{ width: `${Math.max(4, b.next.progress * 100)}%` }} /></div>
              <p className="mt-2 text-sm text-[#c3c7e2]">{b.next.need}</p>
            </div>
          )}
        </Lean>
        {b.earned ? (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <ShareSheet key={b.id} label={t("Share")} item={{ image: b.share, url: `${base}${b.page}`, text: b.text, name: `${login}-${b.id.replaceAll("/", "-")}` }} className="cursor-pointer rounded-xl bg-cover px-4 py-3 font-semibold text-white transition hover:bg-[#6930cd]" />
              <button type="button" aria-pressed={inRow} onClick={() => setReadme(inRow ? readme.filter((k) => k !== b.id) : [...readme, b.id])} className="cursor-pointer rounded-xl bg-white px-4 py-3 font-semibold ring-1 ring-[#ccd0e0] transition hover:ring-cover">
                {inRow ? t("Remove from README") : t("Add to README")}
              </button>
            </div>
            {row.length > 0 && (
              <div className="rounded-2xl border border-[#30363d] bg-[#0d1117] p-4">
                <p className="font-mono text-[13px] text-[#8b949e]">{login} / README.md</p>
                <div className="mt-3 flex flex-wrap gap-1">{row.map((x) => <img key={x.id} src={`${x.src}.svg?${ART}`} alt={x.title} className="w-[104px]" />)}</div>
              </div>
            )}
            <CopyField value={(row.length ? row : [b]).map((x) => readmeTag(base, x)).join("\n")} label={t("Copy")} />
            <p className="text-sm leading-relaxed text-ink-soft">{t("Paste this in any README. A click takes the reader to the proof, and the metal upgrades itself.")}</p>
          </div>
        ) : (
          <p className="mt-4 text-[15px] text-ink-soft">{t("It appears by itself once GitHub shows you've got there.")}</p>
        )}
      </aside>

      <div className="space-y-12 lg:order-1">
        {groups.map((g) => (
          <section key={g} aria-label={g}>
            <h2 className="border-b border-line pb-2.5 text-xl font-bold break-words">{g}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
              {badges.filter((x) => x.group === g).map((x) => (
                <li key={x.id}>
                  <button type="button" aria-pressed={x.id === b.id} onClick={() => pick(x.id)} className={`badge-pick block w-full cursor-pointer rounded-2xl p-2 transition ${x.id === b.id ? "bg-white shadow-[0_0_0_2px_var(--cover)]" : "hover:bg-white/70"}`}>
                    <img src={`${x.src}.svg?still=1&size=300&${ART}`} alt={x.title} loading="lazy" className={`w-full ${x.earned ? "" : "opacity-35 grayscale"}`} />
                    <span className="mt-1 block pb-1 text-center text-[13px] font-semibold text-ink-soft">{x.earned ? x.tag ?? t(RANKS[x.rank].name) : t("Not yet")}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section aria-labelledby="ladder">
          <h2 id="ladder" className="border-b border-line pb-2.5 text-xl font-bold">{t("More merges, better metal")}</h2>
          <ol className="mt-4 grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-6">
            {RANK_LIST.map((r) => (
              <li key={r} className="text-center">
                <img src={`/press/badge.svg?repo=your-org/project&kind=fix&count=${RANKS[r].min}&still=1&${ART}`} alt={t("{name} badge", { name: t(RANKS[r].name) })} loading="lazy" className="w-full" />
                <p className="mt-1 text-sm font-bold">{t(RANKS[r].name)}</p>
                <p className="text-[13px] text-ink-soft">{RANKS[r].min === 1 ? t("First merge") : t("{n} merges", { n: RANKS[r].min })}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
