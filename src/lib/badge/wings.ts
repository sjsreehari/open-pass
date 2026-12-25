import "server-only";
import { mix } from "../design/schema";
import { MARK_ON_PURPLE, markSvg } from "../logo";
import { hash, r2 } from "../rand";
import { arcText, fonts, lineText } from "../stamp/glyphs";
import { esc, fit } from "../stamp/render";
import type { Rank } from "./ranks";
import { DEEP, GLINT, METAL, SEAL, star } from "./seal";

// Crew wings: what a pilot wears, for people whose change was merged into Open
// Pass itself. The wings lift and the stripes add up with the rank, and captains get
// a star on top. Founding wings are black and gold, with no stripes to count.

export type WingsInput = {
  login: string;
  /** what the ribbon says: "Captain" */
  name: string;
  /** the small plate under it: "Crew no. 001" */
  plate: string;
  /** 0 to 4, ground crew to commander */
  step: number;
  founder?: boolean;
  uid?: string;
  /** a moving glint; off for bitmaps */
  shine?: boolean;
};

const CX = 200, CY = 184, R = 82;
const NAVY = "#14205c", BLACK = "#15161c";
/** Feathers in the longest row, how far they reach, how high they lift, and how many rows there are. */
const SPREAD: [feathers: number, reach: number, lift: number, rows: number][] = [[6, 0.8, 0.42, 2], [7, 0.88, 0.52, 2], [8, 0.95, 0.63, 3], [9, 1.03, 0.76, 3], [10, 1.07, 0.88, 3]];

/** One feather from (x, y), pointing at `a`, as a blade with a round tip. */
function feather(x: number, y: number, a: number, len: number, wide: number) {
  const c = Math.cos(a), s = Math.sin(a);
  const p = (u: number, v: number) => `${r2(x + u * c - v * s)} ${r2(y + u * s + v * c)}`;
  const w = wide / 2;
  return {
    blade: `M${p(0, -w * 0.6)}C${p(len * 0.4, -w * 1.15)} ${p(len * 0.8, -w * 1.1)} ${p(len, w * 0.1)}C${p(len * 0.94, w * 1.1)} ${p(len * 0.5, w * 1.15)} ${p(0, w * 0.6)}Z`,
    quill: `M${p(len * 0.12, 0)}Q${p(len * 0.6, -w * 0.12)} ${p(len * 0.9, w * 0.1)}`,
  };
}

/** The right wing, on its own axis: x runs outward from the middle of the badge. */
function wing(step: number, metal: string, rank: Rank) {
  const [n, reach, lift, rows] = SPREAD[step], deep = DEEP[rank];
  let out = "";
  for (let row = 0; row < rows; row++) {
    const long = [1, 0.66, 0.38][row], count = n - row;
    for (let i = count - 1; i >= 0; i--) {
      const t = i / (count - 1); // 0: the top feather, 1: the one next to the body
      const a = -lift + t * (1.12 + lift);
      const len = (146 - 72 * t ** 1.25) * long * reach, x = 58 + 10 * (1 - t), y = -26 + 46 * t;
      const f = feather(x, y, a, len, 25 - 4 * t);
      out += `<path d="${f.blade}" fill="${row === 1 ? mix(METAL[rank][2], "#000000", 0.08) : metal}" stroke="${deep}" stroke-width="1.7" stroke-linejoin="round"/><path d="${f.quill}" fill="none" stroke="${row === 1 ? METAL[rank][1] : deep}" stroke-width="1.1" opacity="${row === 1 ? 0.55 : 0.32}"/>`;
    }
  }
  return out;
}

