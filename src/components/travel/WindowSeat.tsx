"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mix } from "@/lib/design/schema";
import { hash, rng } from "@/lib/rand";
import { many, MONTHS, type Trip } from "@/lib/travel/trip";
import { useFestive } from "@/components/season";
import { play } from "@/components/sound";
import { still } from "./still";

// Twelve months seen from a window seat. Mountains are merges: the higher the
// peak, the busier the month. Drag the view, or the line below it.

const U = 300; // one month of scenery
const FLOOR = 352;

/** sky top, sky bottom, mountain, foreground */
const SKY: [string, string, string, string][] = [
  ["#5d86c4", "#dbe8f5", "#5b6f9e", "#e8f0f8"], ["#7a7fc0", "#f1d9e4", "#6a5f93", "#dfe3f2"], ["#6fa3c9", "#f3ead2", "#5f7f7b", "#a9bf8f"],
  ["#4f9bd8", "#dff1f2", "#3f7d6c", "#7fae5e"], ["#2f8fe0", "#d3f2ec", "#2c7a5c", "#5c9f46"], ["#1f86e0", "#ffe9b8", "#2d7463", "#4f9442"],
  ["#0f79d8", "#ffe3a1", "#346e5a", "#7d9a3a"], ["#2b7fc4", "#ffd08a", "#7a6a3f", "#b58a35"], ["#466bb0", "#ffb37d", "#8a4f3c", "#a8582a"],
  ["#4a4f9c", "#ff9a6b", "#6d3a4e", "#8d3f2b"], ["#3d4a7d", "#d9b3b8", "#4a4766", "#5a5468"], ["#141b52", "#7f8fd0", "#2f3a78", "#dfe7f7"],
];

const line = (from: number, to: number, y: (x: number) => number, step = 12) => {
  let d = "";
  for (let x = from; x <= to; x += step) d += `${d ? "L" : "M"}${x} ${y(x).toFixed(1)}`;
  return d;
};

/** One windowful of snow, near or far. Printed twice, a window apart, so it can fall for ever. */
const flurry = (seed: string, many: number, size: number) => {
  const r = rng(hash(seed));
  let d = "";
  for (let i = 0; i < many; i++) {
    const x = -160 + r() * 390, y = r() * 430, s = size * (0.6 + r() * 0.8);
    for (const [px, py] of [[x, y], [x + 60, y - 430]]) d += `M${px.toFixed(1)} ${py.toFixed(1)}m${-s.toFixed(1)} 0a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(2 * s).toFixed(1)} 0a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(-2 * s).toFixed(1)} 0Z`;
  }
  return d;
};
const FAR = flurry("far", 34, 2), NEAR = flurry("near", 15, 4);

