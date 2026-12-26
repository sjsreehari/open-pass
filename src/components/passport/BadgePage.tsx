"use client";

/* eslint-disable @next/next/no-img-element -- generated badge SVGs */
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { useVisitor } from "@/components/mine";
import type { Badge } from "@/lib/badge/achievements";
import { badgeSrc, badgeTitle, careerPage, careerReadme, shelf } from "@/lib/badge/shelf";
import { OpenAt, useOpenPage } from "./Book";

/** The badges pinned inside the front cover, so they're the first thing an open passport shows. */
export function BadgePage({ login, first, base, badges, foil }: { login: string; first: string; base: string; badges: Badge[]; foil: string[] }) {
  const visitor = useVisitor(login);
  const { rows, width } = shelf(badges);
  const shown = rows.flat();
  return (
    <div className="absolute inset-0 flex flex-col px-[7.5cqw] pt-[7.5cqw] pb-[7cqw]" style={{ color: foil[3] }}>
      <div className="pg-title">{badges.length === 1 ? "First badge" : "Badges"}</div>
      <p className="mt-[2cqw] text-[3.9cqw] leading-[1.3] font-semibold break-words">{visitor ? `Earned by ${first}, made for a GitHub README` : `Add ${badges.length === 1 ? "this" : "these"} to your GitHub README`}</p>
      <div className="flex flex-1 flex-col items-center justify-center">
        {rows.map((row, r) => (
          <div key={r} className="flex justify-center">
            {row.map((b) => (
              <Link key={b.kind} href={careerPage(login, b.kind)} aria-label={`${badgeTitle(b)}. Open this badge`} className="medal block" style={{ width: `${width}cqw` }}>
                <img src={badgeSrc(login, b)} alt="" draggable={false} width={360} height={371} className="strike h-auto w-full" style={{ "--d": `${(1.15 + shown.indexOf(b) * 0.11).toFixed(2)}s` } as CSSProperties} />
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-[3cqw]">
        <CopyBadges code={careerReadme(base, login, shown)} foil={foil} />
        <Link href={`/@${login}/badges`} className="shrink-0 py-[1.5cqw] text-[3.5cqw] font-semibold underline underline-offset-4">{badges.length === 1 ? "See more" : "Or pick a few"}</Link>
      </div>
    </div>
  );
}

function CopyBadges({ code, foil }: { code: string; foil: string[] }) {
  const [said, setSaid] = useState("");
  return (
    <button
      type="button"
      aria-live="polite"
      onClick={async () => {
        // some in-app browsers don't let a page copy
        setSaid(await navigator.clipboard.writeText(code).then(() => "Copied. Now paste it", () => "Couldn't copy"));
        setTimeout(() => setSaid(""), 2600);
      }}
      className="min-w-[45cqw] cursor-pointer rounded-[2.4cqw] px-[4.5cqw] py-[2.6cqw] text-[3.8cqw] leading-tight font-bold text-[#24180a] transition hover:brightness-110"
      style={{ background: `linear-gradient(100deg, ${foil[1]}, ${foil[3]} 45%, ${foil[1]})` }}
    >
      {said || "Copy for README"}
    </button>
  );
}

/** On a phone only one page shows at a time, so a few badges sit under the book and turn it to their page, and back. */
export function BadgeTray({ login, badges }: { login: string; badges: Badge[] }) {
  const there = useOpenPage() === 1;
  return (
    <div className="mt-4 flex justify-center md:hidden">
      <OpenAt page={there ? 2 : 1} className="flex cursor-pointer items-center rounded-full bg-white/8 py-1 pr-5 pl-3 text-[15px] font-semibold ring-1 ring-white/15">
        {badges.slice(0, 4).map((b) => <img key={b.kind} src={badgeSrc(login, b)} alt="" width={48} height={49} className="-ml-1 size-12 object-contain" />)}
        <span className="ml-2.5">{there ? "Back to passport" : badges.length === 1 ? "See the badge" : `See ${badges.length} badges`}</span>
      </OpenAt>
    </div>
  );
}
