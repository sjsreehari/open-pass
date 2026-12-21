import "server-only";
import type { Font } from "opentype.js";
import { arcText, fonts, lineText, measure } from "./glyphs";
import { rng, stampTraits, type StampShape } from "./traits";
import type { Tier } from "../passport";

// Stamp v2: a rubber passport stamp, struck by hand.
// Canvas is 320x320; the main stamp sits in the middle and higher tiers add
// a second strike (visa), an embossed gold seal (resident) or a holographic
// visa sticker underneath (citizen).

const C = 160;
const r2 = (v: number) => Math.round(v * 100) / 100;

function fitSize(font: Font, text: string, maxW: number, maxSize: number, minSize: number, tracking = 0) {
  let size = maxSize;
  while (size > minSize && measure(font, text, size, tracking) > maxW) size -= 0.5;
  let t = text;
  while (measure(font, t, size, tracking) > maxW && t.length > 3) t = `${t.slice(0, -2)}…`;
  return { size, text: t };
}

function fmtDate(iso: string) {
  const d = new Date(iso);
  const m = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase();
  return `${String(d.getUTCDate()).padStart(2, "0")} ${m} ${d.getUTCFullYear()}`;
}

function star(cx: number, cy: number, R: number, r = R * 0.45, points = 5, rot = -Math.PI / 2) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? r : R;
    const a = rot + (i * Math.PI) / points;
    d += `${i ? "L" : "M"}${r2(cx + rad * Math.cos(a))} ${r2(cy + rad * Math.sin(a))}`;
  }
  return `${d}Z`;
}

/** Git merge glyph: the "plane" of our entry stamps. */
function mergeGlyph(cx: number, cy: number, s = 1) {
  const p = (x: number, y: number) => `${r2(cx + x * s)} ${r2(cy + y * s)}`;
  return `
    <circle cx="${r2(cx - 7 * s)}" cy="${r2(cy - 11 * s)}" r="${r2(3.6 * s)}" fill="none" stroke-width="${r2(2.6 * s)}"/>
    <circle cx="${r2(cx - 7 * s)}" cy="${r2(cy + 11 * s)}" r="${r2(3.6 * s)}" fill="none" stroke-width="${r2(2.6 * s)}"/>
    <circle cx="${r2(cx + 8 * s)}" cy="${r2(cy + 1 * s)}" r="${r2(3.6 * s)}" fill="none" stroke-width="${r2(2.6 * s)}"/>
    <path d="M${p(-7, -7.4)}L${p(-7, 7.4)}M${p(-7, -7.4)}C${p(-7, 0)} ${p(0, 1)} ${p(4.4, 1)}" fill="none" stroke-width="${r2(2.6 * s)}" stroke-linecap="round"/>`;
}

type Ctx = { owner: string; name: string; date: string; pr: number; fill: string };

function roundLike(ctx: Ctx, outer: string, inner: string, innerR: number) {
  const f = fonts;
  const owner = fitSize(f.condensed, ctx.owner, Math.PI * (innerR + 6) * 0.82, 19, 12, 2);
  const nameFit = fitSize(f.heavy, ctx.name, (innerR - 10) * 1.72, 38, 15, 0.2);
  const mergedW = measure(f.condensed, "MERGED", 17, 3.2);
  const starA = mergedW / 2 / (innerR + 20) + 0.2;
  const sr = innerR + 13;
  return `
    ${outer}${inner}
    <circle cx="${C}" cy="${C}" r="${innerR}" fill="none" stroke-width="1.7"/>
    <path d="${arcText(f.condensed, owner.text, owner.size, C, C, innerR + 6, "top", 2)}"/>
    <path d="${arcText(f.condensed, "MERGED", 17, C, C, innerR + 20, "bottom", 3.2)}"/>
    <path d="${star(C + sr * Math.sin(starA), C + sr * Math.cos(starA), 5)}${star(C - sr * Math.sin(starA), C + sr * Math.cos(starA), 5)}"/>
    <g stroke="${ctx.fill}">${mergeGlyph(C, C - innerR * 0.55, 0.95)}</g>
    <path d="${lineText(f.heavy, nameFit.text, nameFit.size, C, C + nameFit.size * 0.33, 0.2)}"/>
    <path d="M${C - innerR * 0.72} ${C + 15}H${C + innerR * 0.72}M${C - innerR * 0.72} ${C + 37}H${C + innerR * 0.72}" stroke="${ctx.fill}" stroke-width="1.5"/>
    <path d="${lineText(f.mono, ctx.date, 13.5, C, C + 31, 0.6)}"/>
    <path d="${lineText(f.semi, `PR ${ctx.pr}`, 12.5, C, C + innerR * 0.7, 1.5)}"/>`;
}