export function WindowSeat({ trip }: { trip: Trip }) {
  const root = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const [month, setMonth] = useState(0), snowing = useFestive();
  const jump = useRef<((v: number) => void) | null>(null);
  const last = new Date(trip.until).getUTCMonth();

  const art = useMemo(() => {
    const max = Math.max(...trip.months), r = rng(hash(`${trip.login}-ridge`)), p = Array.from({ length: 6 }, () => r() * 6.3);
    const wob = (x: number, k: number) => Math.sin(x * 0.031 + p[0] + k) * 0.5 + Math.sin(x * 0.083 + p[1] - k * 0.7) * 0.3 + Math.sin(x * 0.19 + p[2] + k * 1.9) * 0.2;
    const lift = (x: number) => trip.months.reduce((s, n, i) => {
      if (!n) return s;
      const d = Math.abs(x - i * U), v = 0.25 + 0.75 * (n / max);
      return s + v * Math.max(0, 1 - d / (105 + 60 * v)) ** 1.25;
    }, 0);
    const main = (k: number) => (x: number) => FLOOR + k * 7 - Math.min(1.12, lift(x)) * 215 * (1 - k * 0.075) - (6 + 13 * Math.min(1, lift(x))) * wob(x, k);
    const a = -700, b = 11 * U + 700;
    return {
      peak: trip.months.map((_, i) => Math.min(main(0)(i * U - 12), main(0)(i * U), main(0)(i * U + 12))),
      ridge: `${line(a, b, main(0))}V520H${a}Z`,
      cuts: Array.from({ length: 11 }, (_, k) => line(a, b, main(k + 1))).join(""),
      far: `${line(a, b, (x) => 300 - 44 * Math.sin(x * 0.011 + p[3]) - 22 * Math.sin(x * 0.037 + p[4]))}V520H${a}Z`,
      near: `${line(a * 2, b * 1.6, (x) => 392 - 13 * Math.sin(x * 0.012 + p[5]) - 5 * Math.sin(x * 0.05), 14)}V520H${a * 2}Z`,
      clouds: Array.from({ length: 26 }, (_, i) => ({ x: -500 + i * 190 + r() * 90, y: 40 + r() * 170, s: 0.5 + r() * 0.9 })),
    };
  }, [trip]);

  useEffect(() => {
    const el = root.current!, input = range.current!;
    let pos = 0, goal: number | null = null, auto = 0, raf = 0, prev = 0, shown = -1, drag: number | null = null;
    const seven = 7600;
    const set = (v: number) => {
      pos = Math.min(last, Math.max(0, v));
      const i = Math.min(10, Math.floor(pos)), t = pos - i;
      const c = SKY[i].map((x, k) => mix(x, SKY[i + 1][k], t));
      el.style.setProperty("--pos", String(pos));
      ["--sky1", "--sky2", "--rock", "--near"].forEach((n, k) => el.style.setProperty(n, c[k]));
      input.value = String(pos);
      const m = Math.round(pos);
      if (m !== shown) { shown = m; setMonth(m); play("tick"); }
    };
    const run = (now: number) => {
      const dt = Math.min(50, now - prev || 16);
      prev = now;
      if (auto >= 0) {
        auto += dt;
        const t = Math.max(0, (auto - 900) / seven);
        set(last * (t < 1 ? t * t * (3 - 2 * t) : 1));
        if (t >= 1) { auto = -1; goal = trip.busiest; }
      } else if (goal !== null) {
        set(pos + (goal - pos) * Math.min(1, dt / 260));
        if (Math.abs(goal - pos) < 0.004) { set(goal); goal = null; }
      }
      raf = requestAnimationFrame(run);
    };
    jump.current = (v) => { auto = -1; goal = null; set(v); };
    const down = (e: PointerEvent) => { drag = e.clientX; auto = -1; goal = null; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (drag === null) return;
      set(pos - (e.clientX - drag) / (el.querySelector("svg.tb-window")!.getBoundingClientRect().width * 1.05));
      drag = e.clientX;
    };
    const up = () => { if (drag !== null) goal = Math.round(pos); drag = null; };
    if (still()) { auto = -1; set(trip.busiest); } else set(0);
    raf = requestAnimationFrame(run);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [trip, last]);

  const n = trip.months[month];
  return (
    <div className="flex size-full flex-col justify-center" data-hold>
      <div ref={root} className="tb-windows flex min-h-0 cursor-grab touch-pan-y justify-center active:cursor-grabbing">
        <svg width="0" height="0" className="absolute" aria-hidden>
          <defs>
            <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky1)" /><stop offset=".78" stopColor="var(--sky2)" /></linearGradient>
            <linearGradient id="wrock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--rock)" /><stop offset="1" stopColor="var(--rock)" stopOpacity=".72" /></linearGradient>
            <clipPath id="whole"><rect x="-150" y="0" width="300" height="430" rx="128" /></clipPath>
            <g id="wfar"><path d={art.far} fill="var(--rock)" opacity=".32" /></g>
            <g id="wmain">
              <path d={art.ridge} fill="url(#wrock)" />
              <path d={art.cuts} fill="none" stroke="#fff" strokeWidth="1" opacity=".3" />
            </g>
            <g id="wflags">
              {trip.months.map((c, i) => c > 0 && (
                <g key={i} transform={`translate(${i * U} ${art.peak[i]})`}>
                  <path d="M0 6V-46" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
                  <path d={`M0 -47H${c > 99 ? 58 : 44}l-9 13 9 13H0Z`} fill={i === trip.busiest ? "#e0432b" : "#191e4a"} />
                  <text x="7" y="-27" fill="#fff" fontSize="20" className="font-print" fontWeight="800">{c}</text>
                </g>
              ))}
            </g>
            <g id="wnear"><path d={art.near} fill="var(--near)" /></g>
            <g id="wcloud">{art.clouds.map((c, i) => <path key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`} d="M0 40a20 20 0 012-40 30 30 0 0156-7 24 24 0 0142 16 16 16 0 01-2 31z" fill="#fff" opacity={0.55 + 0.35 * (i % 2)} />)}</g>
          </defs>
        </svg>
        {[-1, 0, 1].map((k) => (
          <div key={k} className="tb-frame">
            <svg viewBox="-150 0 300 430" className="tb-window" aria-hidden>
              <g clipPath="url(#whole)">
                <rect x="-150" width="300" height="430" fill="url(#wsky)" />
                <g style={{ transform: `translateX(calc(${-k * 360}px + (var(--pos) - 5.5) * -34px))` }}><circle cx="60" cy="112" r="38" fill="#fffbe9" opacity=".92" /><circle cx="60" cy="112" r="66" fill="#fffbe9" opacity=".22" /></g>
                <g style={{ transform: `translateX(calc(${-k * 360 * 0.4}px + var(--pos) * ${-U * 0.4}px))` }}><use href="#wfar" /></g>
                <g style={{ transform: `translateX(calc(${-k * 360}px + var(--pos) * ${-U}px))` }}><use href="#wmain" /></g>
                <g style={{ transform: `translateX(calc(${-k * 360 * 1.3}px + var(--pos) * ${-U * 1.3}px))` }}><use href="#wcloud" /></g>
                <g style={{ transform: `translateX(calc(${-k * 360}px + var(--pos) * ${-U}px))` }}><use href="#wflags" /></g>
                <g style={{ transform: `translateX(calc(${-k * 360 * 1.5}px + var(--pos) * ${-U * 1.5}px))` }}><use href="#wnear" /></g>
                {k === 1 && <g><path d="M-170 436L150 330V372L-60 450Z" fill="#eef1f7" /><path d="M-170 436L150 330V338L-150 440Z" fill="#b9c0d3" /></g>}
                {snowing && (
                  <g fill="#fff">
                    <path className="tb-snow" d={FAR} opacity=".8" style={{ animationDelay: `${k * 2.7 - 5}s` }} />
                    <path className="tb-snow is-near" d={NEAR} opacity=".95" style={{ animationDelay: `${k * 1.9 - 4}s` }} />
                    <path d={`M-150 430V${k > 0 ? 340 : 372}Q-104 ${388 + k * 6} -46 ${398 - k * 4}T62 ${396 + k * 5}T150 ${k < 0 ? 338 : 368}V430Z`} />
                  </g>
                )}
                <rect className="tb-shade" style={{ animationDelay: `${0.25 + (k + 1) * 0.16}s` }} x="-150" y="-2" width="300" height="434" fill="#d9d5cc" />
              </g>
              <rect x="-146" y="4" width="292" height="422" rx="124" fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="9" />
            </svg>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-5 w-full max-w-xl px-1">
        <p className="flex items-baseline justify-between gap-4" aria-live="polite">
          <span className="text-[clamp(1.7rem,4vw,2.6rem)] leading-none font-extrabold tracking-[-0.02em]">{MONTHS[month]}</span>
          <span className="text-lg font-semibold">{n ? many(n, "merge") : "A quiet month"}</span>
        </p>
        <input ref={range} type="range" min="0" max={last} step="any" defaultValue="0" aria-label="Month" aria-valuetext={`${MONTHS[month]}, ${many(n, "merge")}`} onChange={(e) => jump.current?.(Number(e.target.value))}
          onKeyDown={(e) => { if (e.key.startsWith("Arrow")) { e.stopPropagation(); e.preventDefault(); jump.current?.(month + (e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : -1)); } }} className="tb-range mt-3 w-full" />
      </div>
    </div>
  );
}
