import "server-only";
import { mix, type Shape } from "../design/schema";
import { hash, r2 } from "../rand";
import { crest, rosette } from "../stamp/crest";
import { arcText, fonts, lineText } from "../stamp/glyphs";
import { esc, fit } from "../stamp/render";
import { GEOMETRY } from "../stamp/shapes";
import { RANKS, type Rank } from "./ranks";

// The badge: a project's stamp struck in metal and enamel.
//   silhouette + field = the kind of work     enamel + crest = whose project
//   metal + trim       = how much of it       ribbon + line  = what it's for
// No paper behind it, so it sits on GitHub's light and dark themes alike.

export const SEAL = { w: 400, h: 412 };
const C = 160;

export type Glyph = { d: string; fill?: boolean };
export type SealInput = {
  shape: Shape;
  inks: [string, string];
  crest: string;
  crestPath?: string | null;
  /** small line above the name: the owner */
  over: string;
  /** the big word: the repository */
  name: string;
  ribbon: string;
  glyph: Glyph;
  /** the plain-language count: "20 bugs fixed" */
  line: string;
  rank: Rank;
  /** which engraving fills the enamel */
  field: Field;
  /** put the glyph in the middle medal instead of a crest */
  emblem?: boolean;
  /** the name is a number and the point of the badge: give it all the room there is */
  big?: boolean;
  uid?: string;
  /** a moving glint; off for bitmaps */
  shine?: boolean;
};

export const METAL: Record<Rank, string[]> = {
  1: ["#8a919d", "#c3c9d2", "#6b727e", "#aab1bc", "#5a616d", "#878e9a"],
  2: ["#8d4a25", "#f3b78d", "#a85c31", "#f9d2b4", "#96502a", "#c67f52"],
  3: ["#838b99", "#ffffff", "#9aa3b1", "#eef2f7", "#7c8593", "#c9d0da"],
  4: ["#94650f", "#ffe792", "#bd8a22", "#fff5c4", "#a87414", "#e4bd55"],
  5: ["#7f93ad", "#ffffff", "#a9bfd6", "#f4fbff", "#7288a6", "#cfe0f0"],
  6: ["#ff9ccf", "#a5dcff", "#b6ffd8", "#fff3a6", "#d3b0ff", "#8fe9ff"],
};
export const DEEP: Record<Rank, string> = { 1: "#2d323c", 2: "#4c210c", 3: "#343b48", 4: "#4d3203", 5: "#26364c", 6: "#2a1a55" };

export type Field = "burst" | "mesh" | "speed" | "scales" | "lines" | "grid" | "weave" | "blocks";

/** Engraving behind the lettering, one pattern per kind of work. */
function field(kind: Field, cx: number, cy: number): string {
  let d = "";
  switch (kind) {
    case "burst":
      for (let i = 0; i < 36; i++) { const a = (i / 36) * 2 * Math.PI; d += `M${r2(cx + 34 * Math.cos(a))} ${r2(cy + 34 * Math.sin(a))}L${r2(cx + 260 * Math.cos(a))} ${r2(cy + 260 * Math.sin(a))}`; }
      break;
    case "mesh":
      for (let row = -1; row < 13; row++) for (let col = -1; col < 13; col++) {
        const x = col * 27 + (row % 2 ? 13.5 : 0), y = row * 23.400;
        d += `M${r2(x)} ${r2(y - 15.600)}l13.500 7.800v15.600l-13.500 7.800l-13.500 -7.800v-15.600z`;
      }
      break;
    case "speed":
      for (let i = 0; i < 34; i++) { const y = i * 9.700; const s = (i * 67) % 150; d += `M${-20 + s} ${r2(y)}h${70 + ((i * 53) % 120)}M${190 + ((i * 41) % 90)} ${r2(y)}h170`; }
      break;
    case "scales":
      for (let row = 0; row < 18; row++) for (let col = -1; col < 12; col++) { const x = col * 30 + (row % 2 ? 15 : 0), y = row * 19; d += `M${x} ${y}a15 15 0 0 0 30 0`; }
      break;
    case "lines":
      for (let i = 0; i < 34; i++) d += `M0 ${i * 10}h320`;
      d += "M64 0v320M70 0v320";
      break;
    case "grid":
      for (let i = 0; i < 18; i++) d += `M${i * 19} 0v320M0 ${i * 19}h320`;
      break;
    case "weave":
      for (let i = -18; i < 34; i++) d += `M${i * 19} 0l320 320M${i * 19 + 9} 0l320 320M${i * 19} 320l320 -320`;
      break;
    default:
      for (let row = 0; row < 12; row++) for (let col = -1; col < 9; col++) {
        const x = col * 40 + (row % 2 ? 20 : 0), y = row * 34;
        d += `M${x} ${y}l20 11.500l20 -11.500M${x + 20} ${y + 11.500}v22.500M${x} ${y}v22.500l20 11.500l20 -11.500`;
      }
  }
  return d;
}