function shapeBody(shape: StampShape, ctx: Ctx): string {
  const f = fonts;
  switch (shape) {
    case "round":
      return roundLike(
        ctx,
        `<circle cx="${C}" cy="${C}" r="113" fill="none" stroke-width="5.5"/>`,
        `<circle cx="${C}" cy="${C}" r="105" fill="none" stroke-width="1.6"/>`,
        80,
      );
    case "octagon": {
      const oct = (R: number) => {
        let d = "";
        for (let i = 0; i < 8; i++) {
          const a = Math.PI / 8 + (i * Math.PI) / 4;
          d += `${i ? "L" : "M"}${r2(C + R * Math.cos(a))} ${r2(C + R * Math.sin(a))}`;
        }
        return `${d}Z`;
      };
      return roundLike(
        ctx,
        `<path d="${oct(120)}" fill="none" stroke-width="5.5" stroke-linejoin="round"/>`,
        `<path d="${oct(112)}" fill="none" stroke-width="1.6" stroke-linejoin="round"/>`,
        80,
      );
    }
    case "oval": {
      const owner = fitSize(f.condensed, ctx.owner, 150, 19, 12, 2.4);
      const nameFit = fitSize(f.heavy, ctx.name, 176, 38, 15, 0.2);
      return `
        <ellipse cx="${C}" cy="${C}" rx="126" ry="96" fill="none" stroke-width="5.5"/>
        <ellipse cx="${C}" cy="${C}" rx="118" ry="88" fill="none" stroke-width="1.6"/>
        <path d="${lineText(f.condensed, owner.text, owner.size, C, 104, 2.4)}"/>
        <path d="${star(C - measure(f.condensed, owner.text, owner.size, 2.4) / 2 - 14, 98, 5)}${star(C + measure(f.condensed, owner.text, owner.size, 2.4) / 2 + 14, 98, 5)}"/>
        <path d="M70 116H250" stroke="${ctx.fill}" stroke-width="1.5"/>
        <path d="${lineText(f.heavy, nameFit.text, nameFit.size, C, 150 + nameFit.size * 0.33, 0.2)}"/>
        <path d="${lineText(f.mono, ctx.date, 13.5, C, 191, 0.6)}"/>
        <path d="M70 200H250" stroke="${ctx.fill}" stroke-width="1.5"/>
        <g stroke="${ctx.fill}">${mergeGlyph(112, 224, 0.62)}</g>
        <path d="${lineText(f.condensed, `MERGED  PR ${ctx.pr}`, 14, C + 8, 229, 2)}"/>`;
    }
    case "frame": {
      const owner = fitSize(f.condensed, ctx.owner, 200, 18, 12, 2.4);
      const nameFit = fitSize(f.heavy, ctx.name, 158, 38, 15, 0.2);
      return `
        <rect x="30" y="74" width="260" height="172" rx="9" fill="none" stroke-width="5.5"/>
        <rect x="38" y="82" width="244" height="156" rx="5" fill="none" stroke-width="1.6"/>
        <path d="${lineText(f.condensed, owner.text, owner.size, C, 106, 2.4)}"/>
        <path d="M38 115H282M38 210H282" stroke="${ctx.fill}" stroke-width="1.6"/>
        <circle cx="76" cy="162" r="25" fill="none" stroke-width="1.8"/>
        <g stroke="${ctx.fill}">${mergeGlyph(77, 162, 1.05)}</g>
        <path d="${lineText(f.heavy, nameFit.text, nameFit.size, 188, 150 + nameFit.size * 0.2, 0.2)}"/>
        <path d="${lineText(f.mono, ctx.date, 13.5, 188, 194, 0.6)}"/>
        <path d="M118 177H258" stroke="${ctx.fill}" stroke-width="1.2"/>
        <path d="${lineText(f.condensed, `MERGED     PR ${ctx.pr}`, 15, C, 231, 2.6)}"/>`;
    }
    case "ticket": {
      const x0 = 62, x1 = 258, y0 = 34, y1 = 286, k = 16;
      const notched = `M${x0 + k} ${y0}H${x1 - k}A${k} ${k} 0 0 0 ${x1} ${y0 + k}V${y1 - k}A${k} ${k} 0 0 0 ${x1 - k} ${y1}H${x0 + k}A${k} ${k} 0 0 0 ${x0} ${y1 - k}V${y0 + k}A${k} ${k} 0 0 0 ${x0 + k} ${y0}Z`;
      const owner = fitSize(f.condensed, ctx.owner, 150, 18, 11, 2.2);
      const nameFit = fitSize(f.heavy, ctx.name, 156, 40, 15, 0.2);
      return `
        <path d="${notched}" fill="none" stroke-width="5.5"/>
        <rect x="${x0 + 9}" y="${y0 + 9}" width="${x1 - x0 - 18}" height="${y1 - y0 - 18}" rx="3" fill="none" stroke-width="1.5" stroke-dasharray="5 3.4"/>
        <path d="${lineText(f.condensed, owner.text, owner.size, C, 74, 2.2)}"/>
        <path d="M82 86H238" stroke="${ctx.fill}" stroke-width="1.6"/>
        <g stroke="${ctx.fill}">${mergeGlyph(C, 120, 1.15)}</g>
        <path d="${lineText(f.heavy, nameFit.text, nameFit.size, C, 172 + nameFit.size * 0.2, 0.2)}"/>
        <path d="M86 192H234M86 214H234" stroke="${ctx.fill}" stroke-width="1.5"/>
        <path d="${lineText(f.mono, ctx.date, 13.5, C, 208, 0.6)}"/>
        <path d="${lineText(f.condensed, "MERGED", 20, C, 248, 5)}"/>
        <path d="${lineText(f.semi, `PR ${ctx.pr}`, 12.5, C, 266, 1.5)}"/>`;
    }
  }
}

