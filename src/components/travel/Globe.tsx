"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mix } from "@/lib/design/schema";
import { dayMonth, many, type Trip } from "@/lib/travel/trip";
import { along, buildWorld, facing, GRID, outline, PLANE, toLatLon, type Island, type V3 } from "@/lib/travel/world";
import { play } from "@/components/sound";
import { still } from "./still";

type View = { lat: number; lon: number };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const turnTo = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

/** The planet: flies the year's route by itself, then it's yours to spin. */
export function Globe({ trip, onArrive }: { trip: Trip; onArrive: (stops: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useMemo(() => buildWorld(trip.stops, trip.login), [trip]);
  const [open, setOpen] = useState<number | null>(null);
  const api = useRef<{ fly: () => void; show: (i: number) => void } | null>(null);
  const [landed, setLanded] = useState(false);
  const arrive = useRef(onArrive);
  useEffect(() => {
    arrive.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    const el = canvas.current!, g = el.getContext("2d")!;
    const { islands, islets } = world, n = islands.length;
    const quiet = still();
    const plane = new Path2D(PLANE);
    const print = getComputedStyle(document.documentElement).getPropertyValue("--font-print-face") || "sans-serif";
    let W = 0, H = 0, R = 0, cx = 0, cy = 0, raf = 0, last = 0, clock = 0, reached = 0;
    let view: View = { lat: 14, lon: islands[0].lon - 50 }, spin = { x: 0, y: 0 }, goal: View | null = null;
    let drag: { x: number; y: number; moved: number } | null = null;
    const leg = clamp(11500 / Math.max(1, n - 1), 620, 1750), hold = 260, intro = 900;
    const total = intro + (n - 1) * (leg + hold);
    let flying = true;
    const rings: { i: number; at: number }[] = [];

    const stars = Array.from({ length: 170 }, (_, i) => ({ x: (i * 0.6180339) % 1, y: (i * 0.7548776 + 0.13) % 1, r: 0.4 + ((i * 37) % 10) / 9, p: i }));

    const size = () => {
      const b = el.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = b.width; H = b.height; el.width = W * d; el.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      R = Math.min(W * 0.43, H * 0.43); cx = W / 2; cy = H / 2;
    };

    function reach(i: number) {
      if (i <= reached && i !== 0) return;
      reached = Math.max(reached, i);
      rings.push({ i, at: performance.now() });
      play("tick");
      arrive.current(i + 1);
    }

    function position(): { p: V3; h: number; from: number; t: number } {
      const t = clock - intro;
      if (n === 1 || t <= 0) return { p: islands[0].pos, h: 1, from: 0, t: 0 };
      const i = Math.min(n - 2, Math.floor(t / (leg + hold)));
      const k = Math.min(1, (t - i * (leg + hold)) / leg);
      return { ...along(islands[i].pos, islands[i + 1].pos, ease(k)), from: i, t: ease(k) };
    }

    const trace = (pts: [number, number][]) => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(cx + x * R, cy + y * R) : g.moveTo(cx + x * R, cy + y * R)));
      g.closePath();
    };

    function draw(now: number) {
      const dt = Math.min(50, now - last || 16);
      last = now;
      if (flying) {
        clock += dt;
        const { p, from, t } = position();
        if (clock > intro * 0.6 && reached === 0 && !rings.length) reach(0);
        if (t >= 1) reach(from + 1);
        if (!drag) {
          const to = toLatLon(p);
          view.lon += turnTo(view.lon, to.lon) * Math.min(1, dt / 260);
          view.lat += (to.lat * 0.55 + 6 - view.lat) * Math.min(1, dt / 420);
        }
        if (clock >= total) { flying = false; setLanded(true); }
      } else if (goal && !drag) {
        view.lon += turnTo(view.lon, goal.lon) * Math.min(1, dt / 220);
        view.lat += (goal.lat - view.lat) * Math.min(1, dt / 220);
      } else if (!drag) {
        view.lon += spin.x * dt + (quiet ? 0 : dt * 0.0028);
        view.lat = clamp(view.lat + spin.y * dt, -70, 70);
        spin = { x: spin.x * 0.95, y: spin.y * 0.95 };
      }

      const turn = facing(view.lat, view.lon);
      g.clearRect(0, 0, W, H);
      for (const s of stars) {
        g.globalAlpha = 0.35 + 0.35 * Math.sin(now / 900 + s.p);
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc((((s.x - view.lon / 900) % 1) + 1) % 1 * W, s.y * H, s.r, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      const glow = g.createRadialGradient(cx, cy, R * 0.94, cx, cy, R * 1.22);
      glow.addColorStop(0, "rgba(157,184,255,.6)");
      glow.addColorStop(0.35, "rgba(157,184,255,.2)");
      glow.addColorStop(1, "rgba(157,184,255,0)");
      g.fillStyle = glow;
      g.beginPath(); g.arc(cx, cy, R * 1.22, 0, 7); g.fill();
      const sea = g.createRadialGradient(cx - R * 0.3, cy - R * 0.45, R * 0.1, cx, cy, R * 1.12);
      sea.addColorStop(0, "#4672e6"); sea.addColorStop(0.55, "#2140ab"); sea.addColorStop(1, "#0d1858");
      g.fillStyle = sea;
      g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();

      g.strokeStyle = "rgba(201,214,255,.24)";
      g.lineWidth = 1;
      g.beginPath();
      for (const line of GRID) {
        let pen = false;
        for (const p of line) {
          const [x, y, z] = turn(p);
          if (z > 0) { if (pen) g.lineTo(cx + x * R, cy - y * R); else g.moveTo(cx + x * R, cy - y * R); pen = true; } else pen = false;
        }
      }
      g.stroke();

      for (const o of islets) {
        const c = outline(o.coast, turn);
        if (!c) continue;
        trace(c); g.fillStyle = "rgba(150,164,226,.3)"; g.fill();
      }
      islands.forEach((o, i) => {
        const s = outline(o.shelf, turn), c = outline(o.coast, turn), h = outline(o.high, turn);
        if (!s || !c || !h) return;
        const been = i <= reached && rings.length > 0;
        trace(s); g.fillStyle = "rgba(255,255,255,.12)"; g.fill();
        trace(c); g.fillStyle = been ? mix(o.stop!.inks[0], "#ffffff", 0.18) : "#7f8bd0"; g.fill();
        g.strokeStyle = been ? "#fff6e6" : "rgba(255,246,230,.45)"; g.lineWidth = been ? 2.2 : 1.2; g.stroke();
        trace(h); g.strokeStyle = "rgba(255,246,230,.5)"; g.lineWidth = 1; g.stroke();
      });

      // the trail so far
      const { p, h, from, t } = position();
      g.setLineDash([0.1, 8]); g.lineCap = "round"; g.lineWidth = 3.4; g.strokeStyle = "#ffd778";
      g.beginPath();
      for (let i = 0; i <= Math.min(from, n - 2); i++) {
        const end = i < from || !flying ? 1 : t;
        let pen = false;
        for (let k = 0; k <= 44 * end; k++) {
          const a = along(islands[i].pos, islands[i + 1].pos, k / 44), [x, y, z] = turn(a.p);
          if (z > 0 || Math.hypot(x, y) * a.h > 1) { const X = cx + x * a.h * R, Y = cy - y * a.h * R; if (pen) g.lineTo(X, Y); else g.moveTo(X, Y); pen = true; } else pen = false;
        }
      }
      g.stroke();
      g.setLineDash([]);

      // rings where it touched down
      for (const q of rings) {
        const a = (now - q.at) / 900;
        if (a > 1) continue;
        const [x, y, z] = turn(islands[q.i].pos);
        if (z < 0) continue;
        g.globalAlpha = 1 - a; g.strokeStyle = "#ffd778"; g.lineWidth = 3;
        g.beginPath(); g.arc(cx + x * R, cy - y * R, 8 + a * R * 0.32, 0, 7); g.stroke(); g.globalAlpha = 1;
      }

      g.textAlign = "center"; g.lineJoin = "round";
      islands.forEach((o, i) => {
        if (!(i <= reached && rings.length)) return;
        const [x, y, z] = turn(o.pos);
        if (z < 0.18) return;
        const X = cx + x * R, Y = cy - y * R, fs = clamp(R * 0.066, 13, 23);
        g.globalAlpha = clamp((z - 0.18) * 4, 0, 1);
        g.fillStyle = "#fff6e6"; g.beginPath(); g.arc(X, Y, 4.5, 0, 7); g.fill();
        g.font = `800 ${fs}px ${print}`; g.strokeStyle = "#0b1440"; g.lineWidth = 5;
        const ly = Y + R * o.size * 0.0175 * 1.1 + fs;
        const name = o.stop!.name.length > 18 ? `${o.stop!.name.slice(0, 17)}…` : o.stop!.name;
        g.strokeText(name.toUpperCase(), X, ly); g.fillText(name.toUpperCase(), X, ly);
        g.globalAlpha = 1;
      });

      // the plane, nose along the route
      const [x, y, z] = turn(p);
      if (z > 0 || Math.hypot(x, y) * h > 1) {
        const X = cx + x * h * R, Y = cy - y * h * R;
        let dir = 0;
        if (n > 1) {
          const j = Math.min(from, n - 2), a = along(islands[j].pos, islands[j + 1].pos, clamp(t - 0.02, 0, 0.96)), b = along(islands[j].pos, islands[j + 1].pos, clamp(t + 0.02, 0.04, 1));
          const [ax, ay] = turn(a.p), [bx, by] = turn(b.p);
          dir = Math.atan2(-(by * b.h - ay * a.h), bx * b.h - ax * a.h);
        }
        const s = clamp(R / 190, 0.85, 1.7) * (1 + (h - 1) * 3);
        g.save(); g.translate(X + (h - 1) * 40, Y + (h - 1) * 90 + 3); g.rotate(dir); g.scale(s, s); g.globalAlpha = 0.3; g.fillStyle = "#020514"; g.fill(plane); g.restore();
        g.save(); g.translate(X, Y); g.rotate(dir); g.scale(s, s); g.fillStyle = "#fff"; g.strokeStyle = "#0b1440"; g.lineWidth = 1.6; g.stroke(plane); g.fill(plane); g.restore();
      }
      raf = requestAnimationFrame(draw);
    }

    const near = (x: number, y: number) => {
      const turn = facing(view.lat, view.lon);
      let best = -1, dist = 1e9;
      islands.forEach((o: Island, i) => {
        const [a, b, z] = turn(o.pos);
        if (z < 0.1) return;
        const d = Math.hypot(cx + a * R - x, cy - b * R - y) / (R * o.size * 0.0175 + 14);
        if (d < 1.25 && d < dist) { best = i; dist = d; }
      });
      return best;
    };
    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; goal = null; spin = { x: 0, y: 0 }; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      if (!drag) { el.style.cursor = near(e.clientX - b.left, e.clientY - b.top) >= 0 ? "pointer" : "grab"; return; }
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
      view = { lon: view.lon - (dx / R) * 57, lat: clamp(view.lat + (dy / R) * 57, -70, 70) };
      spin = { x: (-dx / R) * 57 / 16, y: ((dy / R) * 57) / 16 };
    };
    const up = (e: PointerEvent) => {
      if (drag && drag.moved < 7) {
        const b = el.getBoundingClientRect(), i = near(e.clientX - b.left, e.clientY - b.top);
        if (i >= 0) api.current?.show(i); else setOpen(null);
      }
      drag = null;
    };
    const finish = () => { flying = false; clock = total; islands.forEach((_, i) => { if (i > reached || !rings.length) rings.push({ i, at: -1e6 }); }); reached = n - 1; arrive.current(n); setLanded(true); };
    api.current = {
      fly: () => { clock = 0; reached = 0; rings.length = 0; flying = true; goal = null; setLanded(false); setOpen(null); },
      show: (i) => { if (flying) finish(); goal = { lat: islands[i].lat * 0.7, lon: islands[i].lon }; setOpen(i); play("tick"); },
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    if (quiet) { const c = islands[Math.floor((n - 1) / 2)]; view = { lat: c.lat * 0.4, lon: c.lon }; finish(); }
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
  }, [world]);

  const stop = open === null ? null : world.islands[open].stop!;
  return (
    <div className="relative size-full" data-hold>
      <canvas ref={canvas} className="size-full touch-none" aria-label={`A globe with ${many(trip.stops.length, "project")} on it`} role="img" />
      {stop ? (
        <div key={stop.repo} className="tb-pop absolute inset-x-2 bottom-1 mx-auto max-w-sm rounded-2xl bg-white p-4 text-ink shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <p className="text-lg leading-tight font-extrabold [overflow-wrap:anywhere]" style={{ color: stop.inks[0] }}>{stop.repo}</p>
            <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-semibold text-white" style={{ background: stop.inks[0] }}>{stop.standing}</span>
          </div>
          <p className="mt-1.5 text-[15px] leading-snug">{stop.did}</p>
          <p className="mt-1 text-sm text-ink-soft">{`${many(stop.count, "merge")}, first on ${dayMonth(stop.date)}${stop.isNew ? ". Your first year here." : ""}`}</p>
        </div>
      ) : landed && (
        <div className="absolute inset-x-0 bottom-1 flex justify-center">
          <button type="button" onClick={() => api.current?.fly()} className="tb-pop cursor-pointer rounded-full bg-white/12 px-4 py-2 text-[15px] font-semibold text-white backdrop-blur transition hover:bg-white/25">Fly it again</button>
        </div>
      )}
      <ul className="sr-only">
        {world.islands.map((o, i) => <li key={o.stop!.repo}><button type="button" onClick={() => api.current?.show(i)}>{`${o.stop!.repo}, ${many(o.stop!.count, "merge")}`}</button></li>)}
      </ul>
    </div>
  );
}
