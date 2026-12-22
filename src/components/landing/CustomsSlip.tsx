"use client";

import { useEffect, useRef, useState } from "react";

const LINES: [string, string][] = [
  ["Pull request merged", "asked GitHub just now"],
  ["Author matches holder", "@mira wrote PR 4410"],
  ["Repo not owned by holder", "tidewater/tide"],
  ["Signature valid", "Ed25519, key-1"],
  ["Merge sealed by GitHub", "web-flow signed commit"],
];

/** A customs receipt that prints its checks one by one. */
export function CustomsSlip() {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setN(LINES.length + 1));
      return () => cancelAnimationFrame(id);
    }
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || timer) return;
        timer = setInterval(() => setN((v) => (v > LINES.length ? v : v + 1)), 420);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearInterval(timer);
    };
  }, []);

  return (
    <div ref={ref} className="receipt relative mx-auto w-full max-w-[360px] px-7 pt-8 pb-10 font-mono text-[13px] text-[#232430]">
      <div className="text-center">
        <div className="text-[15px] font-semibold">OPEN PASS CUSTOMS</div>
        <div className="mt-0.5 text-[11px] text-[#6b6e80]">Stamp check · tidewater/tide · PR 4410</div>
      </div>
      <div className="my-4 border-t border-dashed border-[#9a9cab]" />
      <ul className="space-y-2.5">
        {LINES.map(([a, b], i) => (
          <li key={a} className={`flex items-start gap-3 transition-opacity duration-200 ${i < n ? "opacity-100" : "opacity-0"}`}>
            <span className="mt-[1px] grid size-4 shrink-0 place-items-center rounded-full bg-[#1b6542] text-white" aria-hidden>
              <svg viewBox="0 0 12 12" className="size-2.5"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">{a}</span>
              <span className="block text-[11.5px] text-[#6b6e80]">{b}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="my-4 border-t border-dashed border-[#9a9cab]" />
      <div className={`flex items-center justify-between transition-opacity duration-300 ${n > LINES.length ? "opacity-100" : "opacity-0"}`}>
        <span className="font-semibold">RESULT</span>
        <span className={`cleared ${n > LINES.length ? "strike" : ""} rounded-[4px] border-2 border-[#1b6542] px-2 py-0.5 text-[13px] font-bold tracking-[0.12em] text-[#1b6542]`}>CLEARED</span>
      </div>
      <svg viewBox="0 0 200 26" className="mt-5 h-7 w-full text-[#232430]" aria-hidden preserveAspectRatio="none">
        {Array.from({ length: 58 }, (_, i) => (
          <rect key={i} x={i * 3.45} y="0" width={[1, 2, 1, 1.5, 2.5][(i * 7) % 5]} height="26" fill="currentColor" />
        ))}
      </svg>
    </div>
  );
}