function inkFilter(id: string, seed: number, rough = 2.4) {
  return `
  <filter id="${id}" x="0" y="0" width="320" height="320" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="${seed % 89}" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="${rough}" xChannelSelector="R" yChannelSelector="G" result="rough"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed="${seed % 71}" result="grain"/>
    <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.3 0 0 0 1.52" result="grainA"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="3" seed="${seed % 53}" result="blot"/>
    <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.2 0 0 0 2.15" result="blotA"/>
    <feComposite in="grainA" in2="blotA" operator="arithmetic" k1="1" result="mask"/>
    <feComposite in="rough" in2="mask" operator="in"/>
  </filter>`;
}

function pressureMask(id: string, angle: number, pressure: number) {
  return `
  <linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="40" y1="160" x2="280" y2="160" gradientTransform="rotate(${angle} 160 160)">
    <stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${r2(1 - pressure)}"/>
  </linearGradient>
  <mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="320">
    <rect width="320" height="320" fill="url(#${id}g)"/>
  </mask>`;
}

function signature(seed: number, x: number, y: number, w: number) {
  const r = rng(seed ^ 0x5bd1e995);
  let d = `M${x} ${y}`;
  let cx = x;
  const steps = 6;
  for (let i = 0; i < steps; i++) {
    const nx = cx + w / steps;
    const up = (r() * 16 + 6) * (i % 2 ? 1 : -1);
    d += `C${r2(cx + 4)} ${r2(y + up)} ${r2(nx - 10)} ${r2(y - up * 1.1)} ${r2(nx)} ${r2(y + (r() * 6 - 3))}`;
    cx = nx;
  }
  d += `M${r2(x + w * 0.1)} ${r2(y + 12)}Q${r2(x + w * 0.6)} ${r2(y + 4)} ${r2(x + w * 1.05)} ${r2(y + 9)}`;
  return d;
}

