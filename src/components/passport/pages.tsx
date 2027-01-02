/* eslint-disable @next/next/no-img-element -- generated SVGs, nothing for the optimiser to do */
import Link from "@/components/Link";
import type { CSSProperties, ReactNode } from "react";
import { KindGlyph } from "@/components/KindGlyph";
import { Shared } from "@/components/Shared";
import type { Badge } from "@/lib/badge/achievements";
import { coverStyle } from "@/lib/cover";
import type { Design } from "@/lib/design/schema";
import { FIRST_STEPS } from "@/lib/guide";
import type { T } from "@/lib/lang";
import { mrzLines, passportNumber } from "@/lib/mrz";
import { ART } from "@/lib/config";
import { isDemo } from "@/lib/demo";
import type { Maintained } from "@/lib/maintainer";
import { compact, tally, type Passport, type Visa } from "@/lib/passport";
import { rosette } from "@/lib/stamp/crest";
import { maintainerStyle } from "@/lib/visa/maintainer-style";
import type { Activity } from "@/lib/travel/ring";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { did, KIND_INFO, LEVELS } from "@/lib/work";
import { BadgePage } from "./BadgePage";
import { OpenAt, type BookPage } from "./Book";
import { Mission, missionName } from "./Mission";

/** Projects that get their own visa spread; the rest share compact pages. */
const FULL_SPREADS = 12;
const PER_PAGE = 6;

export const proofUrl = (login: string, repo: string, kind?: string) => `/@${login}/${repo}${kind ? `/${kind}` : ""}`;
export const stampSrc = (login: string, repo: string, w: { kind: string; count: number }) => `/stamp/${login}/${repo}/${w.kind}.svg?bare=1&n=${w.count}`;
export const visaSrc = (login: string, v: Visa) => `/visa/${login}/${v.repo}.svg?n=${v.pulls.length}`;

export const diplomaticSrc = (login: string, work: Maintained) => `/visa/${login}/diplomatic.svg?n=${work.people}-${work.merges}&${ART}`;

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

