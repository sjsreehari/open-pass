"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "@/components/sound";
import { SUN } from "@/lib/travel/looks";
import { angle, dateOf, dayOf, daysIn, months, rays, weight, type Activity } from "@/lib/travel/ring";
import { dayMonth, many, num } from "@/lib/travel/trip";
import { PLANE } from "@/lib/travel/world";
import { still } from "./still";

// The year card, alive. The plane flies once round the year and every day
// springs up behind it; then any day can be visited again.

const FLIGHT = 4600, SPRING = 620;
const spring = (t: number) => (t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
const smooth = (t: number) => t * t * (3 - 2 * t);

export function YearSun({ year, until, activity, onLand }: { year: number; until: string; activity: Activity; onLand?: () => void }) {
  const root = useRef<HTMLDivElement>(null), sheet = useRef<HTMLCanvasElement>(null);
  const [count, setCount] = useState(0);
  const [day, setDay] = useState<number | null>(null);
  const visit = useRef<(d: number | null) => void>(() => {});
  const n = daysIn(year), today = Math.min(n - 1, dayOf(until));
  const landed = useRef(onLand);
  useEffect(() => { landed.current = onLand; }, [onLand]);

  useEffect(() => {
    const el = root.current!, canvas = sheet.current!, c = canvas.getContext("2d")!;
    const long = rays(activity.days), born = Array<number>(n).fill(Infinity), plane = new Path2D(PLANE), letters = months(year);
    const sum = activity.days.slice(0, today + 1).reduce<number[]>((a, d) => [...a, (a.at(-1) ?? 0) + d], []);
    const face = getComputedStyle(el).fontFamily, calm = still();
    let size = 0, raf = 0, start = 0, head = -1, month = -1, done = false, pick: number | null = null, held = false, at = 0;

    const paint = (now: number) => {
      const m = size / 2, R = m * 0.965, base = R * 0.6, orbit = base - R * 0.036, slot = (base * Math.PI * 2) / n, w = slot * 0.74, thick = w * weight(activity.active, n);
      c.clearRect(0, 0, size, size);
      c.lineCap = "round";
      const lit = new Path2D(), one = new Path2D(), quiet = new Path2D(), ahead = new Path2D();
      for (let i = 0; i < n; i++) {
        const a = angle(i, n), x = Math.sin(a), y = -Math.cos(a), t = (now - born[i]) / SPRING, k = long[i] ?? 0;
        if (k && t > 0) {
          // once it's all there, light keeps rolling round it
          const roll = calm ? 1 : 0.985 + 0.03 * Math.sin(now / 620 - i * 0.12);
          const to = base + (R - base) * k * spring(Math.min(1, t)) * roll, p = i === pick ? one : lit;
          p.moveTo(m + x * base, m + y * base);
          p.lineTo(m + x * to, m + y * to);
        } else {
          const p = i === pick ? one : t > 0 ? quiet : ahead;
          p.moveTo(m + x * base, m + y * base);
          p.lineTo(m + x * base + 0.01, m + y * base);
        }
      }
      const g = c.createRadialGradient(m, m, base, m, m, R), { stops } = SUN.night;
      stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
      c.strokeStyle = g;
      const dim = pick === null ? 1 : 0.42;
      for (const [width, alpha] of [[thick + w * 3.6, 0.09], [thick + w * 1.5, 0.16], [thick, 1]]) { c.lineWidth = width; c.globalAlpha = alpha * dim; c.stroke(lit); }
      c.strokeStyle = "#fff9ee";
      c.lineWidth = w * 0.9; c.globalAlpha = 0.42; c.stroke(quiet);
      c.lineWidth = w * 0.7; c.globalAlpha = 0.16; c.stroke(ahead);
      if (pick !== null) for (const [width, alpha] of [[w * 7, 0.22], [w * 2.2, 1]]) { c.lineWidth = width; c.globalAlpha = alpha; c.stroke(one); }

      // the way flown so far
      c.globalAlpha = 1;
      c.strokeStyle = c.fillStyle = "#ffc44d";
      c.lineWidth = Math.max(1.6, R * 0.0062);
      c.setLineDash([0.1, Math.max(5, R * 0.0165)]);
      c.beginPath();
      if (at > 0.08) c.arc(m, m, orbit, -Math.PI / 2, -Math.PI / 2 + at - 0.075);
      c.stroke();
      c.setLineDash([]);
      c.save();
      c.translate(m + Math.sin(at) * orbit, m - Math.cos(at) * orbit);
      c.rotate(at);
      c.scale(R * 0.0034, R * 0.0034);
      c.fill(plane);
      c.restore();
      c.font = `800 ${Math.max(10, R * 0.052)}px ${face}`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      const now12 = pick === null ? -1 : new Date(dateOf(year, pick)).getUTCMonth(), far = base - R * 0.1;
      letters.forEach((l, i) => { c.fillStyle = i === now12 ? "#fff9ee" : "#a9a9d6"; c.fillText(l.letter, m + Math.sin(l.at) * far, m - Math.cos(l.at) * far); });
    };

    const finish = () => {
      if (done) return;
      done = true;
      head = today;
      setCount(activity.total);
      landed.current?.();
    };
    const frame = (now: number) => {
      start ||= now;
      if (!done) {
        const t = calm ? 1 : Math.max(0, (now - start - 700) / FLIGHT), to = Math.floor(smooth(Math.min(1, t)) * (today + 1)) - 1;
        for (let i = head + 1; i <= Math.min(today, to); i++) born[i] = calm ? 0 : now;
        if (to > head) {
          head = to;
          setCount(Math.round((sum[Math.min(today, to)] / Math.max(1, sum[today])) * activity.total));
          const m = new Date(dateOf(year, head)).getUTCMonth();
          if (m !== month) { month = m; if (!calm) play("tick"); }
        }
        if (t >= 1) { finish(); if (!calm) play("ding"); }
      }
      const goal = angle(pick ?? Math.max(0, head), n);
      at = done && !calm ? at + (goal - at) * 0.16 : goal;
      paint(now);
      // with less motion it is drawn once, and again when something changes
      raf = calm && done ? 0 : requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

    visit.current = (d) => {
      const to = d === null ? null : Math.min(today, Math.max(0, d));
      if (to === pick) return;
      // a hand on the dial doesn't have to wait for the plane
      if (!done) { for (let i = 0; i <= today; i++) born[i] = Math.min(born[i], performance.now()); finish(); }
      pick = to;
      setDay(to);
      if (to !== null) play("tick");
      wake();
    };
    const point = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2, r = Math.hypot(x, y) / (b.width / 2);
      if (r < 0.2) return;
      if (!held && (r < 0.42 || r > 1.02)) return visit.current(null);
      visit.current(Math.floor(((Math.atan2(x, -y) / (Math.PI * 2) + 1) % 1) * n));
    };
    const down = (e: PointerEvent) => { held = true; el.setPointerCapture(e.pointerId); point(e); };
    const move = (e: PointerEvent) => { if (held || (e.pointerType === "mouse" && done)) point(e); };
    const up = () => { held = false; };
    const leave = (e: PointerEvent) => { if (e.pointerType === "mouse" && !held) visit.current(null); };

    const fitIn = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      size = canvas.clientWidth;
      canvas.width = canvas.height = Math.round(size * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      wake();
    };
    const watch = new ResizeObserver(fitIn);
    watch.observe(canvas);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
    };
  }, [activity, n, today, year]);

  const here = day === null ? null : (activity.days[day] ?? 0), shown = here ?? count, text = num(shown);
  const said = day === null ? `${many(activity.total, "contribution")} in ${year}` : `${dayMonth(dateOf(year, day))}: ${many(here!, "contribution")}`;
  return (
    <div className="grid size-full place-items-center">
      <div
        ref={root} data-hold role="slider" tabIndex={0} aria-label="Day of the year" aria-valuemin={1} aria-valuemax={today + 1} aria-valuenow={(day ?? today) + 1} aria-valuetext={said} className="tb-sun"
        onKeyDown={(e) => {
          const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 30, PageDown: -30 }[e.key];
          if (e.key === "Escape") return visit.current(null);
          if (!step) return;
          e.preventDefault();
          e.stopPropagation();
          visit.current(day === null ? (step > 0 ? 0 : today) : day + step);
        }}
      >
        <canvas ref={sheet} aria-hidden />
        <div className="tb-sun-in" aria-hidden>
          <b style={{ fontSize: `${Math.min(18, 47 / (text.length * 0.78))}cqw` }}>{text}</b>
          <span>{shown === 1 ? "contribution" : "contributions"}</span>
          <i>{day === null ? `in ${year}` : `on ${dayMonth(dateOf(year, day))}`}</i>
        </div>
      </div>
    </div>
  );
}
