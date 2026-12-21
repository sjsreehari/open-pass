/* eslint-disable @next/next/no-img-element -- GitHub avatars */
import Link from "next/link";
import { coverStyle } from "@/lib/cover";
import { loadPassport } from "@/lib/documents";
import { FEATURED } from "@/lib/featured";
import { compact } from "@/lib/passport";

const within = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);

/** Real passports to open with one click. A slow or failed lookup just leaves its card out. */
export async function Featured() {
  const all = await Promise.all(FEATURED.map((l) => within(loadPassport(l), 6000).catch(() => null)));
  const shown = all.filter((p) => p && p.merges > 0);
  if (!shown.length) return null;
  return (
    <ul className="feat-row">
      {shown.map((p) => {
        const { login, name, avatarUrl } = p!.profile;
        const { cloth } = coverStyle(login);
        return (
          <li key={login} className="feat-card" style={{ background: cloth }}>
            <Link href={`/@${login}`} className="flex items-center gap-4 p-5 pb-4 text-white">
              <img src={`${avatarUrl}${avatarUrl.includes("?") ? "&" : "?"}s=112`} alt="" width={56} height={56} loading="lazy" className="size-14 shrink-0 rounded-full ring-2 ring-[#e7c46a]" />
              <span className="min-w-0">
                <span className="block truncate text-lg font-extrabold">{name ?? login}</span>
                <span className="block truncate text-sm text-white/75">@{login}</span>
              </span>
            </Link>
            <dl className="grid grid-cols-2 gap-px border-t border-white/15 text-white">
              <div className="px-5 py-3">
                <dt className="text-xs text-white/70">Merges</dt>
                <dd className="font-print text-2xl font-bold">{`${compact(p!.merges)}${p!.partial ? "+" : ""}`}</dd>
              </div>
              <div className="px-5 py-3">
                <dt className="text-xs text-white/70">Projects</dt>
                <dd className="font-print text-2xl font-bold">{`${p!.visas.length}${p!.partial ? "+" : ""}`}</dd>
              </div>
            </dl>
            <div className="flex border-t border-white/15 text-sm font-semibold text-white">
              <Link href={`/@${login}`} className="flex-1 px-5 py-3 transition hover:bg-white/10">Open passport</Link>
              <Link href={`/@${login}/travel-back`} className="flex-1 border-l border-white/15 px-5 py-3 transition hover:bg-white/10">Travel Back</Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function FeaturedSkeleton() {
  return (
    <ul className="feat-row" aria-hidden>
      {FEATURED.slice(0, 3).map((l) => <li key={l} className="feat-card h-[218px] animate-pulse bg-[#dfe2ef]" />)}
    </ul>
  );
}
