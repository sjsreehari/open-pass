import "server-only";
import { mix, type Shape } from "../design/schema";
import { r2 } from "../rand";
import { fonts, lineText } from "../stamp/glyphs";
import { esc, fit } from "../stamp/render";
import { GEOMETRY } from "../stamp/shapes";
import { SEAL, type Glyph } from "./seal";

// The place where a badge goes once it is earned, like the empty spot for a
// sticker in an album. It says what earns it and never a 0. The same light card
// sits on GitHub's light and dark themes, and it has no metal, so nobody takes
// it for the real thing.

export type EmptyInput = {
  /** the plate is the maintainer badge's notched architectural plaque */
  shape: Shape | "plate";
  ink: string;
  glyph: Glyph;
  /** the badge's name, on the ribbon */
  ribbon: string;
  /** what earns it: "1 merged PR" */
  need: string;
};

const C = 160, CARD = "#f3f4fa", LINE = "#8f96b3", WORDS = "#414866";
const platePts = (i: number): [number, number][] => {
  const tabL = 122 + i * 0.4, tabR = 198 - i * 0.4, tabY = 30 + i;
  const topY = 43 + i, shL = 106 + i * 0.4, shR = 214 - i * 0.4;
  const upL = 42 + i, upR = 278 - i, chTop = 58 + i * 0.4;
  const midY1 = 104 + i * 0.4, midY2 = 118 + i * 0.4;
  const sideL = 30 + i, sideR = 290 - i;
  const lowY = 266 - i * 0.4, lowInY = 282 - i;
  const lowChL = 46 + i * 0.4, lowChR = 274 - i * 0.4;
  const pedL = 68 + i, pedR = 252 - i, pedChY = 296 - i * 0.4;
  const botL = 86 + i * 0.4, botR = 234 - i * 0.4, botY = 314 - i;
  return [
    [tabL, tabY], [tabR, tabY],
    [shR, topY], [upR - 14 + i * 0.4, topY],
    [upR, chTop], [upR, midY1],
    [sideR, midY2], [sideR, lowY],
    [lowChR, lowInY], [pedR, lowInY],
    [pedR, pedChY], [botR, botY],
    [botL, botY], [pedL, pedChY],
    [pedL, lowInY], [lowChL, lowInY],
    [sideL, lowY], [sideL, midY2],
    [upL, midY1], [upL, chTop],
    [upL + 14 - i * 0.4, topY], [shL, topY],
  ];
};
const PLATE = {
  path: (i: number) => `${platePts(i).map(([x, y], k) => `${k ? "L" : "M"}${r2(x)} ${r2(y)}`).join("")}Z`,
  half: () => 121,
};

export function emptyBody({ shape, ink, glyph, ribbon, need }: EmptyInput): string {
  const f = fonts, g = shape === "plate" ? PLATE : GEOMETRY[shape];
  // round badges carry a name on their rim; here that room is free
  const half = shape === "circle" || shape === "scallop" ? (y: number) => Math.sqrt(Math.max(0, 118 ** 2 - (y - C) ** 2)) : g.half;
  const by = 153, bh = 34, size = 72, k = size / 24, gy = by - size - 13;
  const name = fit(f.heavy, ribbon.toUpperCase(), Math.min(half(by), half(by + bh)) * 2 - 26, 27, 12, 2);
  const small = fit(f.condensed, "EARNED AT", half(212) * 2 - 20, 15, 9, 1.6);
  const big = fit(f.heavy, need.toUpperCase(), half(239) * 2 - 14, 24, 10, 0.6);
  const faded = mix(ink, CARD, 0.3);
  return `<clipPath id="ec-${shape}"><path d="${g.path(9)}"/></clipPath>
  <g transform="translate(40 34)">
    <path d="${g.path(0)}" fill="${CARD}"/>
    <g clip-path="url(#ec-${shape})"><rect x="0" y="${by}" width="320" height="${bh}" fill="${mix(ink, CARD, 0.84)}"/></g>
    <path d="${g.path(3)}" fill="none" stroke="${LINE}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="10 9"/>
    <g transform="translate(${C - size / 2} ${gy}) scale(${r2(k)})"><path d="${glyph.d}" ${glyph.fill ? `fill="${faded}" fill-rule="evenodd"` : `fill="none" stroke="${faded}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`}/></g>
    <path fill="${mix(ink, "#05061a", 0.25)}" d="${lineText(f.heavy, name.text, name.size, C, by + bh / 2 + name.size * 0.35, 2)}"/>
    <path fill="${WORDS}" d="${lineText(f.condensed, small.text, small.size, C, 211, 1.6)}"/>
    <path fill="${WORDS}" d="${lineText(f.heavy, big.text, big.size, C, 238, 0.6)}"/>
  </g>`;
}

export function emptySvg(o: EmptyInput, title: string, width = 180): string {
  const t = esc(title);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round((width * SEAL.h) / SEAL.w)}" viewBox="0 0 ${SEAL.w} ${SEAL.h}" role="img" aria-label="${t}"><title>${t}</title>${emptyBody(o)}</svg>`;
}
