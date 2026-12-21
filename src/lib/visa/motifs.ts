import type { Motif } from "../design/schema";
import { hash, rng } from "../rand";

// Engraved scenery for a visa. The project picks the landscape; the holder's
// merges shape it, so no two visas are alike: every peak, wave and tower is a
// pull request that landed.

export type Activity = { at: string; size: number };
type Scene = { x: number; y: number; w: number; h: number };

/** Merges laid out left to right in time, as smooth bumps. */
function terrain(activity: Activity[]) {
  const ts = activity.map((a) => Date.parse(a.at));
  const min = Math.min(...ts), max = Math.max(...ts);
  const bumps = activity.map((a, i) => ({
    x: max === min ? 0.5 : 0.1 + ((ts[i] - min) / (max - min)) * 0.8,
    h: 0.45 + Math.min(1, Math.log10(10 + a.size) / 2.9) * 0.55,
  }));
  const width = 0.028 + 0.09 / Math.sqrt(activity.length);
  const raw = (t: number) => bumps.reduce((s, b) => s + b.h * Math.exp(-((t - b.x) ** 2) / (2 * width * width)), 0);
  let peak = 0;
  for (let i = 0; i <= 100; i++) peak = Math.max(peak, raw(i / 100));
  return { at: (t: number) => raw(t) / peak, bumps };
}

const f1 = (v: number) => v.toFixed(1);

export type Lines = { d: string; tone: 0 | 1; width: number; fill?: boolean }[];

