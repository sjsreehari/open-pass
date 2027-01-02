import "server-only";
import { hash, r2 } from "../rand";
import { fonts, lineText } from "../stamp/glyphs";
import { esc, fit } from "../stamp/render";
import { GLINT, SEAL } from "./seal";

// The maintainer badge: a beveled architectural doorway plaque in five tiers.
// Each tier climbs in ornament and metal: single arch to multi-layered arch,
// gable triangle, apex jewel, sunburst rays, side accents, horizontal bars,
// denser chamber waves, and 1–5 filled diamonds along the base pedestal.

export type PlaqueInput = {
  login: string;
  /** how many contributors: "52" */
  n: string;
  /** "contributors" */
  line: string;
  /** 0 to 4 */
  step: number;
  /** false before there are enough contributors: plain iron */
  earned?: boolean;
  uid?: string;
  /** a moving glint; off for bitmaps */
  shine?: boolean;
};

export const PLAQUE_INK = "#8a1140";
export const KEY = "M12 2.200a5.300 5.300 0 00-1.700 10.300V21.800h3.400v-2.400h3v-3.200h-3v-3.700A5.300 5.300 0 0012 2.200zM12 5.500a2 2 0 110 4 2 2 0 010-4z";

const CX = 200;

type TierPalette = {
  /** Dark outer contour so every tier reads cleanly on light and dark READMEs. */
  contour: string;
  /** Outer bevel gradient stops (top-left → bottom-right). */
  bevel: string[];
  /** Inner reverse-lit bevel groove highlight stops. */
  innerBevel: string[];
  /** Thin trim, dividers, arches, and side accent lines. */
  trim: string[];
  /** Solid highlight tone for small geometric strokes and diamond edges. */
  accent: string;
  /** Deep shadow edge for doors, arch outlines, and pedestal groove. */
  shadow: string;
  /** Door panel fills [left, right] (lit from center doorway glow). */
  doorL: string[];
  doorR: string[];
  /** Door handle bar color. */
  handle: string;
  /** Wavy guilloché line color inside the doorway chamber. */
  wave: string;
  waveOpacity: number;
  /** Unfilled diamond stroke color. */
  emptyDiamond: string;
  /** Filled diamond fill stops. */
  diamondFill: string[];
};

const IRON: TierPalette = {
  contour: "#1e222b",
  bevel: ["#959ca8", "#c2c7d0", "#737a86", "#8c93a0", "#4f5561", "#6c7380"],
  innerBevel: ["#525864", "#8d94a1", "#3a3f4a"],
  trim: ["#7d8491", "#b4bac4", "#686f7c"],
  accent: "#adb4bf",
  shadow: "#232730",
  doorL: ["#8b919d", "#6e7480"],
  doorR: ["#a5abb7", "#7c828f"],
  handle: "#2a2e38",
  wave: "#a7adb8",
  waveOpacity: 0.24,
  emptyDiamond: "#6e7480",
  diamondFill: ["#adb4bf", "#737a86"],
};