function visaStrike(ctx: Ctx, ink: string, seed: number, id: string) {
  const r = rng(seed ^ 0x9e3779b9);
  const rot = -6 - r() * 10;
  const f = fonts;
  return `
  <g filter="url(#${id}f2)" opacity=".93">
    <g transform="translate(212 248) rotate(${r2(rot)})" fill="${ink}" stroke="${ink}" stroke-width=".3">
      <rect x="-74" y="-36" width="148" height="72" rx="5" fill="none" stroke-width="3.6"/>
      <rect x="-68" y="-30" width="136" height="60" rx="3" fill="none" stroke-width="1.2"/>
      <path d="${lineText(f.heavy, "VISA", 27, -30, 3, 1.5)}"/>
      <path d="${lineText(f.condensed, "MULTIPLE ENTRY", 9.5, 30, -10, 0.8)}"/>
      <path d="${lineText(f.mono, ctx.date.slice(3), 10.5, 30, 5, 0.3)}"/>
      <path d="M-60 12H60" stroke-width="1"/>
      <path d="${lineText(f.condensed, "VALID FOR LIFE", 10.5, 0, 25, 2)}"/>
    </g>
  </g>
  <path d="${signature(seed, 190, 276, 84)}" fill="none" stroke="#1d2f7c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
}

function goldSeal(id: string, cx: number, cy: number) {
  const f = fonts;
  let burst = "";
  const N = 36;
  for (let i = 0; i < N * 2; i++) {
    const rad = i % 2 ? 43 : 48;
    const a = (i * Math.PI) / N;
    burst += `${i ? "L" : "M"}${r2(cx + rad * Math.cos(a))} ${r2(cy + rad * Math.sin(a))}`;
  }
  return `
  <g filter="url(#${id}sh)">
    <path d="${burst}Z" fill="url(#${id}gold)"/>
    <circle cx="${cx}" cy="${cy}" r="37" fill="url(#${id}gold2)"/>
    <circle cx="${cx}" cy="${cy}" r="37" fill="none" stroke="#8a6414" stroke-width=".9" opacity=".7"/>
    <circle cx="${cx}" cy="${cy}" r="32" fill="none" stroke="#fff3c4" stroke-width=".7" stroke-dasharray=".2 2.4" stroke-linecap="round"/>
    <g fill="#6e4f0f" opacity=".85">
      <path d="${arcText(f.condensed, "RESIDENT", 10, cx, cy, 22.5, "top", 1.6)}"/>
      <path d="${arcText(f.condensed, "OPEN SOURCE", 8.5, cx, cy, 30.5, "bottom", 1.2)}"/>
    </g>
    <g stroke="#6e4f0f" opacity=".85">${mergeGlyph(cx, cy + 1, 0.62)}</g>
    <g fill="#fff6d0" opacity=".5" transform="translate(-.6 -.6)">
      <path d="${arcText(f.condensed, "RESIDENT", 10, cx, cy, 22.5, "top", 1.6)}"/>
    </g>
  </g>`;
}

function citizenCard(id: string, seed: number, ink: string) {
  const r = rng(seed ^ 0x27d4eb2d);
  let waves = "";
  for (let i = 0; i < 26; i++) {
    const y = 20 + i * 11;
    const a = 6 + r() * 4;
    waves += `<path d="M8 ${y}C70 ${y - a * 2} 120 ${y + a * 2} 160 ${y}S250 ${y - a * 2} 312 ${y}" fill="none" stroke="${i % 2 ? "#9fd3c7" : "#b8aef0"}" stroke-width=".6" opacity=".9"/>`;
  }
  return `
  <rect x="6" y="6" width="308" height="308" rx="26" fill="#f6f5ef"/>
  <g clip-path="url(#${id}clip)">${waves}
    <rect x="6" y="6" width="308" height="308" fill="url(#${id}holo)" opacity=".38"/>
  </g>
  <rect x="6" y="6" width="308" height="308" rx="26" fill="none" stroke="${ink}" stroke-opacity=".25" stroke-width="1.2"/>
  <rect x="14" y="14" width="292" height="292" rx="20" fill="none" stroke="#c9b26a" stroke-width="1" stroke-dasharray="1 3" opacity=".9"/>`;
}

