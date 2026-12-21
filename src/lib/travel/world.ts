import { hash, rng } from "../rand";
import type { Stop } from "./trip";

// A small planet where every project is an island. The canvas globe and the
// share images both draw from here, so they show the same world. Pure.

export type V3 = [number, number, number];
const RAD = Math.PI / 180;
export const at = (lat: number, lon: number): V3 => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export type Island = { stop: Stop | null; lat: number; lon: number; pos: V3; size: number; coast: V3[]; shelf: V3[]; high: V3[] };

/** More stops than this and the globe stops being readable. */
export const MAX_STOPS = 16;

/** A wobbly coastline `deg` degrees across, around a point. */
function coast(c: V3, deg: number, seed: number, scale = 1, n = 56): V3[] {
  const r = rng(seed);
  const e = norm(cross([0.01, 1, 0.02], c)), u = cross(c, e);
  const amp = [0.2, 0.14, 0.1, 0.06, 0.04].map((a) => a * (0.6 + r() * 0.8)), ph = amp.map(() => r() * 6.3), sq = 0.72 + r() * 0.5;
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * 2 * Math.PI;
    const w = scale * deg * RAD * (1 + amp.reduce((s, a, k) => s + a * Math.sin((k + 2) * t + ph[k]), 0));
    const x = Math.cos(t) * w * sq, y = (Math.sin(t) * w) / Math.sqrt(sq);
    return norm([c[0] + e[0] * x + u[0] * y, c[1] + e[1] * x + u[1] * y, c[2] + e[2] * x + u[2] * y]);
  });
}

export function buildWorld(all: Stop[], login: string): { islands: Island[]; islets: Island[]; left: number } {
  const keep = new Set([...all].sort((a, b) => b.count - a.count).slice(0, MAX_STOPS));
  const stops = all.filter((s) => keep.has(s));
  const n = stops.length, max = Math.max(...stops.map((s) => s.count));
  const r = rng(hash(`world:${login}`));
  const around = n <= 7;
  const make = (stop: Stop | null, lat: number, lon: number, size: number, seed: number): Island => {
    const pos = at(lat, lon);
    return { stop, lat, lon, pos, size, coast: coast(pos, size, seed), shelf: coast(pos, size, seed, 1.32), high: coast(pos, size, seed, 0.55) };
  };
  const islands = stops.map((s, i) => {
    // few stops go once round the equator; many wind down from north to south
    const lat = around ? (i % 2 ? -1 : 1) * (12 + r() * 16) : 48 - (96 * i) / (n - 1) + (r() - 0.5) * 9;
    const lon = around ? i * Math.min(58, Math.max(25, 150 / Math.max(1, n - 1))) + (r() - 0.5) * 6 : i * 47 + (r() - 0.5) * 8;
    return make(s, lat, lon, (around ? 9 : 6.5) + (around ? 6 : 4) * Math.sqrt(s.count / max), hash(s.repo));
  });
  const islets: Island[] = [];
  for (let i = 0; i < 260 && islets.length < 46; i++) {
    const lat = Math.asin(r() * 2 - 1) / RAD, lon = r() * 360, size = 0.9 + r() * r() * 4.6, p = at(lat, lon);
    if ([...islands, ...islets].every((o) => dot(o.pos, p) < Math.cos((o.size * 1.6 + size * 1.6) * RAD))) islets.push(make(null, lat, lon, size, i * 97 + 3));
  }
  return { islands, islets, left: all.length - n };
}

/** Turns the globe so that lat/lon faces the viewer. */
export function facing(lat: number, lon: number) {
  const cl = Math.cos(lon * RAD), sl = Math.sin(lon * RAD), ca = Math.cos(lat * RAD), sa = Math.sin(lat * RAD);
  return ([x, y, z]: V3): V3 => {
    const x1 = x * cl - z * sl, z1 = x * sl + z * cl;
    return [x1, y * ca - z1 * sa, y * sa + z1 * ca];
  };
}

/** Point t of the way along a flight, lifted off the ground. */
export function along(a: V3, b: V3, t: number): { p: V3; h: number } {
  const w = Math.acos(Math.min(1, Math.max(-1, dot(a, b)))), s = Math.sin(w) || 1;
  const k = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s;
  return { p: norm([a[0] * k + b[0] * q, a[1] * k + b[1] * q, a[2] * k + b[2] * q]), h: 1 + Math.sin(Math.PI * t) * Math.min(0.17, 0.05 + w * 0.09) };
}

export const toLatLon = ([x, y, z]: V3) => ({ lat: Math.asin(y) / RAD, lon: Math.atan2(x, z) / RAD });

/** An outline as screen points on a unit disc, or null when it's round the back. */
export function outline(pts: V3[], turn: (p: V3) => V3): [number, number][] | null {
  let seen = false;
  const out = pts.map((p): [number, number] => {
    const [x, y, z] = turn(p);
    if (z > 0) { seen = true; return [x, -y]; }
    const l = Math.hypot(x, y) || 1;
    return [x / l, -y / l];
  });
  return seen ? out : null;
}

/** Latitude and longitude lines, as runs of points. */
export const GRID: V3[][] = [
  ...[-60, -30, 0, 30, 60].map((lat) => Array.from({ length: 73 }, (_, i) => at(lat, i * 5))),
  ...Array.from({ length: 12 }, (_, k) => Array.from({ length: 33 }, (_, i) => at(-80 + i * 5, k * 30))),
];

/** Paper plane pointing right, centred on 0,0. */
export const PLANE = "M15 0L-11 -10.500L-6.500 -1.200L-6.500 1.200L-11 10.500Z";
