"use client";

import { useEffect, useRef, useState } from "react";
import { GLYPHS } from "@/lib/stamp/kind-glyphs";
import type { Trip } from "@/lib/travel/trip";
import { KIND_INFO, type Kind } from "@/lib/work";
import { play } from "@/components/sound";
import { still } from "./still";

// Baggage claim: one case per kind of work, bigger the more of it there was.

const CASE: Record<Kind, { body: string; dark: string; look: "ribs" | "straps" | "trunk"; tall: number }> = {
  feature: { body: "#d8412c", dark: "#8d1f12", look: "ribs", tall: 1.24 },
  fix: { body: "#1f3fae", dark: "#0f2168", look: "straps", tall: 0.8 },
  performance: { body: "#0f7f78", dark: "#06443f", look: "ribs", tall: 1.36 },
  security: { body: "#23263a", dark: "#0a0b14", look: "trunk", tall: 0.78 },
  docs: { body: "#f4efe2", dark: "#a99f86", look: "straps", tall: 0.86 },
  tests: { body: "#6a3bb0", dark: "#371a68", look: "ribs", tall: 1.18 },
  refactor: { body: "#2c7a45", dark: "#144023", look: "trunk", tall: 0.84 },
  build: { body: "#b0562a", dark: "#6a2d11", look: "straps", tall: 0.96 },
};