export type RenderOptions = {
  repo: string;
  tier: Tier;
  date: string; // ISO date of the first merge
  pr: number;
  /** extra suffix for element ids when several copies share a page */
  uid?: string;
  /** set false for a straight stamp (e.g. in share images) */
  tilt?: boolean;
};

export function renderStamp({ repo, tier, date, pr, uid = "", tilt = true }: RenderOptions): string {
  const t = stampTraits(repo);
  const [ownerRaw, nameRaw] = repo.split("/");
  const id = `s${t.seed.toString(36)}${tier[0]}${uid}`;
  const ctx: Ctx = {
    owner: ownerRaw.toUpperCase(),
    name: nameRaw.toUpperCase(),
    date: fmtDate(date),
    pr,
    fill: t.ink.hex,
  };
  const body = shapeBody(t.shape, ctx);
  const rot = tilt ? r2(t.rotation) : 0;
  const isCitizen = tier === "citizen";

  const defs = `<defs>
    ${inkFilter(`${id}f`, t.seed)}
    ${inkFilter(`${id}f2`, t.seed + 7, 1.8)}
    ${pressureMask(`${id}m`, t.pressureAngle, isCitizen ? 0.15 : t.pressure)}
    <linearGradient id="${id}gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8c6516"/><stop offset=".3" stop-color="#f1d77e"/><stop offset=".5" stop-color="#b98d2a"/>
      <stop offset=".72" stop-color="#ffe9a3"/><stop offset="1" stop-color="#7c5810"/>
    </linearGradient>
    <radialGradient id="${id}gold2" cx=".35" cy=".3" r=".9">
      <stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#dcb551"/><stop offset="1" stop-color="#946b18"/>
    </radialGradient>
    <linearGradient id="${id}holo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff9bd2"/><stop offset=".25" stop-color="#9be7ff"/><stop offset=".5" stop-color="#c6ffa8"/>
      <stop offset=".75" stop-color="#ffe59b"/><stop offset="1" stop-color="#c3a6ff"/>
    </linearGradient>
    <clipPath id="${id}clip"><rect x="6" y="6" width="308" height="308" rx="26"/></clipPath>
    <filter id="${id}sh" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="1.6" stdDeviation="1.6" flood-color="#3b2a06" flood-opacity=".45"/>
    </filter>
  </defs>`;

  const main = `
    <g mask="url(#${id}m)">
      <g filter="url(#${id}f)" opacity=".94">
        <g transform="rotate(${rot} ${C} ${C})" fill="${t.ink.hex}" stroke="${t.ink.hex}" stroke-width=".35">${body}</g>
      </g>
    </g>`;

  const layers = [
    isCitizen ? citizenCard(id, t.seed, t.ink.hex) : "",
    main,
    tier === "visa" || tier === "resident" ? visaStrike(ctx, t.secondInk.hex, t.seed, id) : "",
    tier === "resident" || tier === "citizen" ? goldSeal(id, isCitizen ? 262 : 70, isCitizen ? 262 : 258) : "",
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" role="img" aria-label="${repo.replace(/[<>&"]/g, "")} stamp">${defs}${layers.join("")}</svg>`;
}
