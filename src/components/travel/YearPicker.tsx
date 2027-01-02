"use client";

import Link from "@/components/Link";
import { useEffect, useRef } from "react";
import { tripPath } from "@/lib/travel/trip";

/** The years they have something in, side by side under the title. Nothing when there is only the one on screen. */
export function YearPicker({ login, year, years }: { login: string; year: number; years: number[] }) {
  const row = useRef<HTMLElement>(null);
  // somebody with many years gets a row that scrolls, and it opens at the one on screen
  useEffect(() => {
    const el = row.current, on = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, []);
  if (years.every((y) => y === year)) return null;
  return (
    <nav ref={row} data-hold aria-label="Year" className="tb-years">
      {[...new Set([year, ...years])].sort((a, b) => b - a).map((y) => <Link key={y} href={tripPath(login, y)} prefetch={false} aria-current={y === year ? "page" : undefined}>{y}</Link>)}
    </nav>
  );
}