/** Two laurel branches meeting at the bottom. More pairs reach further round; `size` is the length of a leaf. */
export function laurel(cx: number, cy: number, R: number, pairs = 11, size = 25, berries = false) {
  let d = "", stem = "", dots = "";
  for (const s of [-1, 1]) {
    for (let i = 0; i < pairs; i++) {
      const a = Math.PI / 2 - s * (0.2 + i * 0.178);
      if (berries && i % 2 && i < pairs - 1) { const q = a - s * 0.089, x = cx + (R + 9) * Math.cos(q), y = cy + (R + 9) * Math.sin(q); dots += `M${r2(x - 3.4)} ${r2(y)}a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z`; }
      for (const side of [-1, 1]) {
        const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
        const lean = a - s * Math.PI / 2 + side * 0.62, l = size - i * 0.65;
        const tx = x + l * Math.cos(lean), ty = y + l * Math.sin(lean);
        const nx = -Math.sin(lean) * l * 0.27, ny = Math.cos(lean) * l * 0.27, mx = (x + tx) / 2, my = (y + ty) / 2;
        d += `M${r2(x)} ${r2(y)}Q${r2(mx + nx)} ${r2(my + ny)} ${r2(tx)} ${r2(ty)}Q${r2(mx - nx)} ${r2(my - ny)} ${r2(x)} ${r2(y)}Z`;
      }
    }
    for (let i = 0; i <= 20; i++) { const a = Math.PI / 2 - s * (0.1 + (i / 20) * (0.12 + (pairs - 1) * 0.178)); stem += `${i ? "L" : "M"}${r2(cx + R * Math.cos(a))} ${r2(cy + R * Math.sin(a))}`; }
  }
  return { leaves: d, stem, dots };
}

export const star = (cx: number, cy: number, r: number) => {
  let d = "";
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI, q = i % 2 ? r * 0.44 : r; d += `${i ? "L" : "M"}${r2(cx + q * Math.sin(a))} ${r2(cy - q * Math.cos(a))}`; }
  return `${d}Z`;
};

const BOTTOM: Record<Shape, number> = { circle: 294, scallop: 296, hexagon: 306, diamond: 311, shield: 301, page: 294, arch: 292, oval: 264, frame: 252, slant: 250 };

// Badges led by a number: a larger mark at the top, the number filling the space
// down to the ribbon, and the owner at the foot when the rim doesn't carry them.
const BIG: Partial<Record<Shape, { crest: [number, number, number]; band: number; date: number; foot: number }>> = {
  circle: { crest: [C, 87, 23], band: 183, date: 231, foot: 0 },
  scallop: { crest: [C, 88, 22], band: 183, date: 231, foot: 0 },
  hexagon: { crest: [C, 76, 27], band: 185, date: 237, foot: 259 },
  diamond: { crest: [C, 77, 23], band: 175, date: 222, foot: 244 },
  shield: { crest: [C, 73, 26], band: 179, date: 227, foot: 249 },
  page: { crest: [C, 71, 28], band: 188, date: 243, foot: 266 },
  arch: { crest: [C, 77, 30], band: 190, date: 244, foot: 266 },
};
function layout(shape: Shape, big?: boolean) {
  const g = GEOMETRY[shape], b = big ? BIG[shape] : undefined;
  if (!b) return { ...g, over: g.owner };
  const top = b.crest[1] + b.crest[2] + 5, cap = b.band - top - 15;
  return { ...g, crest: b.crest, band: [b.band, g.band[1]] as [number, number], date: b.date, over: b.foot, name: b.band - 8, nameMax: cap / 0.7 };
}

/** What a photographed medal needs to know: its metal from dark to bright, and the drawing's own frame of reference. */
export const metalOf = (r: Rank) => [mix(DEEP[r], "#000000", 0.35), METAL[r][4], METAL[r][2], METAL[r][5], METAL[r][1], mix(METAL[r][3], "#ffffff", 0.35)];
export const outlineOf = (shape: Shape, inset: number) => ({ d: GEOMETRY[shape].path(inset), lean: GEOMETRY[shape].lean ? ` transform="translate(${r2(-C * Math.tan((GEOMETRY[shape].lean! * Math.PI) / 180))} 0) skewX(${GEOMETRY[shape].lean})"` : "" });