export function scenery(motif: Motif, seedText: string, activity: Activity[], s: Scene): Lines {
  const r = rng(hash(seedText));
  const land = terrain(activity);
  const wob = [r() * 9, r() * 9, r() * 9, r() * 9];
  const noise = (t: number, l: number) =>
    0.5 * Math.sin(t * 17 + wob[0] + l * 0.55) + 0.3 * Math.sin(t * 41 + wob[1] - l * 0.9) + 0.2 * Math.sin(t * 83 + wob[2] + l * 1.7);
  const out: Lines = [];

  if (motif === "ridges") {
    const N = 40;
    for (let l = 0; l < N; l++) {
      const depth = l / (N - 1);
      const y0 = s.y + s.h * (0.32 + 0.7 * depth);
      const amp = s.h * (0.1 + 0.24 * Math.sin(Math.PI * Math.min(1, depth * 1.15 + 0.08)));
      const drift = (r() - 0.5) * 0.06;
      let d = "";
      for (let i = 0; i <= 118; i++) {
        const t = i / 118;
        const v = land.at(Math.min(1, Math.max(0, t + drift))) * (0.75 + 0.25 * noise(t, l)) + 0.045 * noise(t * 2, l) + 0.03;
        d += `${i ? "L" : "M"}${f1(s.x + t * s.w)} ${f1(y0 - v * amp)}`;
      }
      out.push({ d: `${d}V${f1(s.y + s.h * 1.1)}H${s.x}Z`, tone: l % 5 === 0 ? 1 : 0, width: 0.9 + depth * 0.7, fill: true });
    }
  } else if (motif === "tides") {
    const N = 58;
    for (let l = 0; l < N; l++) {
      const depth = l / (N - 1);
      const y0 = s.y + s.h * (0.1 + 0.92 * depth);
      let d = "";
      for (let i = 0; i <= 118; i++) {
        const t = i / 118;
        const swell = land.at(t);
        const v = Math.sin(t * (20 - depth * 9) + l * 0.42 + wob[0]) * (3 + swell * 19) + Math.sin(t * 9 - l * 0.2 + wob[1]) * 7 * (1 - depth * 0.5);
        d += `${i ? "L" : "M"}${f1(s.x + t * s.w)} ${f1(y0 + v)}`;
      }
      out.push({ d, tone: l % 4 === 3 ? 1 : 0, width: 0.8 + depth * 1.1 });
    }
  } else if (motif === "orbits") {
    const cx = s.x + s.w * (0.3 + r() * 0.4), cy = s.y + s.h * 0.55, tilt = (r() - 0.5) * 0.9;
    const N = 34;
    for (let l = 1; l <= N; l++) {
      const a = (l / N) * s.w * 0.78, b = a * (0.36 + 0.02 * Math.sin(l));
      let d = "";
      for (let i = 0; i <= 120; i++) {
        const t = (i / 120) * 2 * Math.PI;
        const x = a * Math.cos(t), y = b * Math.sin(t);
        d += `${i ? "L" : "M"}${f1(cx + x * Math.cos(tilt) - y * Math.sin(tilt))} ${f1(cy + x * Math.sin(tilt) + y * Math.cos(tilt))}`;
      }
      out.push({ d, tone: l % 6 === 0 ? 1 : 0, width: l % 6 === 0 ? 1.7 : 0.8 });
    }
    let planets = "";
    land.bumps.slice(-36).forEach((b, i) => {
      const l = 6 * (1 + (i % 5)), a = (l / N) * s.w * 0.78, bb = a * (0.36 + 0.02 * Math.sin(l));
      const t = b.x * 2 * Math.PI + i * 2.4, x = a * Math.cos(t), y = bb * Math.sin(t), q = 3.5 + b.h * 8;
      const px = cx + x * Math.cos(tilt) - y * Math.sin(tilt), py = cy + x * Math.sin(tilt) + y * Math.cos(tilt);
      planets += `M${f1(px - q)} ${f1(py)}a${f1(q)} ${f1(q)} 0 1 0 ${f1(2 * q)} 0a${f1(q)} ${f1(q)} 0 1 0 ${f1(-2 * q)} 0Z`;
    });
    out.push({ d: `${planets}M${f1(cx - 26)} ${f1(cy)}a26 26 0 1 0 52 0a26 26 0 1 0 -52 0Z`, tone: 1, width: 1.6, fill: true });
  } else if (motif === "contours") {
    const peaks = land.bumps.length > 7 ? land.bumps.filter((_, i) => i % Math.ceil(land.bumps.length / 7) === 0) : land.bumps;
    const hills = peaks.map((b, i) => ({ x: s.x + b.x * s.w, y: s.y + s.h * (0.28 + 0.5 * (((i * 0.618 + r() * 0.2) % 1))), h: b.h }));
    // marching squares over a height field
    const NX = 84, NY = 56, dx = (s.w * 1.04) / NX, dy = (s.h * 1.04) / NY, ox = s.x - s.w * 0.02, oy = s.y - s.h * 0.02;
    const height = (x: number, y: number) =>
      hills.reduce((a, q) => a + q.h * Math.exp(-(((x - q.x) / (s.w * 0.17)) ** 2 + ((y - q.y) / (s.h * 0.24)) ** 2)), 0) +
      0.12 * Math.sin(x * 0.019 + wob[0]) * Math.cos(y * 0.023 + wob[1]) + 0.05 * Math.sin(x * 0.05 + y * 0.04 + wob[2]);
    const grid = Array.from({ length: NY + 1 }, (_, j) => Array.from({ length: NX + 1 }, (_, i) => height(ox + i * dx, oy + j * dy)));
    const top = Math.max(...grid.flat()), low = Math.min(...grid.flat());
    const N = 22;
    for (let l = 1; l < N; l++) {
      const v = low + ((top - low) * l) / N;
      let d = "";
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const q = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
        const x = ox + i * dx, y = oy + j * dy;
        const cuts: [number, number][] = [];
        const k = (a: number, b: number) => (v - a) / (b - a);
        if (q[0] > v !== q[1] > v) cuts.push([x + dx * k(q[0], q[1]), y]);
        if (q[1] > v !== q[2] > v) cuts.push([x + dx, y + dy * k(q[1], q[2])]);
        if (q[3] > v !== q[2] > v) cuts.push([x + dx * k(q[3], q[2]), y + dy]);
        if (q[0] > v !== q[3] > v) cuts.push([x, y + dy * k(q[0], q[3])]);
        for (let c = 0; c + 1 < cuts.length; c += 2) d += `M${f1(cuts[c][0])} ${f1(cuts[c][1])}L${f1(cuts[c + 1][0])} ${f1(cuts[c + 1][1])}`;
      }
      out.push({ d, tone: l % 5 === 0 ? 1 : 0, width: l % 5 === 0 ? 1.9 : 0.95 });
    }
  } else {
    // skyline: hatched towers, one row in front of the other
    const cols = 30;
    for (let row = 0; row < 3; row++) {
      const base = s.y + s.h * (0.78 + row * 0.13), cw = s.w / cols;
      let outline = `M${s.x} ${f1(base + 60)}`, hatch = "";
      for (let c = 0; c < cols; c++) {
        const t = (c + 0.5) / cols;
        const h = s.h * (0.05 + (0.5 - row * 0.12) * land.at(Math.min(1, Math.max(0, t + (row - 1) * 0.05))) * (0.72 + r() * 0.28) + r() * 0.07);
        const x = s.x + c * cw, y = base - h;
        outline += `L${f1(x)} ${f1(y)}L${f1(x + cw)} ${f1(y)}`;
        for (let q = 1; q < 6; q++) hatch += `M${f1(x + (cw * q) / 6)} ${f1(y + 3 + r() * h * 0.3)}V${f1(base + 60)}`;
      }
      out.push({ d: `${outline}L${s.x + s.w} ${f1(base + 60)}Z`, tone: row === 1 ? 1 : 0, width: 1.6, fill: true });
      out.push({ d: hatch, tone: row === 1 ? 1 : 0, width: 0.8 });
    }
  }
  return out;
}
