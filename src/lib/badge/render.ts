import "server-only";
import type { Font } from "opentype.js";
import { fonts, lineText, measure } from "../stamp/glyphs";
import { hash, rng, stampTraits } from "../stamp/traits";
import { TIERS, type Tier } from "../passport";

// Badges are the boarding passes you carry outside the passport: made for
// README headers and LinkedIn posts, legible at small sizes, never mistaken
// for a stamp. All text is outlined, so they render the same everywhere.

const r2 = (v: number) => Math.round(v * 100) / 100;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function left(font: Font, text: string, size: number, x: number, y: number, tracking = 0) {
  return lineText(font, text, size, x + measure(font, text, size, tracking) / 2, y, tracking);
}
function right(font: Font, text: string, size: number, x: number, y: number, tracking = 0) {
  return lineText(font, text, size, x - measure(font, text, size, tracking) / 2, y, tracking);
}
function fit(font: Font, text: string, size: number, maxW: number, min = 9, tracking = 0) {
  let s = size;
  while (s > min && measure(font, text, s, tracking) > maxW) s -= 0.5;
  let t = text;
  while (measure(font, t, s, tracking) > maxW && t.length > 3) t = `${t.slice(0, -2)}…`;
  return { s, t };
}

/** Airport-style three letter code: first letter plus the next strong consonants. */
export function portCode(name: string) {
  const clean = name.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (clean.length <= 3) return clean.padEnd(3, "X");
  const rest = clean.slice(1).replace(/[AEIOU]/g, "");
  const code = (clean[0] + rest).slice(0, 3);
  return code.length === 3 ? code : clean.slice(0, 3);
}

function fmtDate(iso: string) {
  const d = new Date(iso);
  return `${String(d.getUTCDate()).padStart(2, "0")} ${d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }).toUpperCase()} ${d.getUTCFullYear()}`;
}

function mergeMark(cx: number, cy: number, s: number, color: string, w = 2.4) {
  const p = (x: number, y: number) => `${r2(cx + x * s)} ${r2(cy + y * s)}`;
  return `<g fill="none" stroke="${color}" stroke-width="${r2(w * s)}" stroke-linecap="round">
    <circle cx="${r2(cx - 7 * s)}" cy="${r2(cy - 11 * s)}" r="${r2(3.6 * s)}"/>
    <circle cx="${r2(cx - 7 * s)}" cy="${r2(cy + 11 * s)}" r="${r2(3.6 * s)}"/>
    <circle cx="${r2(cx + 8 * s)}" cy="${r2(cy + 1 * s)}" r="${r2(3.6 * s)}"/>
    <path d="M${p(-7, -7.4)}L${p(-7, 7.4)}M${p(-7, -7.4)}C${p(-7, 0)} ${p(0, 1)} ${p(4.4, 1)}"/>
  </g>`;
}

function barcode(seed: number, x: number, y: number, w: number, h: number, color: string) {
  const r = rng(seed);
  let cx = x;
  let d = "";
  while (cx < x + w - 3) {
    const bw = 0.8 + Math.floor(r() * 3) * 0.9;
    d += `M${r2(cx)} ${y}h${r2(bw)}v${h}h${r2(-bw)}Z`;
    cx += bw + 1 + Math.floor(r() * 3) * 0.9;
  }
  return `<path d="${d}" fill="${color}"/>`;
}

/** Ticket outline with semicircle notches at the perforation. */
function ticketPath(w: number, h: number, cut: number, rad: number, notch: number) {
  return `M${rad} 0H${cut - notch}A${notch} ${notch} 0 0 0 ${cut + notch} 0H${w - rad}Q${w} 0 ${w} ${rad}V${h - rad}Q${w} ${h} ${w - rad} ${h}H${cut + notch}A${notch} ${notch} 0 0 0 ${cut - notch} ${h}H${rad}Q0 ${h} 0 ${h - rad}V${rad}Q0 0 ${rad} 0Z`;
}

export type PassOptions = {
  login: string;
  repo: string;
  pr: number;
  mergedAt: string;
  tier: Tier;
  merges: number;
  verifyPath: string;
};

