"use client";

/* eslint-disable @next/next/no-img-element -- live SVG previews */
import { useEffect, useState } from "react";
import { classify, KIND_INFO, LEVELS, type Level } from "@/lib/work";

const TRY = ["fix: race in connection pool", "Speed up cold start by 40%", "docs: explain retries", "Sanitize redirect URLs against injection", "feat: dark mode", "Add tests for the parser"];
const COUNTS: Record<Level, number> = { 1: 1, 2: 4, 3: 11, 4: 24 };

/** Write a pull request title and watch the stamp it would earn. */
export function Press() {
  const [title, setTitle] = useState(TRY[0]);
  const [level, setLevel] = useState<Level>(1);
  const [settled, setSettled] = useState(title);
  useEffect(() => {
    const t = setTimeout(() => setSettled(title), 220);
    return () => clearTimeout(t);
  }, [title]);
  const kind = classify(settled);
  const src = `/press/stamp.svg?repo=lumen-org/lumen&kind=${kind}&count=${COUNTS[level]}&tilt=0`;

  return (
    <div className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div>
        <label htmlFor="pr-title" className="mb-2 block font-semibold">Pull request title</label>
        <input id="pr-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={90} autoComplete="off" className="w-full rounded-xl bg-white px-4 py-3.5 text-lg ring-1 ring-[#ccd0e0] outline-none focus:ring-2 focus:ring-cover" />
        <div className="mt-3 flex flex-wrap gap-2">
          {TRY.map((t) => (
            <button key={t} type="button" onClick={() => setTitle(t)} className={`cursor-pointer rounded-full px-3 py-1.5 text-sm transition ${t === title ? "bg-cover text-white" : "bg-white/70 ring-1 ring-line hover:ring-cover"}`}>
              {t}
            </button>
          ))}
        </div>
        <fieldset className="mt-9">
          <legend className="mb-2 font-semibold">How many like it have been merged there?</legend>
          <div className="grid grid-cols-4 gap-2">
            {([1, 2, 3, 4] as Level[]).map((l) => (
              <button key={l} type="button" aria-pressed={l === level} onClick={() => setLevel(l)} className={`cursor-pointer rounded-xl py-3 text-center transition ${l === level ? "bg-cover text-white" : "bg-white/70 ring-1 ring-line hover:ring-cover"}`}>
                <span className="block font-print text-2xl leading-none font-extrabold">{LEVELS[l].numeral}</span>
                <span className="mt-1 block text-[13px]">{LEVELS[l].min === 1 ? "First" : `${LEVELS[l].min} or more`}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-ink-soft" aria-live="polite">{`${KIND_INFO[kind].label}, level ${LEVELS[level].numeral}. ${LEVELS[level].finish}.`}</p>
        </fieldset>
      </div>
      <img key={src} src={src} alt={`${KIND_INFO[kind].stamp} stamp, level ${LEVELS[level].numeral}`} width={400} height={400} className={`strike mx-auto aspect-square w-full max-w-[400px] ${level === 4 ? "" : "ink"}`} />
    </div>
  );
}