function Identity({ t, p, year }: { t: T; p: Passport; year: Activity | null }) {
  const { profile } = p;
  const lace = rosette(profile.login, 200, 200, 196, 10);
  const [l1, l2] = mrzLines({ login: profile.login, name: profile.name, merges: p.total, stamps: p.visas.length, since: p.since });
  const totals = tally(p, year, t), stamped = p.visas.length > 0;
  return (
    <div className="pg pg-paper flex flex-col">
      <svg viewBox="0 0 400 400" className="absolute -top-[14cqw] -right-[20cqw] w-[80cqw] opacity-25" aria-hidden>
        <path d={lace} pathLength={lace.split("M").length - 1} className="engrave" fill="none" stroke={coverStyle(profile.login).cloth} strokeWidth=".7" />
      </svg>
      <div className="relative flex items-baseline justify-between">
        <div className="pg-title">{t("Passport")}</div>
        <div className="font-mono text-[2.7cqw] text-ink-soft">{passportNumber(profile.login)}</div>
      </div>
      <div className="relative mt-[6cqw] flex gap-[5cqw]">
        <img src={profile.avatarUrl} alt="" className="aspect-[4/5] w-[34cqw] rounded-[1.6cqw] object-cover shadow-[0_0_0_0.5cqw_#fff,0_1cqw_3cqw_rgba(18,21,46,.25)]" />
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <Field label={t("Name")} value={profile.name ?? profile.login} />
          <Field label="GitHub" value={`@${profile.login}`} />
          <Field label={t("First merge")} value={p.since ? t.day(p.since) : t("None yet")} />
          <Field label={t("On GitHub since")} value={String(new Date(profile.createdAt).getUTCFullYear())} />
        </div>
      </div>
      {totals.length > 0 && (
        <div className="relative mt-[7cqw] border-y border-[#c9cde0] py-[4cqw]">
          {!stamped && <div className="pg-label mb-[2cqw]">{t("{year} on GitHub", { year: TRAVEL_YEAR })}</div>}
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
      <p className="relative mt-[4.5cqw] line-clamp-3 text-[3.2cqw] text-ink-soft">{profile.bio || (stamped ? t("The holder writes code that other people's projects accept.") : t("The first stamp is still to come."))}</p>
      <div className="relative -mx-[7.5cqw] mt-auto -mb-[6cqw] overflow-hidden bg-white/75 px-[7.5cqw] py-[4cqw] font-mono text-[3.05cqw] leading-[1.55] font-medium whitespace-nowrap" aria-hidden>
        {l1}
        <br />
        {l2}
      </div>
    </div>
  );
}

function Contents({ t, total, entries, firstVisa, restPage, mission }: { t: T; total: number; entries: Entry[]; firstVisa: number; restPage: number; mission: { name: string; page: number; dot: string; ring?: string } | null }) {
  if (!entries.length && !mission) {
    return (
      <div className="pg pg-paper flex flex-col justify-center">
        <div className="pg-title">{t("No visas yet")}</div>
        <p className="mt-[4cqw] text-[3.7cqw] text-ink-soft">
          {t("A project issues a visa the first time it merges a pull request from someone who doesn't own it. The first one opens right here.")}
        </p>
      </div>
    );
  }
  const rest = total - entries.length;
  // a full page of visas and one more line only fit when they stand a little closer
  const row = `flex w-full cursor-pointer items-center gap-[2.6cqw] text-left transition-colors hover:bg-white/80 ${mission && entries.length > 10 ? "py-[1.6cqw]" : "py-[2.1cqw]"}`;
  return (
    <div className="pg pg-paper flex flex-col">
      <div className="pg-title">{t("Visas")}</div>
      <ol className="mt-[4cqw]">
        {entries.map(({ visa, design }, i) => (
          <li key={visa.repo} className="border-b border-[#d3d6e6]">
            <OpenAt page={firstVisa + i * 2} className={row}>
              <span className="size-[2.8cqw] shrink-0 rounded-full" style={{ background: design.inks[0] }} />
              <span className="pg-value min-w-0 flex-1 truncate">{visa.repo}</span>
              <span className="shrink-0 text-[2.9cqw] text-ink-soft">{t(design.classes[visa.tier])}</span>
              <span className="w-[5cqw] shrink-0 text-right font-mono text-[2.7cqw] text-ink-soft">{firstVisa + i * 2 - 1}</span>
            </OpenAt>
          </li>
        ))}
        {rest > 0 && (
          <li>
            <OpenAt page={restPage} className="w-full cursor-pointer py-[2.4cqw] text-left text-[3.3cqw] font-semibold underline underline-offset-4">
              {t.n(rest, "And {n} more project", "And {n} more projects")}
            </OpenAt>
          </li>
        )}
        {mission && (
          <li className="border-b border-[#d3d6e6]">
            <OpenAt page={mission.page} className={row}>
              <span className="size-[2.8cqw] shrink-0 rounded-full" style={{ background: mission.dot, boxShadow: mission.ring }} />
              <span className="pg-value min-w-0 flex-1 truncate">{t("Maintainer visa")}</span>
              <span className="shrink-0 text-[2.9cqw] text-ink-soft">{mission.name}</span>
              <span className="w-[5cqw] shrink-0 text-right font-mono text-[2.7cqw] text-ink-soft">{mission.page - 1}</span>
            </OpenAt>
          </li>
        )}
      </ol>
      {!entries.length && <p className="mt-[5cqw] text-[3.7cqw] text-ink-soft">{t("A project issues a visa the first time it merges a pull request from someone who doesn't own it. The first one opens right here.")}</p>}
    </div>
  );
}

function RecordOfWork({ t, p, ink }: { t: T; p: Passport; ink: string }) {
  if (!p.merges) {
    return (
      <div className="pg pg-paper flex flex-col justify-center gap-[5cqw]">
        <div className="pg-title">{t("Your first visa")}</div>
        {FIRST_STEPS.map((step, i) => (
          <p key={step} className="flex gap-[3cqw] text-[3.7cqw]">
            <span className="font-print text-[6cqw] leading-none font-extrabold">{i + 1}</span>
            {t(step)}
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
      <div className="pg-title">{t("Record of work")}</div>
      {p.partial && <p className="mt-[1.5cqw] text-[3.2cqw] text-ink-soft">{t("From the latest {n} of {total} merges", { n: p.merges, total: t.num(p.total) })}</p>}
      <ul className="mt-[6cqw] space-y-[2.6cqw]">
        {p.kinds.map(({ kind, count }, i) => (
          <li key={kind} className={`grid items-center gap-[2.4cqw] ${t.lang === "en" ? "grid-cols-[4.4cqw_23cqw_1fr_7cqw]" : "grid-cols-[4.4cqw_36cqw_1fr_7cqw]"}`}>
            <KindGlyph kind={kind} className="size-[4.4cqw]" />
            <span className="pg-value">{t(KIND_INFO[kind].label)}</span>
            <span className="block h-[2.4cqw]">
              <span className="grow-x block h-full min-w-[1cqw] rounded-r-[1cqw]" style={{ ...wait(0.45 + i * 0.05), width: `${(count / max) * 100}%`, background: ink }} />
            </span>
            <span className="pg-value text-right">{count}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto">
        <div className="pg-label">{t("Merges per year")}</div>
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
function Stamps({ t, login, entry: { visa, design } }: { t: T; login: string; entry: Entry }) {
  const n = visa.work.length;
  const size = n === 1 ? "w-[68cqw]" : n === 2 ? "w-[52cqw]" : n <= 4 ? "w-[42cqw]" : n <= 6 ? "w-[37cqw]" : "w-[27cqw]";
  return (
    <div className="pg pg-paper flex flex-col">
      <div className="flex items-baseline justify-between gap-[4cqw]">
        <div className="pg-value truncate !text-[5cqw]" style={{ color: design.inks[0] }}>{visa.repo}</div>
        {visa.stars > 0 && <div className="shrink-0 text-[2.9cqw] text-ink-soft">{t("{n} stars", { n: compact(visa.stars) })}</div>}
      </div>
      <div className={`grid flex-1 place-items-center ${n <= 2 ? "grid-cols-1" : "grid-cols-2"}`}>
        {visa.work.map((w, i) => (
          <Link key={w.kind} href={proofUrl(login, visa.repo, w.kind)} className={`group block ${size} ${n > 2 && n % 2 && i === n - 1 ? "col-span-2" : ""}`}>
            <Shared id={stampId(login, visa.repo, w.kind)}>
              <img
                src={stampSrc(login, visa.repo, w)}
                alt={t("{name} stamp, level {numeral}: {did}", { name: t(design.stamps[w.kind].name), numeral: LEVELS[w.level].numeral, did: did(t, w.kind, w.count) })}
                className={`strike w-full transition-transform duration-200 group-hover:scale-[1.04] ${w.level === 4 ? "" : "ink"}`}
                style={wait(0.55 + i * 0.09)}
              />
            </Shared>
          </Link>
        ))}
      </div>
      <div className="flex items-center justify-between text-[2.9cqw]">
        <span className="text-ink-soft">{t("Every stamp opens its evidence")}</span>
        <Link href={proofUrl(login, visa.repo)} className="font-semibold underline underline-offset-4">{t("Check this visa")}</Link>
      </div>
    </div>
  );
}

function FurtherEntries({ t, login, entries }: { t: T; login: string; entries: Entry[] }) {
  return (
    <div className="pg pg-paper flex flex-col">
      <div className="pg-title !text-[7cqw]">{t("Further entries")}</div>
      <ul className="mt-[3cqw] flex-1">
        {entries.map(({ visa, design }) => (
          <li key={visa.repo} className="flex h-1/6 items-center gap-[3cqw] border-b border-[#d3d6e6]">
            <img src={stampSrc(login, visa.repo, visa.work[0])} alt="" className={`size-[18cqw] shrink-0 ${visa.work[0].level === 4 ? "" : "ink"}`} />
            <Link href={proofUrl(login, visa.repo)} className="min-w-0 flex-1">
              <span className="pg-value block truncate">{visa.repo}</span>
              <span className="block truncate text-[2.9cqw] text-ink-soft">
                {[t(design.classes[visa.tier]), t.n(visa.pulls.length, "{n} merge", "{n} merges"), t.day(visa.firstMergedAt)].join(", ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** `badges` are the earned ones, and `readme` the code for them. `year` is only needed for a passport without visas, and `work` for people who earned a maintainer visa. */
export function buildPages(t: T, p: Passport, designs: Map<string, Design>, badges: Badge[], readme: string, year: Activity | null, work: Maintained | null = null): BookPage[] {
  const { login, name } = p.profile;
  const { cloth, deep, foil } = coverStyle(login);
  const all = p.visas.map((visa) => ({ visa, design: designs.get(visa.repo)! }));
  const full = all.slice(0, FULL_SPREADS), rest = all.slice(FULL_SPREADS);
  const firstVisa = 5, restPage = firstVisa + full.length * 2, more = Math.ceil(rest.length / PER_PAGE);
  const mStyle = work && maintainerStyle(login, work);
  const mission = work && mStyle && { name: t(missionName(work)), page: restPage + more + (more % 2), dot: mStyle.inks[0], ring: mStyle.foil ? "0 0 0 0.5cqw #e8c670" : undefined };
  const pledge = all.length ? t("The projects named in this book read the holder's work, accepted it, and stamped it themselves.") : t("This book fills itself. Every project that accepts the holder's work adds a page.");
  // most people stop at the first pages, so those say what comes after them
  const inside = t.list(tally(p, null, t).slice(1).map(([n, l]) => `${compact(n)} ${l}`));
  const lead = { page: 3, text: inside ? t("See {what}", { what: inside }) : t("How to get a first visa") };
  const next = full.length || mission ? { page: 5, text: t("Open the first visa") } : undefined;
  const pages: BookPage[] = [
    { label: t("Cover"), cover: true, node: <img src={`/cover/${login}.svg`} alt={t("Passport cover of @{login}", { login })} className="size-full object-cover" style={{ background: cloth }} /> },
    badges.length
      ? { label: t("Badges"), lead, node: <Endpaper login={login} badges={<BadgePage login={login} first={name ? name.split(" ")[0] : `@${login}`} code={readme} badges={badges} foil={foil} />} /> }
      : { label: t("Holder"), lead, node: <Endpaper login={login}>{pledge}</Endpaper> },
    { label: t("Holder"), lead, node: <Identity t={t} p={p} year={year} /> },
    { label: t("Visas"), lead: next, node: <Contents t={t} total={all.length} entries={full} firstVisa={firstVisa} restPage={restPage} mission={mission} /> },
    { label: t("Record of work"), lead: next, node: <RecordOfWork t={t} p={p} ink={cloth} /> },
  ];
  for (const e of full) {
    pages.push(
      {
        label: e.visa.repo,
        node: (
          <Shared id={visaId(login, e.visa.repo)}>
            <div className="sheen size-full" style={wait(0.7)}>
              <img src={visaSrc(login, e.visa)} alt={t("{name} visa from {repo}: {n} merged", { name: t(e.design.classes[e.visa.tier]), repo: e.visa.repo, n: e.visa.pulls.length })} className="size-full object-cover" />
            </div>
          </Shared>
        ),
      },
      { label: e.visa.repo, node: <Stamps t={t} login={login} entry={e} /> },
    );
  }
  for (let i = 0; i < rest.length; i += PER_PAGE) pages.push({ label: t("Further entries"), node: <FurtherEntries t={t} login={login} entries={rest.slice(i, i + PER_PAGE)} /> });
  const reserved = {
    label: t("Next visa"),
    node: (
      <div className="pg pg-paper grid place-items-center">
        <div className="grid aspect-square w-[60cqw] place-items-center rounded-full border-[0.5cqw] border-dashed border-[#a9aecb] p-[8cqw] text-center text-[4cqw] text-ink-soft">
          {t("Reserved for the next project that merges @{login}'s code", { login })}
        </div>
      </div>
    ),
  };
  // the maintainer visa comes after every other one, and opens on the left like they do
  if (mission && pages.length < mission.page) pages.push(reserved);
  if (work && mission) {
    pages.push(
      {
        label: t("Maintainer visa"),
        node: (
          <div className="sheen size-full" style={wait(0.7)}>
            <img src={diplomaticSrc(login, work)} alt={t("Maintainer visa, {name}: {n} contributors to the holder's own projects", { name: mission.name, n: work.people })} className="size-full object-cover" />
          </div>
        ),
      },
      { label: t("Maintainer visa"), node: <Mission t={t} login={login} work={work} sample={isDemo(login)} /> },
    );
  }
  // the last leaf is an endpaper with the back cover behind it, so it has to start on the right
  if (pages.length % 2) pages.push(pages.includes(reserved) ? { label: t("Next visa"), node: <div className="pg pg-paper" /> } : reserved);
  pages.push(
    // with badges inside the front cover, the words that were there close the book
    { label: t("Last page"), node: <Endpaper login={login}>{badges.length > 0 && pledge}</Endpaper> },
    { label: t("Back cover"), cover: true, node: <div className="size-full" style={{ background: `linear-gradient(200deg, ${cloth}, ${deep})` }} /> },
  );
  return pages;
}