/** Everything inside a 400x412 box, without the outer <svg>. `mounted`: only what sits inside a real metal rim, on the 320 canvas. */
export function sealBody(o: SealInput, mounted = false): string {
  const { shape, rank, inks: [ink, ink2] } = o;
  const g = layout(shape, o.big), f = fonts;
  const id = `b${hash(`${o.over}/${o.name}/${o.ribbon}`).toString(36)}${rank}${o.uid ?? ""}`;
  const metal = `url(#${id}m)`, deep = DEEP[rank];
  const rim = g.ring ? 31 : 13;
  const side = shape === "frame" || shape === "slant";
  const bright = "#fffaf0";
  const enamel = [mix(ink, "#ffffff", 0.2), ink, mix(ink, "#03040f", 0.52)];
  const goldish = rank >= 4;

  // ── lettering ──
  const nameW = g.half(g.name - (o.big ? 30 : 14)) * 2 - (g.ring ? 14 : 24);
  const nm = fit(f.heavy, o.name.toUpperCase(), nameW, g.nameMax + 2, 15, 0.4);
  const ow = g.ring ? fit(f.condensed, o.over.toUpperCase(), 236, 20, 11, 3) : fit(f.condensed, o.over.toUpperCase(), g.half(g.over - 6) * 2 - 26, o.big ? 16 : 19, 10, 2.4);
  const ownerPath = g.ring ? arcText(f.condensed, ow.text, ow.size, C, C, 111.500, "top", 3) : lineText(f.condensed, ow.text, ow.size, g.x, g.over, 2.4);
  const lineY = side ? 231 : g.date + 5;
  const ln = fit(f.condensed, o.line.toUpperCase(), side ? 208 : g.half(lineY) * 2 - 20, side ? 19 : 21, 11, 0.9);
  const linePath = lineText(f.condensed, ln.text, ln.size, C, lineY, 0.9);

  // ── ribbon ──
  const [bt, bh0] = g.band;
  const bh = bh0 + 3, by = bt - 1;
  const winged = rank >= 3;
  const edgeHalf = { circle: 134, scallop: 136, hexagon: 126, diamond: 126, shield: 112, page: 101, arch: 101, oval: 143, frame: 142, slant: 134 }[shape];
  const half = winged ? Math.min(158, edgeHalf + 13) : 170;
  const inner = Math.min(g.half(bt), g.half(bt + bh0)) * (side ? 1.5 : 1);
  const lb = fit(f.heavy, o.ribbon.toUpperCase(), (winged ? half - 6 : inner) * 2 - (o.emblem ? 20 : 48), bh * 0.76, 10, 1.8);
  const gs = (bh * 0.6) / 24, total = lb.width + (o.emblem ? 0 : 9 + 24 * gs), bx = C - total / 2;
  const on = goldish ? deep : bright;
  const ribbonFill = goldish ? metal : ink2;
  const ribbonLip = goldish ? mix(METAL[rank][2], "#000000", 0.3) : mix(ink2, "#ffffff", 0.4);
  const tail = (s: 1 | -1) => {
    const x = C + s * half, y = by + 9;
    return `<path d="M${x - s * 26} ${y}H${x + s * 25}L${x + s * 13} ${y + bh / 2}L${x + s * 25} ${y + bh}H${x - s * 26}Z" fill="${goldish ? mix(METAL[rank][2], "#000000", 0.24) : mix(ink2, "#000000", 0.34)}"/><path d="M${x} ${by + bh}L${x - s * 17} ${by + bh}L${x - s * 17} ${by + bh + 9}Z" fill="${goldish ? mix(deep, "#000000", 0.2) : mix(ink2, "#000000", 0.66)}"/>`;
  };
  const glyph = `<g transform="translate(${r2(bx)} ${r2(by + bh / 2 - 12 * gs)}) scale(${r2(gs)})"><path d="${o.glyph.d}" ${o.glyph.fill ? `fill="${on}"` : `fill="none" stroke="${on}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"`}/></g>`;
  const ribbonWords = `${o.emblem ? "" : glyph}<path fill="${on}" d="${lineText(f.heavy, lb.text, lb.size, C + total / 2 - lb.width / 2, by + bh / 2 + lb.size * 0.35, 1.8)}"/>`;
  const ribbon = winged
    ? `${tail(-1)}${tail(1)}<rect x="${C - half}" y="${by}" width="${half * 2}" height="${bh}" rx="2.500" fill="${ribbonFill}"/><path d="M${C - half + 5} ${by + 3.500}H${C + half - 5}M${C - half + 5} ${by + bh - 3.500}H${C + half - 5}" stroke="${ribbonLip}" stroke-width="1.1" opacity=".75"/>`
    : `<g clip-path="url(#${id}i)"><rect x="0" y="${by}" width="320" height="${bh}" fill="${ribbonFill}"/><path d="M0 ${by + 1}H320M0 ${by + bh - 1}H320" stroke="${metal}" stroke-width="2"/></g>`;

  // ── rank plate ──
  const plateY = BOTTOM[shape] + (side ? 6 : -1), pw = 22 + rank * 17;
  const plate = `<rect x="${C - pw / 2}" y="${plateY - 13}" width="${pw}" height="26" rx="13" fill="${metal}" stroke="${deep}" stroke-width="1.6"/><rect x="${C - pw / 2 + 4}" y="${plateY - 9}" width="${pw - 8}" height="18" rx="9" fill="${mix(ink, "#03040f", 0.6)}"/>
    <path fill="${METAL[rank][1]}" d="${Array.from({ length: rank }, (_, i) => star(C + (i - (rank - 1) / 2) * 17, plateY + 0.4, 6.900)).join("")}"/>`;

  // ── trim that grows with the rank ──
  const lr = side ? 146 : 158, wy = C + (side ? 4 : 6);
  const branch = (w: ReturnType<typeof laurel>, fill: string, edge = 0.55) =>
    `<path d="${w.stem}" fill="none" stroke="${mix(METAL[rank][2], "#000000", 0.25)}" stroke-width="2.500"/><path d="${w.leaves}" fill="${fill}" stroke="${deep}" stroke-width=".9" stroke-opacity="${edge}"/>${w.dots ? `<path d="${w.dots}" fill="${METAL[rank][1]}" stroke="${deep}" stroke-width=".9" stroke-opacity=".6"/>` : ""}`;
  // silver gets a laurel, gold a fuller one with berries, platinum and aurora a second branch behind it
  const trim = `${rank === 6 ? `<circle cx="${C}" cy="${C}" r="196" fill="url(#${id}h)"/>` : ""}
    ${rank >= 5 ? branch(laurel(C, wy, lr + 14, 14, 27), mix(METAL[rank][2], "#000000", 0.16)) : ""}
    ${rank >= 4 ? branch(laurel(C, wy, lr, 13, 30, true), metal) : rank === 3 ? branch(laurel(C, wy, lr), metal) : ""}`;

  const [mx, my, mr] = g.crest;
  const ms = (mr * 1.3) / 24;
  const medal = o.emblem
    ? `<circle cx="${mx}" cy="${my}" r="${mr + 1.5}" fill="${bright}"/><g transform="translate(${r2(mx - 12 * ms)} ${r2(my - 12 * ms)}) scale(${r2(ms)})"><path d="${o.glyph.d}" ${o.glyph.fill ? `fill="${ink}"` : `fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"`}/></g>`
    : `<g fill="${metal}" stroke="${metal}">${crest(o.crest, mx, my, mr - 2, o.crestPath)}</g>`;
  const lean = g.lean ? ` transform="translate(${r2(-C * Math.tan((g.lean * Math.PI) / 180))} 0) skewX(${g.lean})"` : "";
  const notch = rank >= 2 && !g.ring ? `<path d="${g.path(5)}" fill="none" stroke="${deep}" stroke-width="2.600" stroke-dasharray=".1 6.500" stroke-linecap="round" opacity=".5"/>` : "";

  const defs = `<defs>
    <linearGradient id="${id}m" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="300" y2="330">${METAL[rank].map((c, i, a) => `<stop offset="${r2(i / (a.length - 1))}" stop-color="${c}"/>`).join("")}</linearGradient>
    <radialGradient id="${id}e" gradientUnits="userSpaceOnUse" cx="130" cy="70" r="250">${enamel.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join("")}</radialGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".02"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    ${rank === 6 ? `<radialGradient id="${id}h"><stop offset=".55" stop-color="#b79bff" stop-opacity=".75"/><stop offset=".8" stop-color="#7fe0ff" stop-opacity=".35"/><stop offset="1" stop-color="#ff9ccf" stop-opacity="0"/></radialGradient>` : ""}
    <filter id="${id}d" x="-20" y="-20" width="380" height="390" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="5"/></filter>
    <clipPath id="${id}i"><path d="${g.path(rim)}"/></clipPath><clipPath id="${id}o"><path d="${g.path(-3)}"/></clipPath>
  </defs>`;
  const enamelled = `<path d="${g.path(mounted ? rim - 3 : rim)}" fill="url(#${id}e)"/>
      <g clip-path="url(#${id}i)"><path d="${field(o.field, mx, my)}" fill="none" stroke="${METAL[rank][1]}" stroke-width="1" opacity="${rank === 1 ? 0.13 : 0.2}"/>${rank >= 3 ? `<path d="${rosette(o.over + o.name, mx, my, 128, 7)}" fill="none" stroke="${METAL[rank][1]}" stroke-width=".7" opacity=".3"/>` : ""}
        <path d="M-10 -10H330V${my + 18}Q160 ${my + 74} -10 ${my + 18}Z" fill="url(#${id}g)" opacity=".55"/></g>`;
  const middle = `<circle cx="${mx}" cy="${my}" r="${mr + 5}" fill="${mix(ink, "#03040f", 0.55)}" stroke="${metal}" stroke-width="2.200"/>
      ${medal}`;
  const words = `<path fill="#03040f" opacity=".45" transform="translate(0 2.200)" d="${lineText(f.heavy, nm.text, nm.size, g.x, g.name, 0.4)}"/><path fill="${bright}" d="${lineText(f.heavy, nm.text, nm.size, g.x, g.name, 0.4)}"/>
      <path fill="${bright}" d="${linePath}"/>`;
  if (mounted) {
    // the rim stands above the enamel, and the ribbon and stars above the rim: each throws a shadow down and to the right
    const raised = (body: string) => `<g transform="translate(3.500 4.500)" opacity=".5" filter="url(#${id}b)">${body}</g>${body}`;
    return `${defs}<defs><filter id="${id}b" x="-40" y="0" width="400" height="330" filterUnits="userSpaceOnUse"><feColorMatrix values="0 0 0 0 .01  0 0 0 0 .01  0 0 0 0 .04  0 0 0 1 0"/><feGaussianBlur stdDeviation="2.200"/></filter><filter id="${id}w" x="-20" y="-20" width="360" height="360" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <g${lean}>${enamelled}<g clip-path="url(#${id}i)"><path d="${g.path(rim - 5)}" transform="translate(3 4)" fill="none" stroke="#02030c" stroke-width="11" opacity=".55" filter="url(#${id}w)"/></g>
      ${middle}${g.ring ? `<path fill="#fff" opacity=".45" transform="translate(.8 1.100)" d="${ownerPath}"/>` : ""}<path fill="${g.ring ? deep : METAL[rank][1]}" d="${ownerPath}"/>
      ${words}${winged ? raised(ribbon) : ribbon}${ribbonWords}</g>${raised(plate)}`;
  }

  return `${defs}
  <g transform="translate(40 ${side || shape === "oval" ? 38 : 34})">
    ${trim}
    <g${lean}><path d="${g.path(-2)}" transform="translate(0 8)" fill="#05061a" opacity=".34" filter="url(#${id}d)"/>
      <path d="${g.path(-5)}" fill="${deep}"/><path d="${g.path(-3)}" fill="${metal}"/>${notch}
      <path d="${g.path(rim - 3)}" fill="${deep}"/>${enamelled}
      <path d="${g.path(rim + 4)}" fill="none" stroke="${metal}" stroke-width="1.5" opacity=".85"/>
      ${middle}
      <path fill="${g.ring ? deep : METAL[rank][1]}" d="${ownerPath}"/>
      ${words}
      ${ribbon}${ribbonWords}
      ${o.shine === false ? "" : `<g clip-path="url(#${id}o)"><rect class="gl" x="-190" y="-20" width="110" height="360" fill="url(#${id}s)" transform="skewX(-18)"/></g>`}
    </g>
    ${plate}
  </g>`;
}

export const GLINT = `<style>.gl{animation:gl 7s cubic-bezier(.45,.05,.35,1) 1s infinite}@keyframes gl{0%{translate:0 0}20%,100%{translate:660px 0}}@media (prefers-reduced-motion:reduce){.gl{animation:none}}</style>`;

export function sealSvg(o: SealInput, title: string, width = 180): string {
  const t = esc(title), shine = o.shine !== false && o.rank >= 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${Math.round((width * SEAL.h) / SEAL.w)}" viewBox="0 0 ${SEAL.w} ${SEAL.h}" role="img" aria-label="${t}"><title>${t}</title>${shine ? GLINT : ""}${sealBody({ ...o, shine })}</svg>`;
}

export const rankName = (r: Rank) => RANKS[r].name;
