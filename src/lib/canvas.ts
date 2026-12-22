import "server-only";
import { appUrl, BRAND } from "./config";
import { FORMATS, type Format } from "./formats";
import type { Ink } from "./travel/looks";
import { rosette } from "./stamp/crest";
import { fonts, measure } from "./stamp/glyphs";
import { fit } from "./stamp/render";
import { left } from "./visa/render";

// What every share picture has in common: the canvas, the top line, and how
// big words are set. One flat colour, one idea, nothing else.

export type Font = (typeof fonts)["wide"];
const f = fonts;
/** The address printed on pictures. Never the one of a computer they were tried on. */
export const host = () => {
  const h = new URL(appUrl()).host;
  return /^localhost/.test(h) ? BRAND.toLowerCase().replace(" ", "-") : h;
};
export const right = (font: Font, text: string, size: number, x: number, y: number, tr = 0) => left(font, text, size, x - measure(font, text, size, tr), y, tr);

/** top, bottom: where words may go. pad: the margin. */
export type Frame = { w: number; h: number; top: number; bottom: number; pad: number; wide: boolean; story: boolean };
export const frame = (format: Format): Frame => {
  if (format === "story") return { w: 1080, h: 1920, top: 262, bottom: 1580, pad: 76, wide: false, story: true };
  if (format === "post") return { w: 1080, h: 1350, top: 76, bottom: 1274, pad: 76, wide: false, story: false };
  const { w, h } = FORMATS[format]; // wide ones share one height, so sizes match
  return { w: (w / h) * 627, h: 627, top: 48, bottom: 579, pad: 56, wide: true, story: false };
};

export const path = (fill: string, d: string) => `<path fill="${fill}" d="${d}"/>`;

/** Who and where, on one line at the top; wide pictures keep the address bottom left, clear of the art. Returns where the next thing can start. */
export function head(login: string, sample: boolean | undefined, c: Ink, F: Frame) {
  const s = F.wide ? 21 : 32, y = F.top + s;
  const site = sample ? "Sample, made-up projects" : host();
  const span = F.w - F.pad * 2 - measure(f.sansBold, site, s) - 40;
  const who = fit(f.sansHeavy, `@${login}`, span, s, s * 0.6);
  return { svg: path(c.ink, left(f.sansHeavy, who.text, who.size, F.pad, y)) + path(c.soft, F.wide ? left(f.sansBold, site, s, F.pad, F.bottom) : right(f.sansBold, site, s, F.w - F.pad, y)), y: y + s * 0.6 };
}

/** One line in the widest face, as large as the room allows. y is its top; returns its bottom. */
export function shout(text: string, fill: string, x: number, y: number, w: number, max: number) {
  const s = fit(f.wide, text, w, max, 24, -max * 0.035);
  const track = -s.size * 0.035;
  return { svg: path(fill, left(f.wide, s.text, s.size, x - s.size * 0.04, y + s.size * 0.73, track)), y: y + s.size * 0.73, size: s.size };
}

/** Lines of heavy text sharing one size. y is the top of the first; returns the bottom of the last. */
export function say(lines: string[], fill: string, x: number, y: number, w: number, max: number) {
  let size = max;
  while (size > 18 && lines.some((l) => measure(f.sansHeavy, l, size, -size * 0.02) > w)) size -= 1;
  return { svg: path(fill, lines.map((l, i) => left(f.sansHeavy, fit(f.sansHeavy, l, w, size, size, -size * 0.02).text, size, x, y + size * 0.76 + i * size * 1.06, -size * 0.02)).join("")), y: y + size * 0.76 + (lines.length - 1) * size * 1.06 + size * 0.2 };
}

/** The fine line-work of a banknote, in the background's own colour, so no picture has an empty corner. */
export const engraving = (seed: string, c: Ink, F: Frame) => {
  const at = F.wide ? [[F.w * 0.74, F.h * 0.5, 470]] : [[F.w * 0.97, F.h * 0.12, 560], [F.w * 0.08, F.h * 0.8, 760]];
  return `<g fill="none" stroke="${c.ink}" stroke-opacity="${c.ink === "#ffffff" ? 0.17 : 0.13}" stroke-width="${F.wide ? 1.4 : 2.2}">${at.map(([x, y, r], i) => `<path d="${rosette(`${seed}${i}`, x, y, r, 13)}"/>`).join("")}</g>`;
};