/** A boarding pass from you to the project: one per stamp. */
export function boardingPass(o: PassOptions): string {
  const W = 640, H = 250, CUT = 468, PAD = 6;
  const f = fonts;
  const t = stampTraits(o.repo);
  const ink = t.ink.hex;
  const [owner, name] = o.repo.split("/");
  const from = portCode(o.login);
  const to = portCode(name);
  const id = `bp${hash(o.repo + o.pr).toString(36)}`;
  const muted = "#6b6e80";
  const text = "#16182c";
  const tierLabel = TIERS[o.tier].label.toUpperCase();
  const repoFit = fit(f.sans, o.repo, 13, 150);
  const loginFit = fit(f.sans, `@${o.login}`, 13, 150);

  const fields = [
    ["FLIGHT", `PR ${o.pr}`],
    ["DATE", fmtDate(o.mergedAt)],
    ["CLASS", tierLabel],
    ["MERGES", String(o.merges)],
  ];
  const fx = [28, 118, 238, 372];

  let body = "";
  // band
  body += `<rect x="0" y="0" width="${W}" height="52" fill="${ink}"/>`;
  body += `<rect x="0" y="0" width="${W}" height="52" fill="url(#${id}hatch)" opacity=".18"/>`;
  body += mergeMark(38, 26, 0.72, "#fff", 2.6);
  body += `<path d="${left(f.sansBold, "BOARDING PASS", 12.5, 58, 31, 2.6)}" fill="#fff"/>`;
  body += `<path d="${right(f.sansHeavy, "UPSTREAM", 14, CUT - 24, 31, 1.2)}" fill="#fff" opacity=".9"/>`;
  body += `<path d="${lineText(f.sansBold, tierLabel, 11.5, CUT + (W - CUT) / 2, 31, 2.4)}" fill="#fff"/>`;

  // from / to
  body += `<path d="${left(f.sans, "FROM", 10.5, 28, 82, 2.2)}" fill="${muted}"/>`;
  body += `<path d="${left(f.sansHeavy, from, 56, 25, 136, -0.5)}" fill="${text}"/>`;
  body += `<path d="${left(f.sans, loginFit.t, loginFit.s, 28, 158)}" fill="${muted}"/>`;
  body += `<path d="${left(f.sans, "TO", 10.5, 296, 82, 2.2)}" fill="${muted}"/>`;
  body += `<path d="${left(f.sansHeavy, to, 56, 293, 136, -0.5)}" fill="${ink}"/>`;
  body += `<path d="${left(f.sans, repoFit.t, repoFit.s, 296, 158)}" fill="${muted}"/>`;
  // route arc
  body += `<path d="M150 112Q215 74 282 112" fill="none" stroke="${muted}" stroke-width="1.4" stroke-dasharray="2 4" stroke-linecap="round"/>`;
  body += `<circle cx="216" cy="93" r="15" fill="#f7f6f0" stroke="${ink}" stroke-width="1.6"/>`;
  body += mergeMark(217, 93, 0.6, ink, 2.6);

  // fields
  body += `<path d="M28 176H${CUT - 26}" stroke="#d9d8cd" stroke-width="1"/>`;
  fields.forEach(([k, v], i) => {
    body += `<path d="${left(f.sans, k, 9.5, fx[i], 198, 2)}" fill="${muted}"/>`;
    body += `<path d="${left(f.sansBold, v, 15, fx[i], 220, 0.3)}" fill="${text}"/>`;
  });

  // stub
  const sx = CUT + 22;
  body += `<rect x="${CUT}" y="52" width="${W - CUT}" height="${H - 52}" fill="#eeede4"/>`;
  body += `<path d="${left(f.sansHeavy, from, 26, sx, 98)}" fill="${text}"/>`;
  body += `<path d="${right(f.sansHeavy, to, 26, W - 22, 98)}" fill="${ink}"/>`;
  body += `<path d="M${sx + 64} 89H${W - 86}" stroke="${muted}" stroke-width="1.2" stroke-dasharray="2 3"/>`;
  body += `<path d="${left(f.sans, `PR ${o.pr}`, 11, sx, 122, 0.5)}" fill="${muted}"/>`;
  body += `<path d="${right(f.sans, fmtDate(o.mergedAt), 11, W - 22, 122, 0.3)}" fill="${muted}"/>`;
  body += barcode(hash(o.verifyPath), sx, 140, W - 22 - sx, 54, text);
  body += `<path d="${lineText(f.mono, "SCAN TO VERIFY", 8.5, CUT + (W - CUT) / 2, 214, 1.2)}" fill="${muted}"/>`;
  body += `<path d="${lineText(f.mono, o.verifyPath.length > 30 ? `${o.verifyPath.slice(0, 29)}…` : o.verifyPath, 7.5, CUT + (W - CUT) / 2, 230, 0.2)}" fill="${muted}"/>`;

  // perforation
  body += `<path d="M${CUT} 14V${H - 14}" stroke="#c9c8bc" stroke-width="1.6" stroke-dasharray="1 5.5" stroke-linecap="round"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W + PAD * 2}" height="${H + PAD * 2 + 4}" viewBox="${-PAD} ${-PAD} ${W + PAD * 2} ${H + PAD * 2 + 4}" role="img" aria-label="${esc(`Boarding pass: @${o.login} to ${o.repo}, ${TIERS[o.tier].label}`)}">
  <title>${esc(`@${o.login} → ${o.repo} (${TIERS[o.tier].label}, ${o.merges} merges)`)}</title>
  <defs>
    <clipPath id="${id}c"><path d="${ticketPath(W, H, CUT, 16, 11)}"/></clipPath>
    <pattern id="${id}hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="#fff" stroke-width="1.4"/></pattern>
    <filter id="${id}s" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#14204a" flood-opacity=".22"/></filter>
  </defs>
  <path d="${ticketPath(W, H, CUT, 16, 11)}" fill="#f7f6f0" filter="url(#${id}s)"/>
  <g clip-path="url(#${id}c)">${body}</g>
  <path d="${ticketPath(W, H, CUT, 16, 11)}" fill="none" stroke="#14204a" stroke-opacity=".12"/>
</svg>`;
}

