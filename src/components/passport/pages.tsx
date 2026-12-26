/* eslint-disable @next/next/no-img-element -- generated SVGs, nothing for the optimiser to do */
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { KindGlyph } from "@/components/KindGlyph";
import { Shared } from "@/components/Shared";
import type { Badge } from "@/lib/badge/achievements";
import { appUrl } from "@/lib/config";
import { coverStyle } from "@/lib/cover";
import type { Design } from "@/lib/design/schema";
import { mrzLines, passportNumber } from "@/lib/mrz";
import { compact, tally, type Passport, type Visa } from "@/lib/passport";
import { rosette } from "@/lib/stamp/crest";
import type { Activity } from "@/lib/travel/ring";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { KIND_INFO, LEVELS } from "@/lib/work";
import { BadgePage } from "./BadgePage";
import { OpenAt, type BookPage } from "./Book";
import { FIRST_STEPS } from "./FirstStamp";

/** Projects that get their own visa spread; the rest share compact pages. */
const FULL_SPREADS = 12;
const PER_PAGE = 6;

export const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const proofUrl = (login: string, repo: string, kind?: string) => `/@${login}/${repo}${kind ? `/${kind}` : ""}`;
export const stampSrc = (login: string, repo: string, w: { kind: string; count: number }) => `/stamp/${login}/${repo}/${w.kind}.svg?bare=1&n=${w.count}`;
export const visaSrc = (login: string, v: Visa) => `/visa/${login}/${v.repo}.svg?n=${v.pulls.length}`;

/** The names under which a stamp or visa travels between pages. */
export const stampId = (login: string, repo: string, kind: string) => `stamp ${login} ${repo} ${kind}`;
export const visaId = (login: string, repo: string) => `visa ${login} ${repo}`;
const wait = (s: number) => ({ "--d": `${s.toFixed(2)}s` }) as CSSProperties;

type Entry = { visa: Visa; design: Design };

function Endpaper({ login, badges, children }: { login: string; badges?: ReactNode; children?: ReactNode }) {
  const { cloth, deep, foil } = coverStyle(login);
  return (
    <div className="absolute inset-0" style={{ background: `linear-gradient(150deg, ${cloth}, ${deep})` }}>
      <svg viewBox="0 0 710 1000" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <path d={rosette(`${login}-end`, 355, 500, 640, 13)} fill="none" stroke={foil[3]} strokeWidth="1" opacity=".16" />
      </svg>
      {badges}
      {children && (
        <div className="absolute inset-0 grid place-items-center p-[13cqw] text-center text-[4.4cqw] leading-[1.4] text-balance" style={{ color: foil[3] }}>
          {children}
        </div>
      )}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="pg-label">{label}</div>
      <div className="pg-value truncate">{value}</div>
    </div>
  );
}

