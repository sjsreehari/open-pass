/* eslint-disable @next/next/no-img-element -- drawn by our own route */
import Link from "next/link";
import { ART } from "@/lib/config";
import { firstSun } from "@/lib/travel/looks";
import { many, TRAVEL_YEAR } from "@/lib/travel/trip";

/** How a passport gets its first visa. Also printed inside the book. */
export const FIRST_STEPS = ["Pick an open source project you already use.", "Fix something small that bothers you and open a pull request.", "When a maintainer merges it, the visa appears here by itself."];
const ISSUES = "https://github.com/search?q=label%3A%22good+first+issue%22+state%3Aopen&type=issues";

/** For a passport nobody has stamped yet: the year they did have, and the way to a first stamp. */
export function FirstStamp({ login, contributions }: { login: string; contributions: number }) {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-x-16 grid-cols-[minmax(0,1fr)] gap-y-12 px-4 pt-20 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto]" aria-labelledby="first">
      <div>
        <h2 id="first" className="text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.05]">How to get the first stamp</h2>
        <ol className="mt-7 grid max-w-xl gap-5">
          {FIRST_STEPS.map((t, i) => (
            <li key={t} className="flex gap-4 text-[17px] leading-relaxed"><span className="display w-6 shrink-0 text-[1.7rem] leading-none" aria-hidden>{i + 1}</span>{t}</li>
          ))}
        </ol>
        <a href={ISSUES} target="_blank" rel="noopener noreferrer" className="btn-quiet mt-8 bg-white">Find a good first issue</a>
      </div>
      {contributions > 0 && (
        <Link href={`/@${login}/travel-back`} className="group mx-auto block w-[min(250px,64vw)] text-center">
          <img src={`/travel-back/${login}/card/year-${firstSun()}/story.webp?${ART}`} alt={`${many(contributions, "contribution")} in ${TRAVEL_YEAR}, drawn as a sun with a ray for every day`} width={720} height={1280} loading="lazy" className="h-auto w-full rounded-[18px] shadow-[0_26px_50px_-20px_rgba(13,17,23,.55)] transition group-hover:-translate-y-1" />
          <span className="mt-4 inline-block font-semibold underline underline-offset-4">{`Play with @${login}'s ${TRAVEL_YEAR}`}</span>
        </Link>
      )}
    </section>
  );
}