function Case({ kind, w }: { kind: Kind; w: number }) {
  const c = CASE[kind], h = w * c.tall, g = GLYPHS[kind], light = kind === "docs", r = c.look === "trunk" ? 7 : 20;
  const sticker = Math.min(w, h) * 0.24, tall = c.tall > 1;
  return (
    <svg viewBox={`-6 ${tall ? -44 : -26} ${w + 12} ${h + (tall ? 58 : 40)}`} style={{ width: w + 12 }} aria-hidden>
      {tall ? <path d={`M${w * 0.32} 4V-34H${w * 0.68}V4`} fill="none" stroke="#3b3f52" strokeWidth="7" strokeLinejoin="round" /> : <path d={`M${w * 0.36} 4V-8a10 10 0 0110-10H${w * 0.64 - 10}a10 10 0 0110 10V4`} fill="none" stroke={c.dark} strokeWidth="9" />}
      {tall && [0.2, 0.8].map((x) => <rect key={x} x={w * x - 9} y={h - 5} width="18" height="17" rx="6" fill="#22242f" />)}
      <rect width={w} height={h} rx={r} fill={c.body} />
      <path d={`M0 ${h * 0.7}H${w}V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}Z`} fill={c.dark} opacity=".24" />
      <rect x="5" y="5" width={w - 10} height={h - 10} rx={r - 4} fill="none" stroke="#fff" strokeOpacity={light ? 0.9 : 0.24} strokeWidth="2.5" />
      {c.look === "ribs" && Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${(w * (i + 1)) / 7} 16V${h - 16}`} stroke={c.dark} strokeWidth="4" strokeLinecap="round" opacity=".42" />)}
      {c.look === "straps" && [0.2, 0.8].map((x) => <g key={x}><rect x={w * x - 10} width="20" height={h} fill={c.dark} opacity=".72" /><rect x={w * x - 13} y={h * 0.3} width="26" height="18" rx="3" fill="#e9c25a" /></g>)}
      {c.look === "trunk" && <>{[[0, 0], [w - 24, 0], [0, h - 24], [w - 24, h - 24]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="24" height="24" rx="6" fill="#e9c25a" />)}<path d={`M0 ${h * 0.36}H${w}`} stroke="#e9c25a" strokeWidth="4" /></>}
      <g transform={`translate(${w / 2} ${h * 0.54}) rotate(-8)`}>
        <circle r={sticker} fill="#fff" /><circle r={sticker * 0.86} fill="none" stroke={light ? "#8d1f12" : c.body} strokeWidth="2.4" />
        <g transform={`scale(${sticker / 17}) translate(-12 -12)`}><path d={g.d} {...(g.fill ? { fill: light ? "#8d1f12" : c.body } : { fill: "none", stroke: light ? "#8d1f12" : c.body, strokeWidth: 2.3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const })} /></g>
      </g>
    </svg>
  );
}

export function Baggage({ trip }: { trip: Trip }) {
  const { bags } = trip, max = bags[0].count;
  const belt = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(0);
  const pause = useRef(false);
  const bag = bags[open];

  useEffect(() => {
    const el = belt.current!, slats = el.querySelector<HTMLElement>(".tb-slats")!, items = [...el.querySelectorAll<HTMLElement>("[data-bag]")];
    const quiet = still();
    let few = false, raf = 0, prev = 0, x = quiet ? 0 : el.clientWidth, drag: number | null = null, fling = 0;
    const place = () => {
      const W = el.clientWidth, gap = Math.max(...items.map((i) => i.offsetWidth)) * 1.12;
      const L = items.length * gap;
      few = L <= W;
      items.forEach((it, i) => {
        // enough bags ride round and round; a few roll in, spread out and wait
        const at = few ? ((i + 0.5) * W) / items.length - gap / 2 - x : ((((i * gap - x) % L) + L) % L) - gap;
        it.style.transform = `translateX(${at + (gap - it.offsetWidth) / 2}px)`;
      });
      slats.style.backgroundPositionX = `${-x}px`;
    };
    const run = (now: number) => {
      const dt = Math.min(50, now - prev || 16);
      prev = now;
      if (drag === null && !quiet) {
        if (few) { x *= 1 - Math.min(1, dt / 520); fling = 0; } else if (!pause.current) x -= dt * 0.055;
        x += fling;
        fling *= 0.94;
        place();
      }
      raf = requestAnimationFrame(run);
    };
    let moved = 0;
    const down = (e: PointerEvent) => { drag = e.clientX; moved = 0; fling = 0; };
    const move = (e: PointerEvent) => { if (drag === null || few) return; const d = drag - e.clientX; x += d; fling = d * 0.6; moved += Math.abs(d); drag = e.clientX; place(); };
    const up = () => { drag = null; };
    const click = (e: MouseEvent) => { if (moved > 8) { e.stopPropagation(); e.preventDefault(); } };
    place();
    raf = requestAnimationFrame(run);
    const ro = new ResizeObserver(place);
    ro.observe(el);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, []);

  return (
    <div className="flex size-full flex-col justify-end">
      <div className="flex min-h-0 flex-1 items-start justify-center pt-1">
        <div key={open} className="tb-tag relative w-[min(330px,86vw)] rounded-[18px] bg-white px-5 pt-9 pb-4 text-ink shadow-[0_18px_34px_-16px_rgba(60,40,0,.6)]">
          <span className="absolute top-3 left-1/2 size-3.5 -translate-x-1/2 rounded-full bg-[#ffc629] shadow-[inset_0_2px_3px_rgba(0,0,0,.35)]" />
          <p className="text-[1.75rem] leading-[1.05] font-extrabold tracking-[-0.02em]">{bag.did}</p>
          <ul className="mt-2.5 space-y-1 border-t border-dashed border-[#c6c9d8] pt-2.5 text-[15px] leading-snug text-ink-soft">
            {bag.titles.map((t, i) => <li key={i} className="line-clamp-2">{t}</li>)}
          </ul>
        </div>
      </div>
      <div ref={belt} className="tb-belt relative w-full shrink-0 cursor-grab touch-pan-y active:cursor-grabbing" data-hold>
        {bags.map((b, i) => (
          <button key={b.kind} type="button" data-bag aria-pressed={i === open} aria-label={`${KIND_INFO[b.kind].label}: ${b.count}`}
            onClick={() => { setOpen(i); pause.current = true; play("thud"); setTimeout(() => { pause.current = false; }, 2600); }}
            className="tb-case absolute left-0 cursor-pointer">
            <span className={`block transition-transform duration-300 ease-[cubic-bezier(.2,.8,.3,1.3)] ${i === open ? "-translate-y-5 -rotate-3" : "hover:-translate-y-2"}`}><Case kind={b.kind} w={118 + 84 * Math.sqrt(b.count / max)} /></span>
          </button>
        ))}
        <div className="tb-slats" />
        <div className="tb-curtain" />
      </div>
    </div>
  );
}