const TIERS: TierPalette[] = [
  // 0 — Copper / Bronze (Consul)
  {
    contour: "#1d0815",
    bevel: ["#df9a6d", "#f3bc92", "#c87f54", "#9c5126", "#5e2918", "#c67e53"],
    innerBevel: ["#632a17", "#dc976c", "#401712"],
    trim: ["#c88259", "#f2bc92", "#a25934"],
    accent: "#e2a278",
    shadow: "#2a0e0e",
    doorL: ["#b97249", "#e8a577"],
    doorR: ["#efc09a", "#b87148"],
    handle: "#3b170e",
    wave: "#d49880",
    waveOpacity: 0.42,
    emptyDiamond: "#b67e7e",
    diamondFill: ["#f4c39c", "#b87049"],
  },
  // 1 — Silver (Consul general)
  {
    contour: "#18141f",
    bevel: ["#dfe2e7", "#f8f9fb", "#b3bac4", "#7e8694", "#3d4452", "#aeb5c0"],
    innerBevel: ["#4c5360", "#d5dae1", "#2b303c"],
    trim: ["#b7bec8", "#f1f3f6", "#818996"],
    accent: "#cfd5dd",
    shadow: "#232833",
    doorL: ["#aeb5bf", "#e5e8ec"],
    doorR: ["#eff2f5", "#adb4be"],
    handle: "#2a303c",
    wave: "#cfd4dc",
    waveOpacity: 0.42,
    emptyDiamond: "#b88996",
    diamondFill: ["#f0f2f6", "#9da5b2"],
  },
  // 2 — Gold (Envoy)
  {
    contour: "#1d0914",
    bevel: ["#f0d274", "#ffefa8", "#d7ab3d", "#a67312", "#593405", "#cfa036"],
    innerBevel: ["#6a4408", "#ecc968", "#472904"],
    trim: ["#d7aa40", "#ffe99d", "#a97716"],
    accent: "#f3d578",
    shadow: "#362004",
    doorL: ["#c6942a", "#f4d474"],
    doorR: ["#fae08e", "#c49229"],
    handle: "#3e2604",
    wave: "#e4be73",
    waveOpacity: 0.42,
    emptyDiamond: "#c9929c",
    diamondFill: ["#ffe794", "#c58f24"],
  },
  // 3 — Platinum (Ambassador)
  {
    contour: "#161a26",
    bevel: ["#e6ecf4", "#ffffff", "#b8c6d8", "#758aa7", "#314157", "#b8cce0"],
    innerBevel: ["#3b4e68", "#dce5f0", "#223044"],
    trim: ["#c3d2e4", "#f8fbff", "#889fb9"],
    accent: "#dce6f2",
    shadow: "#1e293b",
    doorL: ["#b9c7d8", "#edf2f8"],
    doorR: ["#f5f8fc", "#b3c2d4"],
    handle: "#243246",
    wave: "#e2e9f2",
    waveOpacity: 0.44,
    emptyDiamond: "#c58da0",
    diamondFill: ["#f4f8fc", "#9bb1cc"],
  },
  // 4 — Aurora (Head of state)
  {
    contour: "#1c1338",
    bevel: ["#d7b8f6", "#a8e3ff", "#c7ffcf", "#ffe7a3", "#b8c2ff", "#ffadd9"],
    innerBevel: ["#6a5a9e", "#c8e9ff", "#5c3f84"],
    trim: ["#ffadd8", "#a8e7ff", "#bfffd5", "#ffe8a4", "#c7b2ff"],
    accent: "#e2d4ff",
    shadow: "#231542",
    doorL: ["#bfb8ec", "#b8e9f8"],
    doorR: ["#bff4f5", "#c8b9f5"],
    handle: "#2a1e4d",
    wave: "#e3c998",
    waveOpacity: 0.46,
    emptyDiamond: "#c5b5ff",
    diamondFill: ["#aef0ff", "#d4b5ff"],
  },
];

/** Outer architectural chamfered-tab plaque silhouette (fits cleanly inside 400×412). */
const outerPts = (d: number): [number, number][] => {
  // Uniform outward/inward offset along horizontal/vertical walls and 45° chamfers.
  const tabL = 148 + d * 0.4, tabR = 252 - d * 0.4, tabY = 12 + d;
  const topY = 30 + d, shL = 126 + d * 0.4, shR = 274 - d * 0.4;
  const upL = 38 + d, upR = 362 - d, chTop = 50 + d * 0.4;
  const midY1 = 114 + d * 0.4, midY2 = 134 + d * 0.4;
  const sideL = 22 + d, sideR = 378 - d;
  const lowY = 336 - d * 0.4, lowInY = 358 - d;
  const lowChL = 44 + d * 0.4, lowChR = 356 - d * 0.4;
  const pedL = 74 + d, pedR = 326 - d, pedChY = 376 - d * 0.4;
  const botL = 98 + d * 0.4, botR = 302 - d * 0.4, botY = 402 - d;
  return [
    [tabL, tabY], [tabR, tabY],
    [shR, topY], [upR - 18 + d * 0.4, topY],
    [upR, chTop], [upR, midY1],
    [sideR, midY2], [sideR, lowY],
    [lowChR, lowInY], [pedR, lowInY],
    [pedR, pedChY], [botR, botY],
    [botL, botY], [pedL, pedChY],
    [pedL, lowInY], [lowChL, lowInY],
    [sideL, lowY], [sideL, midY2],
    [upL, midY1], [upL, chTop],
    [upL + 18 - d * 0.4, topY], [shL, topY],
  ];
};

