/* eslint-disable @next/next/no-img-element -- GitHub avatars */
import Link from "next/link";
import { Suspense } from "react";
import { Cover } from "@/components/Cover";
import { loadPassport } from "@/lib/documents";
import { FEATURED } from "@/lib/featured";
import { compact } from "@/lib/passport";
import { TRAVEL_YEAR } from "@/lib/travel/trip";

const within = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);

/** Real passports to open with one click. The books need nothing from GitHub; the numbers follow. */
export function Featured() {
  return (
    <ul className="shelf">
      {FEATURED.slice(0, 3).map((login, i) => (
        <li key={login}>
          <Link href={`/@${login}`} className="shelf-book" aria-label={`Open @${login}'s passport`}>
            <Cover login={login} name={login} id={`ft${i}`} />
          </Link>
          <div className="flex items-center gap-3 px-1">
            <img src={`https://github.com/${login}.png?size=96`} alt="" width={44} height={44} loading="lazy" className="size-11 shrink-0 rounded-full bg-[#dfe2ef] ring-1 ring-line" />
            <div className="min-w-0">
              <Suspense fallback={<Who name={`@${login}`} line="Counting merges…" />}>
                <Record login={login} />
              </Suspense>
            </div>
          </div>
          <Link href={`/@${login}/travel-back`} className="mt-1 ml-[60px] inline-block py-1.5 text-[15px] font-semibold link">{`See their ${TRAVEL_YEAR}`}</Link>
        </li>
      ))}
    </ul>
  );
}

async function Record({ login }: { login: string }) {
  const p = await within(loadPassport(login), 25_000).catch(() => null);
  if (!p) return <Who name={`@${login}`} line="Open their passport" />;
  return <Who name={p.profile.name ?? `@${login}`} line={p.partial ? `${compact(p.total)} pull requests merged` : `${compact(p.total)} merged in ${p.visas.length} projects`} />;
}

const Who = ({ name, line }: { name: string; line: string }) => (
  <>
    <p className="truncate text-lg leading-tight font-bold">{name}</p>
    <p className="truncate text-[15px] text-ink-soft">{line}</p>
  </>
);
