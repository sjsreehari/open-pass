import "server-only";
import type { Font } from "opentype.js";
import type { Design } from "../design/schema";
import { hash, r2, rng } from "../rand";
import { LEVELS, type Kind, type Level } from "../work";
import { crest, rosette } from "./crest";
import { GLYPHS } from "./kind-glyphs";
import { arcText, fonts, lineText, measure } from "./glyphs";
import { GEOMETRY } from "./shapes";

// A stamp says four things at a glance:
//   shape + word = the kind of work      crest + inks = whose project
//   finish       = how much of it        date         = when it was earned

const C = 160;

export function fit(font: Font, text: string, maxW: number, max: number, min: number, tracking = 0) {
  let size = max;
  while (size > min && measure(font, text, size, tracking) > maxW) size -= 0.5;
  let t = text;
  while (measure(font, t, size, tracking) > maxW && t.length > 3) t = `${t.slice(0, -2)}…`;
  return { size, text: t, width: measure(font, t, size, tracking) };
}

export function fmtDate(iso: string) {
  const d = new Date(iso);
  const m = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase();
  return `${String(d.getUTCDate()).padStart(2, "0")} ${m} ${d.getUTCFullYear()}`;
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const FOIL = (id: string, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">
  <stop offset="0" stop-color="#8f6a1c"/><stop offset=".22" stop-color="#ecd17c"/><stop offset=".4" stop-color="#b68b2b"/><stop offset=".58" stop-color="#fbe9ae"/><stop offset=".78" stop-color="#c29735"/><stop offset="1" stop-color="#865f14"/>
</linearGradient>`;

/** Ink on paper: slightly torn edges, dry patches, one side pressed harder. */
function inkFilter(id: string, seed: number, solid: boolean) {
  return `<filter id="${id}" x="0" y="0" width="320" height="320" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="${seed % 89}" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="${solid ? 1.4 : 2}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed="${seed % 71}" result="grain"/>
    <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${solid ? "-0.7 0 0 0 1.38" : "-1.1 0 0 0 1.5"}" result="grainA"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="3" seed="${seed % 53}" result="blot"/>
    <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${solid ? "-0.9 0 0 0 1.5" : "-1.6 0 0 0 1.85"}" result="blotA"/>
    <feComposite in="grainA" in2="blotA" operator="arithmetic" k1="1" result="mask"/>
    <feComposite in="rough" in2="mask" operator="in"/>
  </filter>`;
}

export type StampInput = {
  /** a fictional contributor: say so on the tile */
  sample?: boolean;
  repo: string;
  kind: Kind;
  level: Level;
  count: number;
  /** ISO date of the merge that earned this level */
  date: string;
  design: Design;
  uid?: string;
  tilt?: boolean;
};

/** Everything inside a 320x320 box, without the outer <svg>. */
export function stampBody({ repo, kind, level, count, date, design, uid = "", tilt = true }: StampInput): string {
  const [ownerRaw, nameRaw] = repo.split("/");
  const { shape, name: word } = design.stamps[kind];
  const g = GEOMETRY[shape];
  const f = fonts;
  const seed = hash(`${repo.toLowerCase()}:${kind}`);
  const r = rng(seed);
  const id = `k${seed.toString(36)}${level}${uid}`;
  const [ink, ink2] = design.inks;
  const angle = tilt ? r2((r() * 2 - 1) * 5) : 0;
  const reversed = level === 4;
  const solidEdge = level === 3;

  // ── lettering ──
  const nameW = g.half(g.name - 14) * 2 - (g.ring ? 6 : 14);
  const nm = fit(f.heavy, nameRaw.toUpperCase(), nameW, g.nameMax, 15, 0.4);
  const ow = g.ring ? fit(f.condensed, ownerRaw.toUpperCase(), 250, 19, 11, 3) : fit(f.condensed, ownerRaw.toUpperCase(), g.half(g.owner - 6) * 2 - 12, 18, 10, 2.6);
  const ownerPath = g.ring ? arcText(f.condensed, ow.text, ow.size, C, C, 111, "top", 3) : lineText(f.condensed, ow.text, ow.size, g.x, g.owner, 2.6);
  const tally = `${LEVELS[level].numeral}  ·  ${count} MERGED`;
  const side = shape === "frame" || shape === "slant";
  const footPath = g.ring
    ? arcText(f.condensed, tally, 15, C, C, 122.5, "bottom", 2.4)
    : side
      ? lineText(f.condensed, tally, 14.5, C + (shape === "frame" ? 66 : -58), g.date, 1.2)
      : lineText(f.condensed, tally, 14, C, g.foot, 1.8);
  const datePath = lineText(f.mono, fmtDate(date), side ? 13.5 : 14, side ? C + (shape === "frame" ? -62 : 62) : C, g.date, 0.4);

  const [bt, bh] = g.band;
  const bandHalf = Math.min(g.half(bt), g.half(bt + bh)) * (side ? 1.5 : 1);
  const label = fit(f.heavy, word.toUpperCase(), bandHalf * 2 - 44, bh * 0.76, 10, 2.2);
  const gs = (bh * 0.58) / 24;
  const total = label.width + 9 + 24 * gs;
  const bx = C - total / 2;
  const glyph = GLYPHS[kind];
  const paint = (on: string) =>
    `<g transform="translate(${r2(bx)} ${r2(bt + bh / 2 - 12 * gs)}) scale(${r2(gs)})"><path d="${glyph.d}" ${glyph.fill ? `fill="${on}" stroke="none"` : `fill="none" stroke="${on}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"`}/></g>
     <path fill="${on}" stroke="none" d="${lineText(f.heavy, label.text, label.size, bx + 24 * gs + 9 + label.width / 2, bt + bh / 2 + label.size * 0.35, 2.2)}"/>`;

  const mark = (c: string) => `<g fill="${c}" stroke="${c}">${crest(design.crest, ...g.crest, design.crestPath)}</g>`;
  const words = (c: string) => `<g fill="${c}" stroke="none"><path d="${g.ring ? "" : ownerPath}${lineText(f.heavy, nm.text, nm.size, g.x, g.name, 0.4)}${datePath}${g.ring ? "" : footPath}"/></g>`;
  const ringWords = (c: string) => (g.ring ? `<path fill="${c}" stroke="none" d="${ownerPath}${footPath}"/>` : "");
  const edge = g.ring ? 31 : 11;
  const bandRect = `<rect x="0" y="${bt}" width="320" height="${bh}"/>`;
  const ground = `<path d="${rosette(`${repo}`, g.ring ? C : g.crest[0], g.ring ? C : g.crest[1] + 18, g.ring ? 104 : 150, 7)}" fill="none" stroke-width=".6"/>`;

  // ── layers: `cut` is what gets knocked out of the ink ──
  let inked = "", cut = "", second = "";
  if (reversed) {
    inked = `<path d="${g.path(0)}"/>`;
    cut = `<g clip-path="url(#${id}c)" stroke="#000" opacity=".4">${ground}</g>
      <path d="${g.path(edge - 3)}" fill="none" stroke="#000" stroke-width="1.8"/>
      ${ringWords("#000")}${mark("#000")}${words("#000")}<g clip-path="url(#${id}c)" fill="#000">${bandRect}</g>`;
  } else {
    inked = `
      ${level >= 2 ? `<g clip-path="url(#${id}c)" stroke="${solidEdge ? ink2 : ink}" opacity="${solidEdge ? 0.5 : 0.42}">${ground}</g>` : ""}
      ${solidEdge
        ? `<path fill-rule="evenodd" d="${g.path(0)}${g.path(g.ring ? 28 : 12)}"/><path d="${g.path(g.ring ? 33 : 17)}" fill="none" stroke="${ink}" stroke-width="1.6"/>`
        : `<path d="${g.path(2.5)}" fill="none" stroke="${ink}" stroke-width="5"/>${g.ring || level === 2 ? `<path d="${g.path(g.ring ? 29 : 11)}" fill="none" stroke="${ink}" stroke-width="1.8"/>` : ""}`}
      ${solidEdge ? "" : ringWords(ink)}${mark(ink)}${words(ink)}`;
    const band = `<g clip-path="url(#${id}c)">${bandRect}</g>`;
    if (solidEdge) second = band;
    else inked += band;
    cut = `${paint("#000")}${solidEdge ? (g.ring ? ringWords("#000") : `<path d="${g.path(6)}" fill="none" stroke="#000" stroke-width="3.4" stroke-dasharray=".1 8" stroke-linecap="round"/>`) : ""}`;
  }

  // the engraving stays clear of the lettering
  const lean = g.lean ? ` transform="translate(${r2(-C * Math.tan((g.lean * Math.PI) / 180))} 0) skewX(${g.lean})"` : "";
  return `<defs>
    ${inkFilter(`${id}f`, seed, reversed || solidEdge)}
    <clipPath id="${id}c"><path d="${g.path(reversed ? edge : solidEdge ? (g.ring ? 33 : 17) : g.ring ? 29 : level === 2 ? 11 : 2.5)}"/></clipPath>
    <mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="320"><rect width="320" height="320" fill="#fff"/>${cut}</mask>
    ${reversed ? FOIL(`${id}g`) : ""}
  </defs>
  <g transform="rotate(${angle} ${C} ${C}) translate(${C} ${C}) scale(.985) translate(${-C} ${-C})">
    <g${lean}>
      <g filter="url(#${id}f)"><g mask="url(#${id}m)" fill="${ink}" stroke="none">${inked}</g>${second ? `<g mask="url(#${id}m)" fill="${ink2}">${second}</g>` : ""}</g>
      ${reversed ? `<path d="${g.path(-3.5)}" fill="none" stroke="url(#${id}g)" stroke-width="4.5"/><g clip-path="url(#${id}c)" fill="url(#${id}g)">${bandRect}</g><path d="M0 ${bt + 2.500}H320M0 ${bt + bh - 2.500}H320" clip-path="url(#${id}c)" stroke="#7a5510" stroke-width=".8" opacity=".6"/>${paint(ink)}` : ""}
    </g>
  </g>`;
}

export const stampTitle = (o: StampInput) => `${o.repo}: ${o.design.stamps[o.kind].name}, level ${LEVELS[o.level].numeral}, ${o.count} merged`;

export function stampSvg(o: StampInput, size = 320): string {
  const t = esc(stampTitle(o));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 320 320" role="img" aria-label="${t}"><title>${t}</title>${stampBody(o)}</svg>`;
}

export const TILE = { w: 320, h: 366 };

/** A stamp on its own scrap of passport paper: readable on GitHub's light and dark themes. */
export function tileBody(o: StampInput & { login: string }, stamp = true): string {
  const id = `t${hash(o.repo + o.kind).toString(36)}${o.uid ?? ""}`;
  const f = fonts;
  const [ink, ink2] = o.design.inks;
  const who = fit(f.sansBold, `@${o.login}`, 168, 17, 9);
  let waves = "";
  for (let i = 0; i < 40; i++) waves += `M-4 ${i * 9.5}q41 -13 82 0t82 0t82 0t82 0`;
  return `<defs><linearGradient id="${id}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8f7fb"/><stop offset="1" stop-color="#eef4f3"/></linearGradient><clipPath id="${id}k"><rect x="1" y="1" width="318" height="364" rx="20"/></clipPath></defs>
  <rect x="1" y="1" width="318" height="364" rx="20" fill="url(#${id}p)" stroke="#c9cedb" stroke-width="1.5"/>
  <g clip-path="url(#${id}k)"><path d="${waves}" fill="none" stroke="${ink}" stroke-width=".8" opacity=".13"/><path d="${waves}" transform="translate(20 4.700)" fill="none" stroke="${ink2}" stroke-width=".8" opacity=".12"/>
  <rect x="0" y="326" width="320" height="42" fill="#141736"/></g>
  <path fill="#fff" d="${lineText(f.sansBold, who.text, who.size, 18 + who.width / 2, 352)}"/>
  <path fill="#b9bfdc" d="${lineText(f.sansBold, o.sample ? "Sample" : "Verify", 14, 260, 351.500)}"/>
  <path d="M288 353l8.500-8.500M289.500 344h7.300v7.300" fill="none" stroke="#b9bfdc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  ${stamp ? `<g transform="translate(6 4)scale(.9625)">${stampBody(o)}</g>` : ""}`;
}

export function tileSvg(o: StampInput & { login: string }, width = 160): string {
  const t = esc(`@${o.login}. ${stampTitle(o)}. ${o.sample ? "Sample, not a real contributor" : "Verify on Open Pass"}.`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round((width * TILE.h) / TILE.w)}" viewBox="0 0 ${TILE.w} ${TILE.h}" role="img" aria-label="${t}"><title>${t}</title>${tileBody(o)}</svg>`;
}