export type TicketOptions = {
  login: string;
  stamps: { repo: string; tier: Tier }[];
  merges: number;
  theme?: "day" | "night";
};

/** Compact passport ticket for the top of a README. */
export function passportTicket(o: TicketOptions): string {
  const W = 440, H = 118, CUT = 112, PAD = 5;
  const f = fonts;
  const night = o.theme === "night";
  const paper = night ? "#121a3d" : "#f7f6f0";
  const text = night ? "#f3f1e8" : "#16182c";
  const muted = night ? "#a9aec8" : "#6b6e80";
  const id = `tk${hash(o.login + (o.theme ?? "")).toString(36)}`;
  const n = o.stamps.length;
  const citizen = o.stamps.filter((s) => s.tier === "citizen").length;
  const loginFit = fit(f.sansHeavy, `@${o.login}`, 25, W - CUT - 40, 14, -0.3);
  const line = n
    ? `${n} project${n === 1 ? "" : "s"} stamped${citizen ? `, citizen of ${citizen}` : ""}`
    : "Passport issued, first stamp pending";

  let body = "";
  body += `<rect x="0" y="0" width="${CUT}" height="${H}" fill="${night ? "#e9cf86" : "#14204a"}"/>`;
  const gold = night ? "#14204a" : "#e3c677";
  body += `<g fill="none" stroke="${gold}"><circle cx="${CUT / 2}" cy="48" r="27" stroke-width="2"/><circle cx="${CUT / 2}" cy="48" r="22" stroke-width=".8" stroke-dasharray=".1 2.6" stroke-linecap="round"/></g>`;
  body += mergeMark(CUT / 2 + 1, 48, 0.95, gold, 2.6);
  body += `<path d="${lineText(f.sansBold, "PASSPORT", 9.5, CUT / 2, 96, 2.6)}" fill="${gold}"/>`;

  const x = CUT + 24;
  body += `<path d="${left(f.sansHeavy, loginFit.t, loginFit.s, x, 44, -0.3)}" fill="${text}"/>`;
  body += `<path d="${right(f.mono, "UPSTREAM", 8.5, W - 16, 20, 1.6)}" fill="${muted}"/>`;
  body += `<path d="${left(f.sans, line, 13, x, 66)}" fill="${muted}"/>`;
  // one ink dot per stamp, like flags on a luggage tag
  const dots = o.stamps.slice(0, 16);
  dots.forEach((s, i) => {
    const cx = x + 7 + i * 17;
    const c = stampTraits(s.repo).ink.hex;
    body += `<circle cx="${cx}" cy="90" r="6.2" fill="${c}"/>`;
    if (s.tier === "citizen" || s.tier === "resident") body += `<circle cx="${cx}" cy="90" r="8.4" fill="none" stroke="#c9a24a" stroke-width="1.6"/>`;
  });
  if (n > 16) body += `<path d="${left(f.sansBold, `+${n - 16}`, 12, x + 7 + 16 * 17 - 4, 94)}" fill="${muted}"/>`;
  if (!n) body += `<path d="M${x} 90H${x + 120}" stroke="${muted}" stroke-dasharray="2 4" stroke-width="1.4"/>`;
  body += `<path d="M${CUT} 10V${H - 10}" stroke="${night ? "#2a356a" : "#c9c8bc"}" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W + PAD * 2}" height="${H + PAD * 2 + 3}" viewBox="${-PAD} ${-PAD} ${W + PAD * 2} ${H + PAD * 2 + 3}" role="img" aria-label="${esc(`@${o.login}'s open source passport: ${line}`)}">
  <title>${esc(`@${o.login}: ${line}. ${o.merges} merged pull requests.`)}</title>
  <defs>
    <clipPath id="${id}c"><path d="${ticketPath(W, H, CUT, 14, 9)}"/></clipPath>
    <filter id="${id}s" x="-5%" y="-5%" width="110%" height="125%"><feDropShadow dx="0" dy="1.6" stdDeviation="2" flood-color="#14204a" flood-opacity=".2"/></filter>
  </defs>
  <path d="${ticketPath(W, H, CUT, 14, 9)}" fill="${paper}" filter="url(#${id}s)"/>
  <g clip-path="url(#${id}c)">${body}</g>
</svg>`;
}
