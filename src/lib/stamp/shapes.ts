import type { Shape } from "../design/schema";
import { r2 } from "../rand";

// Stamp outlines on a 320 canvas centred on (160,160). `path(i)` is the
// outline moved inwards by i; `half(y)` is how much room text has at a height.

const C = 160;
type P = [number, number];

function roundPoly(pts: P[], rad: number) {
  let d = "";
  pts.forEach((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    const toward = (q: P): P => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const t = Math.min(0.45, rad / l);
      return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    };
    const s = toward(a), e = toward(b);
    d += `${i ? "L" : "M"}${r2(s[0])} ${r2(s[1])}Q${r2(p[0])} ${r2(p[1])} ${r2(e[0])} ${r2(e[1])}`;
  });
  return `${d}Z`;
}
const box = (w: number, h: number, rad: number) => roundPoly([[C - w, C - h], [C + w, C - h], [C + w, C + h], [C - w, C + h]], rad);

export type Geometry = {
  path: (inset: number) => string;
  half: (y: number) => number;
  /** ring stamps carry the owner's name around the edge */
  ring?: boolean;
  /** horizontal lean, in degrees */
  lean?: number;
  crest: [x: number, y: number, r: number];
  /** centre line of the text column */
  x: number;
  owner: number;
  name: number;
  nameMax: number;
  band: [top: number, height: number];
  date: number;
  foot: number;
};

const circ = (r: number) => (y: number) => Math.sqrt(Math.max(0, r * r - (y - C) ** 2));

export const GEOMETRY: Record<Shape, Geometry> = {
  circle: {
    path: (i) => { const r = 134 - i; return `M${C - r} ${C}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; },
    half: circ(100), ring: true,
    crest: [C, 97, 25], x: C, owner: 0, name: 163, nameMax: 44, band: [175, 29], date: 226, foot: 245,
  },
  scallop: {
    path: (i) => {
      const N = 18, R = 134 - i;
      let d = "";
      for (let k = 0; k < N; k++) {
        const a = (k / N) * 2 * Math.PI, b = ((k + 1) / N) * 2 * Math.PI, m = (a + b) / 2;
        const p = (t: number, r: number) => `${r2(C + r * Math.cos(t))} ${r2(C + r * Math.sin(t))}`;
        d += `${k ? "" : `M${p(a, R - 6)}`}Q${p(m, R + 9)} ${p(b, R - 6)}`;
      }
      return `${d}Z`;
    },
    half: circ(98), ring: true,
    crest: [C, 97, 25], x: C, owner: 0, name: 163, nameMax: 44, band: [175, 29], date: 226, foot: 245,
  },
  hexagon: {
    path: (i) => {
      const R = 146 - i * 1.155;
      return roundPoly(Array.from({ length: 6 }, (_, k): P => { const a = -Math.PI / 2 + (k * Math.PI) / 3; return [C + R * Math.cos(a), C + R * Math.sin(a)]; }), 12);
    },
    half: (y) => Math.min(112, (146 - Math.abs(y - C)) * 1.732 - 14),
    crest: [C, 80, 28], x: C, owner: 130, name: 170, nameMax: 48, band: [183, 31], date: 236, foot: 257,
  },
  diamond: {
    path: (i) => { const R = 154 - i * 1.414; return roundPoly([[C, C - R], [C + R, C], [C, C + R], [C - R, C]], 20); },
    half: (y) => 154 - Math.abs(y - C) - 18,
    crest: [C, 76, 25], x: C, owner: 124, name: 161, nameMax: 44, band: [172, 30], date: 223, foot: 243,
  },
  shield: {
    path: (i) => {
      const w = 114 - i, t = 24 + i, b = 300 - i * 1.35;
      return `M${C - w + 10} ${t + 8}Q${C - 50} ${t + 10} ${C} ${t - 4 + i * 0.2}Q${C + 50} ${t + 10} ${C + w - 10} ${t + 8}Q${C + w} ${t + 9} ${C + w} ${t + 20}V168C${C + w} ${232 - i * 0.4} ${C + 58} ${270 - i} ${C} ${b}C${C - 58} ${270 - i} ${C - w} ${232 - i * 0.4} ${C - w} 168V${t + 20}Q${C - w} ${t + 9} ${C - w + 10} ${t + 8}Z`;
    },
    half: (y) => (y < 172 ? 100 : 100 - ((y - 172) / 118) ** 1.7 * 92),
    crest: [C, 77, 28], x: C, owner: 128, name: 166, nameMax: 46, band: [178, 30], date: 229, foot: 249,
  },
  page: {
    path: (i) => {
      const w = 101 - i, h = 134 - i, c = 30 - i * 0.4;
      return roundPoly([[C - w, C - h], [C + w - c, C - h], [C + w, C - h + c], [C + w, C + h], [C - w, C + h]], 7);
    },
    half: () => 86,
    crest: [C, 77, 31], x: C, owner: 134, name: 175, nameMax: 46, band: [189, 31], date: 245, foot: 269,
  },
  arch: {
    path: (i) => { const w = 101 - i, b = 292 - i; return `M${C - w} ${b - 6}V128A${w} ${w - 2} 0 0 1 ${C + w} 128V${b - 6}Q${C + w} ${b} ${C + w - 6} ${b}H${C - w + 6}Q${C - w} ${b} ${C - w} ${b - 6}Z`; },
    half: () => 86,
    crest: [C, 82, 32], x: C, owner: 138, name: 178, nameMax: 46, band: [191, 31], date: 246, foot: 269,
  },
  oval: {
    path: (i) => { const a = 146 - i, b = 104 - i; return `M${C - a} ${C}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`; },
    half: (y) => 132 * Math.sqrt(Math.max(0, 1 - ((y - C) / 92) ** 2)),
    crest: [C, 88, 19], x: C, owner: 124, name: 163, nameMax: 46, band: [174, 29], date: 223, foot: 240,
  },
  frame: {
    path: (i) => box(142 - i, 92 - i, 12),
    half: () => 84,
    crest: [77, 126, 33], x: 200, owner: 102, name: 148, nameMax: 52, band: [174, 33], date: 233, foot: 0,
  },
  slant: {
    path: (i) => box(130 - i, 90 - i, 10), lean: -13,
    half: () => 78,
    crest: [237, 127, 31], x: 120, owner: 104, name: 149, nameMax: 52, band: [174, 33], date: 232, foot: 0,
  },
};