function Identity({ p, year }: { p: Passport; year: Activity | null }) {
  const { profile } = p;
  const lace = rosette(profile.login, 200, 200, 196, 10);
  const [l1, l2] = mrzLines({ login: profile.login, name: profile.name, merges: p.total, stamps: p.visas.length, since: p.since });
  const totals = tally(p, year), stamped = p.visas.length > 0;
  return (
    <div className="pg pg-paper flex flex-col">
      <svg viewBox="0 0 400 400" className="absolute -top-[14cqw] -right-[20cqw] w-[80cqw] opacity-25" aria-hidden>
        <path d={lace} pathLength={lace.split("M").length - 1} className="engrave" fill="none" stroke={coverStyle(profile.login).cloth} strokeWidth=".7" />
      </svg>
      <div className="relative flex items-baseline justify-between">
        <div className="pg-title">Passport</div>
        <div className="font-mono text-[2.7cqw] text-ink-soft">{passportNumber(profile.login)}</div>
      </div>
      <div className="relative mt-[6cqw] flex gap-[5cqw]">
        <img src={profile.avatarUrl} alt="" className="aspect-[4/5] w-[34cqw] rounded-[1.6cqw] object-cover shadow-[0_0_0_0.5cqw_#fff,0_1cqw_3cqw_rgba(18,21,46,.25)]" />
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <Field label="Name" value={profile.name ?? profile.login} />
          <Field label="GitHub" value={`@${profile.login}`} />
          <Field label="First merge" value={p.since ? day(p.since) : "None yet"} />
          <Field label="On GitHub since" value={String(new Date(profile.createdAt).getUTCFullYear())} />
        </div>
      </div>
      {totals.length > 0 && (
        <div className="relative mt-[7cqw] border-y border-[#c9cde0] py-[4cqw]">
          {!stamped && <div className="pg-label mb-[2cqw]">{`${TRAVEL_YEAR} on GitHub`}</div>}
          <div className="grid grid-cols-3 gap-[3cqw]">
            {totals.map(([v, l]) => (
              <div key={l}>
                <div className="font-print text-[12cqw] leading-[0.9] font-extrabold">{compact(v)}</div>
                <div className="pg-label mt-[0.8cqw]">{l}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <p className="relative mt-[4.5cqw] line-clamp-3 text-[3.2cqw] text-ink-soft">{profile.bio || (stamped ? "The holder writes code that other people's projects accept." : "The first stamp is still to come.")}</p>
      <div className="relative -mx-[7.5cqw] mt-auto -mb-[6cqw] overflow-hidden bg-white/75 px-[7.5cqw] py-[4cqw] font-mono text-[3.05cqw] leading-[1.55] font-medium whitespace-nowrap" aria-hidden>
        {l1}
        <br />
        {l2}
      </div>
    </div>
  );
}

function Contents({ total, entries, firstVisa, restPage }: { total: number; entries: Entry[]; firstVisa: number; restPage: number }) {
  if (!entries.length) {
    return (
      <div className="pg pg-paper flex flex-col justify-center">
        <div className="pg-title">No visas yet</div>
        <p className="mt-[4cqw] text-[3.7cqw] text-ink-soft">
          A project issues a visa the first time it merges a pull request from someone who doesn&apos;t own it. The first one opens right here.
        </p>
      </div>
    );
  }
  const rest = total - entries.length;
  return (
    <div className="pg pg-paper flex flex-col">
      <div className="pg-title">Visas</div>
      <ol className="mt-[4cqw]">
        {entries.map(({ visa, design }, i) => (
          <li key={visa.repo} className="border-b border-[#d3d6e6]">
            <OpenAt page={firstVisa + i * 2} className="flex w-full cursor-pointer items-center gap-[2.6cqw] py-[2.1cqw] text-left transition-colors hover:bg-white/80">
              <span className="size-[2.8cqw] shrink-0 rounded-full" style={{ background: design.inks[0] }} />
              <span className="pg-value min-w-0 flex-1 truncate">{visa.repo}</span>
              <span className="shrink-0 text-[2.9cqw] text-ink-soft">{design.classes[visa.tier]}</span>
              <span className="w-[5cqw] shrink-0 text-right font-mono text-[2.7cqw] text-ink-soft">{firstVisa + i * 2 - 1}</span>
            </OpenAt>
          </li>
        ))}
        {rest > 0 && (
          <li>
            <OpenAt page={restPage} className="w-full cursor-pointer py-[2.4cqw] text-left text-[3.3cqw] font-semibold underline underline-offset-4">
              {`And ${rest} more ${rest === 1 ? "project" : "projects"}`}
            </OpenAt>
          </li>
        )}
      </ol>
    </div>
  );
}

function RecordOfWork({ p, ink }: { p: Passport; ink: string }) {
  if (!p.merges) {
    return (
      <div className="pg pg-paper flex flex-col justify-center gap-[5cqw]">
        <div className="pg-title">Your first visa</div>
        {FIRST_STEPS.map((t, i) => (
          <p key={t} className="flex gap-[3cqw] text-[3.7cqw]">
            <span className="font-print text-[6cqw] leading-none font-extrabold">{i + 1}</span>
            {t}
          </p>
        ))}
      </div>
    );
  }
  const max = p.kinds[0].count;
  const years = new Map<number, number>();
  for (const v of p.visas) {
    for (const m of v.pulls) {
      const y = new Date(m.mergedAt).getUTCFullYear();
      years.set(y, (years.get(y) ?? 0) + 1);
    }
  }
  // when we only read the newest merges, the oldest year in the list is cut short
  if (p.partial && years.size > 1) years.delete(Math.min(...years.keys()));
  const to = Math.max(...years.keys()), from = Math.max(Math.min(...years.keys()), to - 7);
  const peak = Math.max(...years.values());
  return (
    <div className="pg pg-paper flex flex-col">
      <div className="pg-title">Record of work</div>
      {p.partial && <p className="mt-[1.5cqw] text-[3.2cqw] text-ink-soft">{`From the latest ${p.merges} of ${p.total.toLocaleString("en-US")} merges`}</p>}
      <ul className="mt-[6cqw] space-y-[2.6cqw]">
        {p.kinds.map(({ kind, count }, i) => (
          <li key={kind} className="grid grid-cols-[4.4cqw_23cqw_1fr_7cqw] items-center gap-[2.4cqw]">
            <KindGlyph kind={kind} className="size-[4.4cqw]" />
            <span className="pg-value">{KIND_INFO[kind].label}</span>
            <span className="block h-[2.4cqw]">
              <span className="grow-x block h-full min-w-[1cqw] rounded-r-[1cqw]" style={{ ...wait(0.45 + i * 0.05), width: `${(count / max) * 100}%`, background: ink }} />
            </span>
            <span className="pg-value text-right">{count}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        <div className="pg-label">Merges per year</div>
        <div className="mt-[2cqw] flex items-end gap-[2.4cqw]">
          {Array.from({ length: to - from + 1 }, (_, i) => from + i).map((y, i) => {
            const n = years.get(y) ?? 0;
            return (
              <div key={y} className="flex max-w-[16cqw] flex-1 flex-col items-center">
                <span className="pg-value">{n || ""}</span>
                <span className="grow-y block w-full rounded-t-[0.8cqw] border-b border-ink-soft" style={{ ...wait(0.6 + i * 0.06), height: `${(n / peak) * 17}cqw`, background: ink }} />
                <span className="mt-[1cqw] font-mono text-[2.7cqw] text-ink-soft">{y}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** One slot per stamp, so ink never lands on ink. */
function Stamps({ login, entry: { visa, design } }: { login: string; entry: Entry }) {
  const n = visa.work.length;
  const size = n === 1 ? "w-[68cqw]" : n === 2 ? "w-[52cqw]" : n <= 4 ? "w-[42cqw]" : n <= 6 ? "w-[37cqw]" : "w-[27cqw]";
  return (
    <div className="pg pg-paper flex flex-col">
      <div className="flex items-baseline justify-between gap-[4cqw]">
        <div className="pg-value truncate !text-[5cqw]" style={{ color: design.inks[0] }}>{visa.repo}</div>
        {visa.stars > 0 && <div className="shrink-0 text-[2.9cqw] text-ink-soft">{compact(visa.stars)} stars</div>}
      </div>
      <div className={`grid flex-1 place-items-center ${n <= 2 ? "grid-cols-1" : "grid-cols-2"}`}>
        {visa.work.map((w, i) => (
          <Link key={w.kind} href={proofUrl(login, visa.repo, w.kind)} className={`group block ${size} ${n > 2 && n % 2 && i === n - 1 ? "col-span-2" : ""}`}>
            <Shared id={stampId(login, visa.repo, w.kind)}>
              <img
                src={stampSrc(login, visa.repo, w)}
                alt={`${design.stamps[w.kind].name} stamp, level ${LEVELS[w.level].numeral}: ${KIND_INFO[w.kind].did(w.count)}`}
                className={`strike w-full transition-transform duration-200 group-hover:scale-[1.04] ${w.level === 4 ? "" : "ink"}`}
                style={wait(0.55 + i * 0.09)}
              />
            </Shared>
          </Link>
        ))}
      </div>
      <div className="flex items-center justify-between text-[2.9cqw]">
        <span className="text-ink-soft">Every stamp opens its evidence</span>
        <Link href={proofUrl(login, visa.repo)} className="font-semibold underline underline-offset-4">Check this visa</Link>
      </div>
    </div>
  );
}

function FurtherEntries({ login, entries }: { login: string; entries: Entry[] }) {
  return (
    <div className="pg pg-paper flex flex-col">
      <div className="pg-title !text-[7cqw]">Further entries</div>
      <ul className="mt-[3cqw] flex-1">
        {entries.map(({ visa, design }) => (
          <li key={visa.repo} className="flex h-1/6 items-center gap-[3cqw] border-b border-[#d3d6e6]">
            <img src={stampSrc(login, visa.repo, visa.work[0])} alt="" className={`size-[18cqw] shrink-0 ${visa.work[0].level === 4 ? "" : "ink"}`} />
            <Link href={proofUrl(login, visa.repo)} className="min-w-0 flex-1">
              <span className="pg-value block truncate">{visa.repo}</span>
              <span className="block truncate text-[2.9cqw] text-ink-soft">
                {`${design.classes[visa.tier]}, ${visa.pulls.length} ${visa.pulls.length === 1 ? "merge" : "merges"}, ${day(visa.firstMergedAt)}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** `badges` are the earned ones. `year` is only needed for a passport without visas. */
export function buildPages(p: Passport, designs: Map<string, Design>, badges: Badge[] = [], year: Activity | null = null): BookPage[] {
  const { login, name } = p.profile;
  const { cloth, deep, foil } = coverStyle(login);
  const all = p.visas.map((visa) => ({ visa, design: designs.get(visa.repo)! }));
  const full = all.slice(0, FULL_SPREADS), rest = all.slice(FULL_SPREADS);
  const firstVisa = 5;
  const pledge = all.length ? "The projects named in this book read the holder's work, accepted it, and stamped it themselves." : "This book fills itself. Every project that accepts the holder's work adds a page.";
  // most people stop at the first pages, so those say what comes after them
  const inside = tally(p, null).slice(1).map(([n, l]) => `${compact(n)} ${l}`).join(" and ");
  const lead = { page: 3, text: inside ? `See ${inside}` : "How to get a first visa" };
  const next = full.length ? { page: firstVisa, text: "Open the first visa" } : undefined;
  const pages: BookPage[] = [
    { label: "Cover", cover: true, node: <img src={`/cover/${login}.svg`} alt={`Passport cover of @${login}`} className="size-full object-cover" style={{ background: cloth }} /> },
    badges.length
      ? { label: "Badges", lead, node: <Endpaper login={login} badges={<BadgePage login={login} first={name ? name.split(" ")[0] : `@${login}`} base={appUrl()} badges={badges} foil={foil} />} /> }
      : { label: "Holder", lead, node: <Endpaper login={login}>{pledge}</Endpaper> },
    { label: "Holder", lead, node: <Identity p={p} year={year} /> },
    { label: "Visas", lead: next, node: <Contents total={all.length} entries={full} firstVisa={firstVisa} restPage={firstVisa + full.length * 2} /> },
    { label: "Record of work", lead: next, node: <RecordOfWork p={p} ink={cloth} /> },
  ];
  for (const e of full) {
    pages.push(
      {
        label: e.visa.repo,
        node: (
          <Shared id={visaId(login, e.visa.repo)}>
            <div className="sheen size-full" style={wait(0.7)}>
              <img src={visaSrc(login, e.visa)} alt={`${e.design.classes[e.visa.tier]} visa from ${e.visa.repo}: ${e.visa.pulls.length} merged`} className="size-full object-cover" />
            </div>
          </Shared>
        ),
      },
      { label: e.visa.repo, node: <Stamps login={login} entry={e} /> },
    );
  }
  for (let i = 0; i < rest.length; i += PER_PAGE) pages.push({ label: "Further entries", node: <FurtherEntries login={login} entries={rest.slice(i, i + PER_PAGE)} /> });
  // the last leaf is an endpaper with the back cover behind it, so it has to start on the right
  if (pages.length % 2) {
    pages.push({
      label: "Next visa",
      node: (
        <div className="pg pg-paper grid place-items-center">
          <div className="grid aspect-square w-[60cqw] place-items-center rounded-full border-[0.5cqw] border-dashed border-[#a9aecb] p-[8cqw] text-center text-[4cqw] text-ink-soft">
            {`Reserved for the next project that merges @${login}'s code`}
          </div>
        </div>
      ),
    });
  }
  pages.push(
    // with badges inside the front cover, the words that were there close the book
    { label: "Last page", node: <Endpaper login={login}>{badges.length > 0 && pledge}</Endpaper> },
    { label: "Back cover", cover: true, node: <div className="size-full" style={{ background: `linear-gradient(200deg, ${cloth}, ${deep})` }} /> },
  );
  return pages;
}
