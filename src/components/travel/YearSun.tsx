"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";
import { play, pluck } from "@/components/sound";
import { useFestive } from "@/components/season";
import { BULB, firstSun, LIGHTS, SUN, SUNS, type Sun, type SunInk } from "@/lib/travel/looks";
import { angle, clearing, dateOf, dayOf, daysIn, DIAL, heatMap, months, rays, shade, SHADES, weight, type Activity } from "@/lib/travel/ring";
import { dayMonth, many, MONTHS, num, type Trip } from "@/lib/travel/trip";
import { PLANE } from "@/lib/travel/world";
import { still } from "./still";

// The year card, alive. The plane flies once round the year and every day
// springs up behind it. Then it's a dial: drag it and the days swell under the
// finger and play their note, let go and it glides on, tap a month to see that
// month, tap the sun to fly again.

// ── The colours picked, shared by the scene, its share button and the card picker ──
let sun: Sun = typeof window === "undefined" ? SUNS[0] : firstSun();
const heard = new Set<() => void>();
export function setSun(to: Sun) {
  sun = to;
  heard.forEach((f) => f());
}
export const useSun = () => useSyncExternalStore((f) => { heard.add(f); return () => { heard.delete(f); }; }, () => sun, () => SUNS[0]);
/** Everything around the sun takes its colours too. */
export const sunVars = (s: Sun) => ({ "--fg": SUN[s].ink, "--on": SUN[s].bg, "--soft": SUN[s].soft, "--accent": SUN[s].accent, color: SUN[s].ink }) as CSSProperties;

export function SunSwatches({ off }: { off?: boolean }) {
  const now = useSun(), festive = useFestive();
  // Christmas comes first, and only for Christmas, or for someone sent here with it
  const list = [...SUNS.filter((s) => s === "yule" && (festive || now === s)), ...SUNS.filter((s) => s !== "yule")];
  return (
    <div role="radiogroup" aria-label="Colour" className={`tb-swatches ${off ? "is-off" : ""}`} inert={off} data-hold>
      {list.map((s) => (
        <button key={s} type="button" role="radio" aria-checked={s === now} aria-label={SUN[s].name} title={SUN[s].name} className={`tb-swatch ${s === now ? "is-on" : ""}`} style={{ background: SUN[s].bg, color: SUN[s].glow ? SUN[s].accent : SUN[s].disc }} onClick={() => { if (s !== now) { setSun(s); play("pop"); } }}><span /></button>
      ))}
    </div>
  );
}

/** Where the sun paints the contribution graph behind it. Goes right under everything else in the scene. */
export const HeatField = ({ field }: { field: RefObject<HTMLCanvasElement | null> }) => <canvas ref={field} className="tb-heat" aria-hidden />;

