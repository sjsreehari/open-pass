"use client";

/* eslint-disable @next/next/no-img-element -- drawn by our own route */
import Link from "@/components/Link";
import { ART } from "@/lib/config";
import { FIRST_ISSUES } from "@/lib/guide";
import { firstSun } from "@/lib/travel/looks";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { useT } from "@/components/Words";
import { msg } from "@/lib/lang";

/** How a passport gets its first visa. Also printed inside the book. */
export const FIRST_STEPS = [msg("Pick an open source project you already use."), msg("Fix something small that bothers you and open a pull request."), msg("When a maintainer merges it, the visa appears here by itself.")];

/** For a passport nobody has stamped yet: the year they did have, and the way to a first stamp. */
export function FirstStamp({ login, contributions }: { login: string; contributions: number }) {
  const t = useT();
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-x-16 grid-cols-[minmax(0,1fr)] gap-y-12 px-4 pt-20 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto]" aria-labelledby="first">
      <div>
        <h2 id="first" className="text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.05]">{t("How to get the first stamp")}</h2>
        <ol className="mt-7 grid max-w-xl gap-5">
          {FIRST_STEPS.map((step, i) => (
            <li key={step} className="flex gap-4 text-[17px] leading-relaxed"><span className="display w-6 shrink-0 text-[1.7rem] leading-none" aria-hidden>{i + 1}</span>{t(step)}</li>
          ))}
        </ol>
        <a href={FIRST_ISSUES} target="_blank" rel="noopener noreferrer" className="btn-quiet mt-8 bg-white">{t("Find a good first issue")}</a>
      </div>
      {contributions > 0 && (
        <Link href={`/@${login}/travel-back`} className="group mx-auto block w-[min(250px,64vw)] text-center">
          <img src={`/travel-back/${login}/card/year-${firstSun()}/story.webp?${ART}`} alt={t.n(contributions, "{n} contribution in {year}, drawn as a sun with a ray for every day", "{n} contributions in {year}, drawn as a sun with a ray for every day", { year: TRAVEL_YEAR })} width={720} height={1280} loading="lazy" className="h-auto w-full rounded-[18px] shadow-[0_26px_50px_-20px_rgba(13,17,23,.55)] transition group-hover:-translate-y-1" />
          <span className="mt-4 inline-block font-semibold underline underline-offset-4">{t("Play with @{login}'s {year}", { login, year: TRAVEL_YEAR })}</span>
        </Link>
      )}
    </section>
  );
}