export function wingsBody(o: WingsInput): string {
  const rank = (o.founder ? 4 : o.step + 2) as Rank, step = o.founder ? 4 : o.step;
  const ink = o.founder ? BLACK : NAVY, deep = DEEP[rank], bright = "#fffaf0", f = fonts;
  const id = `w${hash(`${o.login}/${o.name}`).toString(36)}${rank}${o.uid ?? ""}`, metal = `url(#${id}m)`;

  const who = fit(f.condensed, `@${o.login}`.toUpperCase(), 190, 18, 10, 2);
  const by = 247, bh = 46, half = 142;
  const words = fit(f.heavy, o.name.toUpperCase(), half * 2 - 28, 36, 14, 2);
  const plate = fit(f.condensed, o.plate.toUpperCase(), 190, 25, 12, 2.2), pw = plate.width + 40;

  const fan = wing(step, metal, rank);
  const pair = `<g transform="translate(${CX} ${CY})">${fan}</g><g transform="translate(${CX} ${CY}) scale(-1 1)">${fan}</g>`;
  const top = CY - R - 12;
  const stars = !o.founder && o.step < 3 ? "" : `<path d="${star(CX, top, 21)}${o.step === 4 && !o.founder ? star(CX - 34, top + 13, 13) + star(CX + 34, top + 13, 13) : ""}" fill="url(#${id}r)" stroke="${deep}" stroke-width="2" stroke-linejoin="round"/>`;

  const n = o.step + 1, gap = 7.4;
  const stripes = o.founder
    ? `<path d="${star(CX, CY + 36, 13)}" fill="${metal}"/>`
    : `<path d="${Array.from({ length: n }, (_, i) => `M${CX - 21} ${r2(CY + 37 + (i - (n - 1) / 2) * gap)}h42`).join("")}" stroke="${metal}" stroke-width="4.4"/>`;
  const tail = (s: 1 | -1) => {
    const x = CX + s * half, y = by + 11, dark = o.founder ? "#2b2c35" : mix(METAL[rank][2], "#000000", 0.3);
    return `<path d="M${x - s * 28} ${y}H${x + s * 30}L${x + s * 16} ${y + bh / 2}L${x + s * 30} ${y + bh}H${x - s * 28}Z" fill="${dark}" stroke="${o.founder ? METAL[4][2] : deep}" stroke-width="1.4"/><path d="M${x} ${by + bh}L${x - s * 20} ${by + bh}L${x - s * 20} ${by + bh + 11}Z" fill="${mix(deep, "#000000", 0.3)}"/>`;
  };
  const lip = o.founder ? METAL[4][5] : mix(METAL[rank][2], "#000000", 0.35);

  return `<defs>
    <linearGradient id="${id}m" gradientUnits="userSpaceOnUse" x1="0" y1="-90" x2="200" y2="120">${METAL[rank].map((c, i, a) => `<stop offset="${r2(i / (a.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="${id}r" gradientUnits="userSpaceOnUse" x1="60" y1="90" x2="340" y2="340">${METAL[rank].map((c, i, a) => `<stop offset="${r2(i / (a.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient>
    <radialGradient id="${id}e" gradientUnits="userSpaceOnUse" cx="${CX - 22}" cy="${CY - 40}" r="120">${[mix(ink, "#ffffff", 0.24), ink, mix(ink, "#03040f", 0.55)].map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join("")}</radialGradient>
    ${rank === 6 ? `<radialGradient id="${id}h"><stop offset=".3" stop-color="#fff3a6" stop-opacity=".8"/><stop offset=".65" stop-color="#7fe0ff" stop-opacity=".4"/><stop offset="1" stop-color="#ff9ccf" stop-opacity="0"/></radialGradient>` : ""}
    <linearGradient id="${id}s"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="${id}d" x="-20" y="-20" width="440" height="450" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="5"/></filter>
    <clipPath id="${id}c"><circle cx="${CX}" cy="${CY}" r="${R}"/><rect x="${CX - half}" y="${by}" width="${half * 2}" height="${bh}"/></clipPath>
  </defs>
  <g transform="translate(0 22)">
    ${rank === 6 ? `<ellipse cx="${CX}" cy="${CY}" rx="200" ry="180" fill="url(#${id}h)"/>` : ""}
    <ellipse cx="${CX}" cy="${CY + 14}" rx="${R + 10}" ry="${R + 8}" fill="#05061a" opacity=".32" filter="url(#${id}d)"/>
    ${pair}${stars}
    <circle cx="${CX}" cy="${CY}" r="${R + 3}" fill="${deep}"/><circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#${id}r)"/>
    <circle cx="${CX}" cy="${CY}" r="${R - 21}" fill="${deep}"/><circle cx="${CX}" cy="${CY}" r="${R - 23}" fill="url(#${id}e)"/>
    <path fill="${deep}" d="${arcText(f.condensed, who.text, who.size, CX, CY, R - 17, "top", 2)}"/>
    ${markSvg(CX - 29, CY - 47, 58, MARK_ON_PURPLE)}${stripes}
    ${tail(-1)}${tail(1)}
    <rect x="${CX - half}" y="${by}" width="${half * 2}" height="${bh}" rx="3" fill="${o.founder ? BLACK : `url(#${id}r)`}" stroke="${o.founder ? METAL[4][2] : deep}" stroke-width="1.4"/>
    <path d="M${CX - half + 6} ${by + 4.5}H${CX + half - 6}M${CX - half + 6} ${by + bh - 4.5}H${CX + half - 6}" stroke="${lip}" stroke-width="1.3" opacity=".8"/>
    <path fill="${o.founder ? METAL[4][1] : deep}" d="${lineText(f.heavy, words.text, words.size, CX, by + bh / 2 + words.size * 0.35, 2)}"/>
    <rect x="${r2(CX - pw / 2)}" y="${by + bh + 9}" width="${r2(pw)}" height="36" rx="18" fill="${deep}"/><rect x="${r2(CX - pw / 2 + 2)}" y="${by + bh + 11}" width="${r2(pw - 4)}" height="32" rx="16" fill="url(#${id}r)"/><rect x="${r2(CX - pw / 2 + 5)}" y="${by + bh + 14}" width="${r2(pw - 10)}" height="26" rx="13" fill="${mix(ink, "#03040f", 0.45)}"/>
    <path fill="${bright}" d="${lineText(f.condensed, plate.text, plate.size, CX, by + bh + 27 + plate.size * 0.35, 2.2)}"/>
    ${o.shine === false ? "" : `<g clip-path="url(#${id}c)"><rect class="gl" x="-190" y="60" width="110" height="280" fill="url(#${id}s)" transform="skewX(-18)"/></g>`}
  </g>`;
}

export function wingsSvg(o: WingsInput, title: string, width = 180): string {
  const t = esc(title), shine = o.shine !== false;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round((width * SEAL.h) / SEAL.w)}" viewBox="0 0 ${SEAL.w} ${SEAL.h}" role="img" aria-label="${t}"><title>${t}</title>${shine ? GLINT : ""}${wingsBody({ ...o, shine })}</svg>`;
}