// ── Drawing helpers ──
const FLIGHT = 4600, SPRING = 620;
const spring = (t: number) => (t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
const smooth = (t: number) => t * t * (3 - 2 * t);
type RGB = number[];
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const css = (c: RGB) => `rgb(${c.map(Math.round).join(" ")})`;
const inks = (s: SunInk) => [s.ink, s.bg, s.soft, s.accent, s.disc, s.heat, ...(s.lights ?? Array<string>(LIGHTS).fill(s.heat)), ...s.bands].map(rgb);

/** What the dial points at: one day, one month, or (null) the whole year. */
type Spot = { day: number } | { month: number } | null;

export function YearSun({ year, until, activity, landed, field, onLand }: { field: RefObject<HTMLCanvasElement | null>; year: number; until: string; activity: Activity; landed: Trip["landed"]; onLand?: () => void }) {
  const root = useRef<HTMLDivElement>(null), sheet = useRef<HTMLCanvasElement>(null);
  const [count, setCount] = useState(0);
  const [spot, setSpot] = useState<Spot>(null);
  const visit = useRef<(s: Spot) => void>(() => {}), dye = useRef<(s: Sun) => void>(() => {});
  const n = daysIn(year), today = Math.min(n - 1, dayOf(until)), colour = useSun();
  const told = useRef(onLand);
  useEffect(() => { told.current = onLand; }, [onLand]);

  useEffect(() => {
    const el = root.current!, canvas = sheet.current!, c = canvas.getContext("2d")!, calm = still();
    const { days } = activity, long = rays(days), born = Array<number>(n).fill(Infinity), lift = new Float32Array(n), plane = new Path2D(PLANE), letters = months(year);
    const monthOf = Array.from({ length: n }, (_, i) => new Date(dateOf(year, i)).getUTCMonth()), stops = [...new Set(landed.map((l) => l.day))];
    const sum = days.slice(0, today + 1).reduce<number[]>((a, d) => [...a, (a.at(-1) ?? 0) + d], []);
    const face = getComputedStyle(el).fontFamily;
    let paints = inks(SUN[sun]), wanted = paints, ended = 0;
    let size = 0, raf = 0, prev = 0, start = 0, head = -1, noted = 0, done = false, wave = -1, beat = 0, at = 0;
    let here: Spot = null, glide = 0, pos = 0;
    let hold: { x: number; y: number; r: number; moved: boolean; t: number; v: number } | null = null;

    const day = () => (here && "day" in here ? here.day : null);
    const paint = (now: number) => {
      const [ink, bg, soft, accent, disc] = paints, bands = paints.slice(6 + LIGHTS), m = size / 2, R = m * 0.93, base = DIAL.base * R, orbit = DIAL.orbit * R, half = (Math.PI / n) * 0.78 * weight(activity.active, n), one = day(), month = here && "month" in here ? here.month : -1;
      c.clearRect(0, 0, size, size);
      const g = c.createRadialGradient(m, m, base, m, m, R);
      bands.forEach((b, i) => { g.addColorStop(i / bands.length, css(b)); g.addColorStop((i + 1) / bands.length, css(b)); });
      c.fillStyle = g;
      const dim = here ? 0.38 : 1, crowd = new Path2D();
      const quiet = new Path2D(), ahead = new Path2D(), dot = base * (Math.PI / n);
      for (let i = 0; i < n; i++) {
        const a = angle(i, n), x = Math.sin(a), y = -Math.cos(a), t = (now - born[i]) / SPRING, k = long[i] ?? 0, up = lift[i];
        if (!k || t <= 0) {
          const p = t > 0 ? quiet : ahead, s = dot * (t > 0 ? 0.65 : 0.5) * (1 + up * 3);
          p.moveTo(m + x * base + s, m + y * base);
          p.arc(m + x * base, m + y * base, s, 0, 7);
          continue;
        }
        // once it's all there, a slow breath keeps rolling round it
        const roll = calm ? 1 : 0.985 + 0.03 * Math.sin(now / 620 - i * 0.12), tip = base + (R - base) * (k * spring(Math.min(1, t)) * roll + up * 0.17), h = half * (1 + up * (i === one ? 1.7 : 0.5));
        const p = here && up > 0.02 ? new Path2D() : crowd;
        p.moveTo(m + Math.sin(a - h) * base, m - Math.cos(a - h) * base);
        p.lineTo(m + Math.sin(a - h) * tip, m - Math.cos(a - h) * tip);
        p.lineTo(m + Math.sin(a + h) * tip, m - Math.cos(a + h) * tip);
        p.lineTo(m + Math.sin(a + h) * base, m - Math.cos(a + h) * base);
        p.closePath();
        if (p !== crowd) { c.globalAlpha = i === one || monthOf[i] === month ? 1 : dim + (1 - dim) * Math.min(1, up) * 0.8; c.fill(p); }
      }
      c.globalAlpha = dim;
      c.fill(crowd);
      c.fillStyle = css(ink);
      c.globalAlpha = 0.5; c.fill(quiet);
      c.globalAlpha = 0.22; c.fill(ahead);

      // the sun, with a small jump for every day you pass
      c.globalAlpha = 1;
      c.beginPath();
      c.arc(m, m, DIAL.disc * R * (1 + beat * 0.035), 0, 7);
      c.fillStyle = css(disc);
      c.fill();
      if (SUN[sun].glow) { c.strokeStyle = css(bands[0]); c.lineWidth = R * 0.008; c.stroke(); }

      // the way flown so far, and the places that merged something along it
      c.strokeStyle = css(ink);
      c.globalAlpha = 0.7;
      c.lineCap = "round";
      c.lineWidth = Math.max(1.5, R * 0.0055);
      c.setLineDash([0.1, Math.max(5, R * 0.0165)]);
      c.beginPath();
      if (at > 0.08) c.arc(m, m, orbit, -Math.PI / 2, -Math.PI / 2 + at - 0.075);
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
      for (const d of stops) if (born[d] <= now) {
        const a = angle(d, n), s = Math.max(2.4, R * 0.0125) * spring(Math.min(1, (now - born[d]) / SPRING)) * (1 + lift[d] * 0.7);
        c.beginPath();
        c.arc(m + Math.sin(a) * orbit, m - Math.cos(a) * orbit, Math.max(0, s), 0, 7);
        c.fillStyle = css(accent); c.fill();
        c.strokeStyle = css(bg); c.lineWidth = R * 0.005; c.stroke();
      }
      c.save();
      c.translate(m + Math.sin(at) * orbit, m - Math.cos(at) * orbit);
      c.rotate(at);
      c.scale(R * 0.0038, R * 0.0038);
      c.strokeStyle = css(bg); c.lineWidth = 3; c.lineJoin = "round"; c.stroke(plane);
      c.fillStyle = css(ink); c.fill(plane);
      c.restore();
      const mine = month >= 0 ? month : one === null ? -1 : monthOf[one];
      c.textAlign = "center";
      c.textBaseline = "middle";
      letters.forEach((l, i) => {
        c.font = `800 ${Math.max(9.5, R * 0.048) * (i === mine ? 1.35 : 1)}px ${face}`;
        c.fillStyle = css(i === mine ? ink : soft);
        c.fillText(l.letter, m + Math.sin(l.at) * DIAL.letters * R, m - Math.cos(l.at) * DIAL.letters * R);
      });
    };

    // ── The graph behind: each square lights up as the plane passes its day, and again under the finger ──
    const back = field.current, b2 = back?.getContext("2d") ?? null, shades = long.map(shade);
    let map: { x: number; y: number; s: number; day: number; calm: number }[] = [], wide = 0, tall = 0, stale = true;
    const lay = () => {
      if (!back || !b2) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1), at = back.getBoundingClientRect(), of = canvas.getBoundingClientRect();
      wide = back.clientWidth; tall = back.clientHeight;
      back.width = Math.round(wide * dpr); back.height = Math.round(tall * dpr);
      b2.setTransform(dpr, 0, 0, dpr, 0, 0);
      const R = (of.width / 2) * 0.93, sx = of.left - at.left + of.width / 2, sy = of.top - at.top + of.height / 2;
      // words keep a calm ground
      const r = back.parentElement?.querySelector(".tb-words")?.getBoundingClientRect(), box = r && { l: r.left - at.left, t: r.top - at.top, r: r.right - at.left, b: r.bottom - at.top };
      const { size: s, cells } = heatMap(year, wide, tall);
      map = cells.map(({ x, y, day }) => {
        const mx = x + s / 2, my = y + s / 2, worded = !!box && mx > box.l - s && mx < box.r + s / 2 && my > box.t - s / 2 && my < box.b + s / 2;
        return { x, y, s, day, calm: Math.min(clearing(Math.hypot(mx - sx, my - sy) / R), worded ? 0.26 : 1) };
      });
      stale = true;
    };
    const paintBack = (now: number) => {
      if (!b2) return;
      const [, bg, , accent, , heat] = paints, bulbs = paints.slice(6, 6 + LIGHTS), strung = !!SUN[sun].lights, one = day(), month = here && "month" in here ? here.month : -1;
      b2.clearRect(0, 0, wide, tall);
      const square = (x: number, y: number, side: number, ink: RGB) => {
        b2.fillStyle = css(ink);
        b2.beginPath();
        b2.roundRect(x - side / 2, y - side / 2, side, side, side * 0.2);
        b2.fill();
      };
      const lamps: { x: number; y: number; side: number; ink: RGB; far: number; much: number; which: number }[] = [];
      for (const { x, y, s, day: d, calm } of map) {
        const t = d < 0 ? 0 : Math.min(1, Math.max(0, (now - born[d]) / SPRING)), up = d < 0 ? 0 : lift[d], mine = d >= 0 && (d === one || monthOf[d] === month);
        // a square flashes as its day arrives, then settles into its shade
        const on = d >= 0 && t > 0 && shades[d] > 0 && calm > 0.5, full = (strung && on ? BULB : SHADES)[t > 0 ? shades[d] : 0], flash = t > 0 && t < 1 && shades[d] ? (1 - t) * 0.5 : 0, clear = calm > 0.9, k = Math.min(1, full * Math.max(calm, mine ? (clear ? 1.25 : 0.55) : up * 0.4) + flash * calm);
        // the day itself is marked, but never so bright that words over it can't be read
        const bulb = on ? bulbs[d % LIGHTS] : heat, to = mine && d === one ? accent : bulb, by = to === accent ? (clear ? 1 : 0.38) : k * (strung && on ? 0.86 + 0.2 * Math.sin(now / 900 + d * 2.4) : 1), ink = bg.map((v, i) => v + (to[i] - v) * by), side = s * (0.84 + (d === one ? 0.14 : up * 0.08));
        if (strung && on) lamps.push({ x: x + s / 2, y: y + s / 2, side, ink, far: s * (0.8 + shades[d] * 0.12), much: Math.min(1, by) * calm * t * (shades[d] / 4), which: d % LIGHTS });
        else square(x + s / 2, y + s / 2, side, ink);
      }
      if (!lamps.length) return;
      // the light the bulbs throw, and then the bulbs over it, so they stay sharp
      const light = bulbs.map((c) => { const g = b2.createRadialGradient(0, 0, 0.3, 0, 0, 1); g.addColorStop(0, `rgb(${c.map(Math.round).join(" ")} / 0.42)`); g.addColorStop(1, `rgb(${c.map(Math.round).join(" ")} / 0)`); return g; });
      for (const { x, y, far, much, which } of lamps) {
        b2.save();
        b2.translate(x, y);
        b2.scale(far, far);
        b2.globalAlpha = much;
        b2.fillStyle = light[which];
        b2.fillRect(-1, -1, 2, 2);
        b2.restore();
      }
      for (const { x, y, side, ink } of lamps) square(x, y, side, ink);
    };

    const finish = () => {
      if (done) return;
      done = true;
      ended = performance.now();
      done = true;
      head = today;
      setCount(activity.total);
      told.current?.();
    };
    const point = (to: Spot) => {
      if (!done) {
        // a hand on the dial doesn't have to wait for the plane
        for (let i = 0; i <= today; i++) born[i] = Math.min(born[i], performance.now());
        finish();
      }
      wave = -1;
      if (to && "day" in to) to = { day: Math.min(today, Math.max(0, to.day)) };
      if (JSON.stringify(to) === JSON.stringify(here)) return;
      here = to;
      setSpot(to);
      if (to && "day" in to) {
        const k = long[to.day] ?? 0;
        beat = 0.25 + k * 0.75;
        pluck(k);
        if (hold) navigator.vibrate?.(k > 0.6 ? 12 : 5);
      }
      wake();
    };
    const again = () => {
      born.fill(Infinity);
      head = -1; noted = 0; start = 0; done = false; wave = -1; glide = 0; here = null; at = 0;
      setSpot(null);
      setCount(0);
      play("whoosh");
      wake();
    };

    const frame = (now: number) => {
      const dt = Math.min(50, now - (prev || now));
      prev = now;
      start ||= now;
      if (!done) {
        const t = calm ? 1 : Math.max(0, (now - start - wait) / FLIGHT), to = Math.floor(smooth(Math.min(1, t)) * (today + 1)) - 1;
        for (let i = head + 1; i <= Math.min(today, to); i++) born[i] = calm ? 0 : now;
        if (to > head) {
          head = to;
          setCount(Math.round((sum[Math.min(today, to)] / Math.max(1, sum[today])) * activity.total));
          // the year plays its own tune: a busy week is a high note
          if (!calm && to - noted >= 9) { const week = long.slice(noted, to); noted = to; beat = Math.max(...week, 0) * 0.6; pluck(week.reduce((a, b) => a + b, 0) / week.length, 0.7); }
        }
        if (t >= 1) { finish(); if (!calm) { play("ding"); wave = 0; } }
        wait = t >= 1 ? 150 : wait;
      }
      if (glide) {
        pos = (pos + glide * dt + n) % n;
        glide *= Math.exp(-dt / 520);
        if (pos > today + 1) pos = glide > 0 ? 0 : today;
        point({ day: Math.floor(pos) });
        if (Math.abs(glide) < 0.006) glide = 0;
      }
      // one swell runs round after landing, to show the days can be touched
      if (wave >= 0 && (wave += dt / 1900) > 1) wave = -1;
      const one = day(), month = here && "month" in here ? here.month : -1, ease = calm ? 1 : 1 - Math.exp(-dt / 55);
      let moving = false;
      for (let i = 0; i < n; i++) {
        const mid = one ?? (wave >= 0 ? wave * (today + 12) - 6 : null), away = mid === null ? 99 : Math.min(Math.abs(i - mid), n - Math.abs(i - mid));
        const goal = month >= 0 ? (monthOf[i] === month ? 0.55 : 0) : mid === null ? 0 : Math.exp(-((away / 5) ** 2)) * (one === null ? 0.7 : 1);
        if (Math.abs(goal - lift[i]) > 0.002) { lift[i] += (goal - lift[i]) * ease; moving = true; } else lift[i] = goal;
      }
      beat *= Math.exp(-dt / 130);
      if (paints !== wanted) {
        let left = 0;
        paints = paints.map((p, i) => p.map((v, k) => { const d = wanted[i][k] - v; left = Math.max(left, Math.abs(d)); return v + d * (calm ? 1 : 1 - Math.exp(-dt / 110)); }));
        if (left < 1) paints = wanted;
        moving = true;
      }
      const goal = angle(one ?? (month >= 0 ? Math.min(today, letters[month].from) : Math.max(0, head)), n);
      let turn = goal - at;
      if (done && Math.abs(turn) > Math.PI) turn -= Math.sign(turn) * Math.PI * 2; // the short way round
      at = done && !calm ? (at + turn * (1 - Math.exp(-dt / 70)) + Math.PI * 2) % (Math.PI * 2) : goal;
      paint(now);
      // the graph only needs painting while something in it changes
      const busy = moving || !done || now - ended < SPRING + 100, twinkle = !calm && !!SUN[sun].lights && now - lit > 80;
      if (busy || stale || twinkle) { lit = now; paintBack(now); stale = busy; }
      // with less motion it is drawn once, and again when something changes
      raf = calm && done && !moving ? 0 : requestAnimationFrame(frame);
    };
    let lit = 0; // when the lights last twinkled
    let wait = 700; // the scene is still being wiped in; flying again needn't wait
    const wake = () => { if (!raf) { prev = 0; raf = requestAnimationFrame(frame); } };

    visit.current = (s) => { glide = 0; point(s); };
    dye.current = (s) => { wanted = inks(SUN[s]); wake(); };

    // ── Hands ──
    const where = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
      return { r: Math.hypot(x, y) / (b.width / 2) / 0.93, d: ((Math.atan2(x, -y) / (Math.PI * 2) + 1) % 1) * n };
    };
    const down = (e: PointerEvent) => {
      const { r, d } = where(e);
      hold = { x: e.clientX, y: e.clientY, r, moved: false, t: e.timeStamp, v: 0 };
      el.setPointerCapture(e.pointerId);
      glide = 0;
      if (r > DIAL.base) { pos = d; point({ day: Math.floor(d) }); }
    };
    const move = (e: PointerEvent) => {
      const { r, d } = where(e);
      if (!hold) {
        // a mouse can look without pressing
        if (e.pointerType !== "mouse" || !done || glide) return;
        el.style.cursor = r < DIAL.base ? "pointer" : "";
        if (r > DIAL.base && r < 1.1) point({ day: Math.floor(d) });
        else if (day() !== null) point(null);
        return;
      }
      if (!hold.moved) {
        if (Math.hypot(e.clientX - hold.x, e.clientY - hold.y) < 6) return;
        hold.moved = true;
        pos = d;
        hold.t = e.timeStamp;
      }
      if (r < 0.16) return; // too near the middle to say which way
      let by = d - pos;
      if (Math.abs(by) > n / 2) by -= Math.sign(by) * n;
      const ms = Math.max(1, e.timeStamp - hold.t);
      hold.v = hold.v * 0.6 + (by / ms) * 0.4;
      hold.t = e.timeStamp;
      pos = d;
      point({ day: Math.floor(d) });
    };
    const up = (e: PointerEvent) => {
      const h = hold;
      hold = null;
      if (!h) return;
      if (h.moved) {
        // let go while moving and it glides on, day by day
        if (!calm && e.timeStamp - h.t < 90 && Math.abs(h.v) > 0.03) { glide = Math.max(-0.45, Math.min(0.45, h.v)); wake(); }
      } else if (e.type === "pointerup" && h.r < DIAL.disc) {
        if (here) point(null);
        else if (done) again();
      } else if (e.type === "pointerup" && h.r < DIAL.base) {
        const m = monthOf[Math.min(n - 1, Math.floor(where(e).d))];
        if (m <= monthOf[today]) { point(here && "month" in here && here.month === m ? null : { month: m }); play("pop"); }
      }
    };
    const leave = (e: PointerEvent) => { if (e.pointerType === "mouse" && !hold && !glide) point(null); };

    const fitIn = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      size = canvas.clientWidth;
      canvas.width = canvas.height = Math.round(size * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      lay();
      wake();
    };
    const watch = new ResizeObserver(fitIn);
    watch.observe(canvas);
    if (back) watch.observe(back);
    const words = back?.parentElement?.querySelector(".tb-words"), settle = setTimeout(() => { lay(); wake(); }, 1300); // once the words have slid in
    if (words) watch.observe(words);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
      watch.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
    };
  }, [activity, field, landed, n, today, year]);

  useEffect(() => dye.current(colour), [colour]);

  const day = spot && "day" in spot ? spot.day : null, month = spot && "month" in spot ? spot.month : null;
  const shown = day !== null ? (activity.days[day] ?? 0) : month !== null ? activity.days.reduce((a, d, i) => a + (new Date(dateOf(year, i)).getUTCMonth() === month ? d : 0), 0) : count;
  const text = num(shown), when = day !== null ? dayMonth(dateOf(year, day)) : month !== null ? MONTHS[month] : "";
  const places = [...new Set(landed.filter((l) => l.day === day).map((l) => l.name))];
  const tag = places.length ? `Merged by ${places.length > 1 ? `${places.length} projects` : places[0]}` : "";
  const { on, ink, bg, glow } = SUN[colour];
  return (
    <div className="grid size-full place-items-center">
      <div
        ref={root} data-hold role="slider" tabIndex={0} aria-label="Day of the year" aria-valuemin={1} aria-valuemax={today + 1} aria-valuenow={(day ?? today) + 1}
        aria-valuetext={when ? `${when}: ${many(shown, "contribution")}${tag ? `. ${tag}` : ""}` : `${many(activity.total, "contribution")} in ${year}`} className="tb-sun"
        onKeyDown={(e) => {
          const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 30, PageDown: -30 }[e.key];
          if (e.key === "Escape") return visit.current(null);
          if (!step) return;
          e.preventDefault();
          e.stopPropagation();
          visit.current({ day: day === null ? (step > 0 ? 0 : today) : day + step });
        }}
      >
        {glow ? <i className="tb-sun-glow" style={{ background: `radial-gradient(${glow}66, ${glow}1c 45%, transparent 70%)` }} aria-hidden /> : null}
        <canvas ref={sheet} aria-hidden />
        <div className="tb-sun-in" style={{ color: on }} aria-hidden>
          <b style={{ fontSize: `${Math.min(15.4, 36.5 / (text.length * 0.78))}cqw` }}>{text}</b>
          <span>{shown === 1 ? "contribution" : "contributions"}</span>
          <em>{when ? (month !== null ? `in ${when}` : `on ${when}`) : `in ${year}`}</em>
        </div>
        {tag && <span key={tag} className="tb-sun-tag" style={{ background: ink, color: bg }} aria-hidden>{tag}</span>}
      </div>
    </div>
  );
}