const poly = (pts: [number, number][]) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${r2(x)} ${r2(y)}`).join("") + "Z";

/** Smooth pointed-arch doorway contour centered on CX. */
function archPath(hw: number, springY: number, baseY: number, apexY: number, closed = false): string {
  const lx = CX - hw, rx = CX + hw;
  const cpx = hw * 0.92;
  const cpy = springY - (springY - apexY) * 0.56;
  return `M${r2(lx)} ${r2(baseY)}V${r2(springY)}C${r2(CX - cpx)} ${r2(cpy)} ${r2(CX - hw * 0.36)} ${r2(apexY + (springY - apexY) * 0.14)} ${CX} ${r2(apexY)}C${r2(CX + hw * 0.36)} ${r2(apexY + (springY - apexY) * 0.14)} ${r2(CX + cpx)} ${r2(cpy)} ${r2(rx)} ${r2(springY)}V${r2(baseY)}${closed ? "Z" : ""}`;
}

/** Wavy guilloché horizontal curves spanning the doorway chamber. */
function chamberWaves(count: number): string {
  const top = 61, bot = 138;
  const gap = count > 1 ? (bot - top) / (count - 1) : 0;
  let d = "";
  for (let i = 0; i < count; i++) {
    const y = top + i * gap;
    d += `M58 ${r2(y)}C86 ${r2(y - 6)} 110 ${r2(y + 6)} 138 ${r2(y)}S196 ${r2(y - 6)} 224 ${r2(y)}S286 ${r2(y + 6)} 342 ${r2(y)}`;
  }
  return d;
}

/** Five-diamond tier indicator centered at (CX, cy). */
function diamonds(cy: number, filled: number, pal: TierPalette, fillUrl: string): string {
  const gap = 25, hw = 7.1, hh = 5.4;
  return Array.from({ length: 5 }, (_, i) => {
    const x = CX + (i - 2) * gap;
    const d = `M${r2(x)} ${r2(cy - hh)}L${r2(x + hw)} ${r2(cy)}L${r2(x)} ${r2(cy + hh)}L${r2(x - hw)} ${r2(cy)}Z`;
    return i < filled
      ? `<path d="${d}" fill="${fillUrl}" stroke="${pal.shadow}" stroke-width="1" stroke-linejoin="round"/>`
      : `<path d="${d}" fill="#260718" stroke="${pal.emptyDiamond}" stroke-width="1.2" stroke-linejoin="round"/>`;
  }).join("");
}

const stops = (colors: string[]) =>
  colors.map((c, i, a) => `<stop offset="${r2(i / (a.length - 1))}" stop-color="${c}"/>`).join("");

export function plaqueBody(o: PlaqueInput): string {
  const earned = o.earned !== false;
  const step = Math.max(0, Math.min(4, o.step));
  const pal = earned ? TIERS[step] : IRON;
  const filled = earned ? step + 1 : 0;
  const f = fonts;

  const id = `p${hash(`${o.login}/${o.n}`).toString(36)}${earned ? step + 2 : 1}${o.uid ?? ""}`;
  const bevelUrl = `url(#${id}b)`;
  const innerBevelUrl = `url(#${id}r)`;
  const trimUrl = `url(#${id}t)`;
  const enamelUrl = `url(#${id}e)`;
  const glowUrl = `url(#${id}g)`;
  const matUrl = `url(#${id}w)`;
  const doorLUrl = `url(#${id}dl)`;
  const doorRUrl = `url(#${id}dr)`;
  const diamUrl = `url(#${id}df)`;

  // ── Outer chamfered frame silhouette & doorway chamber ──
  const contourPath = poly(outerPts(0));
  const bevelPath = poly(outerPts(3.5));
  const bevelInnerPath = poly(outerPts(12));
  const enamelOuterPath = poly(outerPts(15.5));
  const pinstripePath = poly(outerPts(18.5));
  const chamberPath = "M62 58H338V131L321 148H79L62 131Z";
  const chamberInset = "M65 61H335V129.8L319.8 145H80.2L65 129.8Z";

  // ── Tier-specific doorway ornament & waves ──
  const waveCount = earned ? [6, 7, 8, 10, 11][step] : 5;
  const showBars = earned && step >= 2;
  const showGable = earned && step >= 2;
  const showJewel = earned && step >= 3;
  const showRays = earned && step >= 4;
  const sideAccents = earned ? (step >= 3 ? 2 : step >= 1 ? 1 : 0) : 0;

  // Concentric doorway arches rising into the upper tab
  const arches: string[] = [];
  arches.push(`<path d="${archPath(40, 82, 126, 40)}" fill="none" stroke="${pal.shadow}" stroke-width="4.2"/>`);
  arches.push(`<path d="${archPath(40, 82, 126, 40)}" fill="none" stroke="${trimUrl}" stroke-width="2"/>`);
  if (earned && step >= 1) {
    arches.push(`<path d="${archPath(47, 80, 126, 31)}" fill="none" stroke="${trimUrl}" stroke-width="1.6" opacity=".95"/>`);
  }
  if (earned && step >= 2) {
    arches.push(`<path d="${archPath(54, 78, 126, 25)}" fill="none" stroke="${trimUrl}" stroke-width="1.5" opacity=".9"/>`);
  }
  if (earned && step >= 3) {
    arches.push(`<path d="${archPath(62, 76, 126, 21)}" fill="none" stroke="${trimUrl}" stroke-width="1.35" opacity=".88"/>`);
  }
  // Innermost thin rim framing the doorway glow itself
  const portal = archPath(34, 83, 125, 45, true);

  // Gable triangle (Gold+) and sunburst rays (Aurora)
  const gable = showGable
    ? `<path d="M167 74H233L200 48Z" fill="#f7ca7c" fill-opacity=".38" stroke="${pal.shadow}" stroke-width="1.2" stroke-linejoin="round"/>
       <path d="M167 74H233" stroke="${pal.shadow}" stroke-width="1.2"/>
       ${showRays ? `<path d="M200 74V49M200 74L185 59M200 74L215 59" stroke="${pal.shadow}" stroke-width="1.1" stroke-linecap="round" opacity=".78"/>` : ""}`
    : "";

  // Apex diamond jewel (Platinum & Aurora)
  const jewel = showJewel
    ? `<path d="M200 18L207 26L200 34L193 26Z" fill="${diamUrl}" stroke="${pal.shadow}" stroke-width="1.4" stroke-linejoin="round"/>`
    : "";

  // Horizontal panel bars inside the wavy chamber (Gold+)
  const panelBars = showBars
    ? `<path d="M76 66H122M278 66H324M76 137H122M278 137H324" stroke="${trimUrl}" stroke-width="1.6" stroke-linecap="round" opacity=".92"/>`
    : "";

  // Vertical side accent lines flanking the lower wine enamel panel
  const sideLines = sideAccents === 1
    ? `<path d="M40 198V324M360 198V324" stroke="${trimUrl}" stroke-width="1.25" stroke-linecap="round" opacity=".78"/>`
    : sideAccents === 2
      ? `<path d="M36 198V324M41 206V316M364 198V324M359 206V316" stroke="${trimUrl}" stroke-width="1.1" stroke-linecap="round" opacity=".82"/>`
      : "";

  // Open angled door leaves (left & right), each with inner recessed panel & handle
  const doors = `
    <path d="M134 59L166 72V125L134 134Z" fill="${doorLUrl}" stroke="${pal.shadow}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M140 68L160 76V120L140 126Z" fill="none" stroke="${pal.shadow}" stroke-width="1.1" stroke-linejoin="round" opacity=".7"/>
    <path d="M150 96H158" stroke="${pal.handle}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M266 59L234 72V125L266 134Z" fill="${doorRUrl}" stroke="${pal.shadow}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M260 68L240 76V120L260 126Z" fill="none" stroke="${pal.shadow}" stroke-width="1.1" stroke-linejoin="round" opacity=".7"/>
    <path d="M250 96H242" stroke="${pal.handle}" stroke-width="2.2" stroke-linecap="round"/>`;

  // Glowing threshold floor light mat spilling out below the doorway
  const threshold = `<path d="M164 125H236L258 142H142Z" fill="${matUrl}" stroke="${pal.shadow}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M136 146H264" stroke="${pal.accent}" stroke-width="1.4" stroke-linecap="round" opacity=".88"/>`;

  // ── Dynamic typography (opentype.js outlines — zero <text> elements) ──
  const bright = "#fff8e8";
  const subColor = "#f4d7ca";
  const titleText = fit(f.heavy, "Maintainer", 276, 54, 24, 0.3);
  const whoText = fit(f.heavy, `@${o.login}`.toUpperCase(), 272, 26, 9, 0.8);
  const numText = fit(f.heavy, o.n, 248, 66, 26, 0.4);
  const lineFit = fit(f.condensed, o.line, 240, 21, 10, 0.5);

  // Clean vertical rhythm:
  //   chamber bottom: 148 | "Maintainer" cap top ~161, base 200 (13px gap)
  //   @{login} cap top ~216, base 234 (16px below Maintainer base, 16px above divider)
  //   mid divider: 250    | count cap top ~263, base 310 (13px below divider)
  //   sublabel cap ~325, base 340 (15px below count base, 15px above divider)
  //   bottom divider: 355 | 5 diamonds centered at 371 (pedestal inner bottom ~385)
  const titlePath = lineText(f.heavy, titleText.text, titleText.size, CX, 200, 0.3);
  const whoPath = lineText(f.heavy, whoText.text, whoText.size, CX, 234, 0.8);
  const numPath = lineText(f.heavy, numText.text, numText.size, CX, 310, 0.4);
  const linePath = lineText(f.condensed, lineFit.text, lineFit.size, CX, 340, 0.5);

  return `<defs>
    <linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="28" y1="18" x2="372" y2="394">${stops(pal.bevel)}</linearGradient>
    <linearGradient id="${id}r" gradientUnits="userSpaceOnUse" x1="28" y1="394" x2="372" y2="18">${stops(pal.innerBevel)}</linearGradient>
    <linearGradient id="${id}t" gradientUnits="userSpaceOnUse" x1="40" y1="40" x2="360" y2="380">${stops(pal.trim)}</linearGradient>
    <radialGradient id="${id}e" gradientUnits="userSpaceOnUse" cx="110" cy="210" r="320">
      <stop offset="0" stop-color="#7c0d39"/>
      <stop offset=".52" stop-color="#4a0b26"/>
      <stop offset="1" stop-color="#220716"/>
    </radialGradient>
    <linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="200" y1="44" x2="200" y2="128">
      <stop offset="0" stop-color="#fcc97c"/>
      <stop offset=".58" stop-color="#ffdfa0"/>
      <stop offset="1" stop-color="#fff8dc"/>
    </linearGradient>
    <linearGradient id="${id}w" gradientUnits="userSpaceOnUse" x1="200" y1="125" x2="200" y2="143">
      <stop offset="0" stop-color="#fff6d4"/>
      <stop offset="1" stop-color="#f8ca82"/>
    </linearGradient>
    <linearGradient id="${id}dl" gradientUnits="userSpaceOnUse" x1="134" y1="95" x2="166" y2="95">${stops(pal.doorL)}</linearGradient>
    <linearGradient id="${id}dr" gradientUnits="userSpaceOnUse" x1="234" y1="95" x2="266" y2="95">${stops(pal.doorR)}</linearGradient>
    <linearGradient id="${id}df" gradientUnits="userSpaceOnUse" x1="140" y1="366" x2="260" y2="380">${stops(pal.diamondFill)}</linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="${id}c"><path d="${contourPath}"/></clipPath>
    <clipPath id="${id}ch"><path d="${chamberPath}"/></clipPath>
  </defs>
  <g>
    <path d="${contourPath}" fill="${pal.contour}"/>
    <path d="${bevelPath}" fill="${bevelUrl}" stroke="${pal.contour}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="${bevelInnerPath}" fill="${innerBevelUrl}" stroke="${pal.shadow}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="${enamelOuterPath}" fill="${enamelUrl}" stroke="${pal.contour}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="${pinstripePath}" fill="none" stroke="${trimUrl}" stroke-width="1.15" opacity=".78"/>

    <path d="${chamberPath}" fill="#2e0a1d"/>
    <g clip-path="url(#${id}ch)"><path d="${chamberWaves(waveCount)}" fill="none" stroke="${pal.wave}" stroke-width="1.05" opacity="${pal.waveOpacity}"/></g>
    <path d="${chamberPath}" fill="none" stroke="${trimUrl}" stroke-width="1.45" stroke-linejoin="round"/>
    <path d="${chamberInset}" fill="none" stroke="${pal.shadow}" stroke-width=".9" stroke-linejoin="round" opacity=".65"/>
    ${panelBars}

    ${arches.join("")}
    <path d="${portal}" fill="${glowUrl}" stroke="${pal.shadow}" stroke-width="1.8"/>
    ${gable}
    ${jewel}
    ${threshold}
    ${doors}

    ${sideLines}
    <path d="${titlePath}" fill="#17040e" opacity=".45" transform="translate(0 1.8)"/>
    <path d="${titlePath}" fill="${bright}"/>
    <path d="${whoPath}" fill="${pal.accent}"/>
    <path d="M68 250H332" stroke="${trimUrl}" stroke-width="1.35" stroke-linecap="round" opacity=".88"/>
    <path d="${numPath}" fill="#17040e" opacity=".48" transform="translate(0 2)"/>
    <path d="${numPath}" fill="${bright}"/>
    <path d="${linePath}" fill="${subColor}"/>
    <path d="M112 355H288" stroke="${trimUrl}" stroke-width="1.2" stroke-linecap="round" opacity=".82"/>
    ${diamonds(371, filled, pal, diamUrl)}
    ${o.shine === false ? "" : `<g clip-path="url(#${id}c)"><rect class="gl" x="-190" y="0" width="110" height="420" fill="url(#${id}s)" transform="skewX(-18)"/></g>`}
  </g>`;
}

export function plaqueSvg(o: PlaqueInput, title: string, width = 180): string {
  const t = esc(title), shine = o.shine !== false && o.earned !== false;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round((width * SEAL.h) / SEAL.w)}" viewBox="0 0 ${SEAL.w} ${SEAL.h}" role="img" aria-label="${t}"><title>${t}</title>${shine ? GLINT : ""}${plaqueBody({ ...o, shine })}</svg>`;
}
