/* eslint-disable @next/next/no-img-element -- GitHub avatars */
import Link from "@/components/Link";
import { Suspense } from "react";
import { Cover } from "@/components/Cover";
import { loadPassport } from "@/lib/documents";
import { FEATURED } from "@/lib/featured";
import type { T } from "@/lib/lang";
import { compact } from "@/lib/passport";
import { TRAVEL_YEAR } from "@/lib/travel/trip";

const within = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);

/** Real passports to open with one click. The books need nothing from GitHub; the numbers follow. */
export function Featured({ t }: { t: T }) {
  return (
    <ul className="shelf">
      {FEATURED.slice(0, 3).map((login, i) => (
        <li key={login}>
          <Link href={`/@${login}`} className="shelf-book" aria-label={t("Open @{login}'s passport", { login })}>
            <Cover login={login} name={login} id={`ft${i}`} />
          </Link>
          <div className="flex items-center gap-3 px-1">
            <img src={`https://github.com/${login}.png?size=96`} alt="" width={44} height={44} loading="lazy" className="size-11 shrink-0 rounded-full bg-[#dfe2ef] ring-1 ring-line" />
            <div className="min-w-0">
              <Suspense fallback={<Who name={`@${login}`} line={t("Counting merges…")} />}>
                <Record login={login} t={t} />
              </Suspense>
            </div>
          </div>
          <Link href={`/@${login}/travel-back`} className="mt-1 ml-[60px] inline-block py-1.5 text-[15px] font-semibold link">{t("See their {year}", { year: TRAVEL_YEAR })}</Link>
        </li>
      ))}
    </ul>
  );
}

async function Record({ login, t }: { login: string; t: T }) {
  const p = await within(loadPassport(login), 25_000).catch(() => null);
  if (!p) return <Who name={`@${login}`} line={t("Open their passport")} />;
  return <Who name={p.profile.name ?? `@${login}`} line={p.partial ? t("{n} pull requests merged", { n: compact(p.total) }) : t("{n} merged in {projects} projects", { n: compact(p.total), projects: p.visas.length })} />;
}

const Who = ({ name, line }: { name: string; line: string }) => (
  <>
    <p className="truncate text-lg leading-tight font-bold">{name}</p>
    <p className="truncate text-[15px] text-ink-soft">{line}</p>
  </>
);
