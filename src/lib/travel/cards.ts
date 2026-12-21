import "server-only";
import { appUrl } from "../config";
import { FORMATS, type Format } from "../formats";
import { compact } from "../passport";
import { hash, r2, rng } from "../rand";
import { crest } from "../stamp/crest";
import { fonts, lineText, measure } from "../stamp/glyphs";
import { esc, fit } from "../stamp/render";
import { left } from "../visa/render";
import { PALETTE, STYLE_LABEL, type CardColour, type CardStyle, type Ink } from "./looks";
import { MONTHS, num, type Trip } from "./trip";

// Year cards: the one picture people post. Four layouts in five colours, all
// drawn from the same trip. Text stays clear of the top and bottom strips that
// Instagram covers with its own buttons.

export { isLook, STYLE_LABEL } from "./looks";

const W = 1080, H = 1920, X = 84, R = W - 84;
const f = fonts;
const host = () => appUrl().replace(/^https?:\/\//, "");
const right = (font: typeof f.heavy, text: string, size: number, x: number, y: number, tr = 0) => left(font, text, size, x - measure(font, text, size, tr), y, tr);

function facts(t: Trip) {
  const fresh = t.stops.filter((s) => s.isNew).length;
  return {
    merges: num(t.merges),
    projects: String(t.stops.length),
    fresh,
    lines: compact(t.added + t.removed),
    month: MONTHS[t.busiest],
    top: t.top.name,
    topCount: t.top.count,
    type: t.type.name.replace(/^The /, ""),
    did: t.bags[0]?.did ?? `${num(t.merges)} merges`,
    growth: t.before ? Math.round(((t.merges - t.before) / t.before) * 100) : null,
  };
}

/** Twelve bars for the year, tallest month in the accent. */
function months(t: Trip, x: number, y: number, w: number, h: number, ink: string, hi: string, labels: string) {
  const max = Math.max(1, ...t.months), gap = 10, bw = (w - gap * 11) / 12;
  return t.months.map((n, i) => {
    const bh = Math.max(6, (n / max) * h), bx = x + i * (bw + gap);
    return `<rect x="${r2(bx)}" y="${r2(y + h - bh)}" width="${r2(bw)}" height="${r2(bh)}" rx="6" fill="${i === t.busiest ? hi : ink}"/><path fill="${labels}" d="${lineText(f.sansBold, MONTHS[i][0], 22, bx + bw / 2, y + h + 34)}"/>`;
  }).join("");
}

function head(t: Trip, c: Ink, kicker: string) {
  const who = fit(f.sansBold, `@${t.login}`, 560, 32, 20);
  return `<path fill="${c.ink}" d="${left(f.sansBold, who.text, who.size, X, 300)}"/><path fill="${c.soft}" d="${right(f.sansBold, kicker, 30, R, 300)}"/>`;
}

function foot(t: Trip, c: Ink) {
  return `<path d="M${X} 1640H${R}" stroke="${c.soft}" stroke-width="2" opacity=".5"/>
    <path fill="${c.ink}" d="${left(f.sansHeavy, "Upstream", 32, X, 1700, -0.5)}"/><path fill="${c.soft}" d="${right(f.sansBold, t.sample ? "Sample trip" : host(), 26, R, 1700)}"/>`;
}

// ── Departures: one huge number, then the board ──
function departures(t: Trip, c: Ink) {
  const k = facts(t);
  const big = fit(f.heavy, k.merges, R - X, 440, 140, -2);
  const tile = (x: number, y: number, w: number, label: string, value: string) => {
    const v = fit(f.sansHeavy, value, w - 56, 58, 26, -0.6);
    return `<rect x="${x}" y="${y}" width="${w}" height="190" rx="28" fill="${c.card}"/><path fill="${c.cardSoft}" d="${left(f.sansBold, label, 24, x + 28, y + 56, 2)}"/><path fill="${c.cardInk}" d="${left(f.sansHeavy, v.text, v.size, x + 28, y + 140, -0.6)}"/>`;
  };
  const half = (R - X - 24) / 2;
  return `${head(t, c, `TRAVEL BACK ${t.year}`)}
    <path fill="${c.ink}" d="${left(f.sansHeavy, "This year I landed", 62, X, 430, -1)}"/>
    <path fill="${c.accent}" d="${left(f.heavy, big.text, big.size, X - 6, 430 + big.size * 0.86, -2)}"/>
    <path fill="${c.ink}" d="${left(f.sansHeavy, `pull requests in ${k.projects} project${k.projects === "1" ? "" : "s"}.`, 56, X, 470 + big.size * 0.86 + 40, -1)}"/>
    ${tile(X, 1010, half, "BUSIEST MONTH", k.month)}${tile(X + half + 24, 1010, half, "LINES CHANGED", k.lines)}
    ${tile(X, 1224, half, "MOST VISITED", k.top)}${tile(X + half + 24, 1224, half, "TRAVELS AS", k.type)}
    ${months(t, X, 1450, R - X, 120, c.soft, c.accent, c.soft)}${foot(t, c)}`;
}

// ── Customs form: every field boxed and numbered ──
function customs(t: Trip, c: Ink) {
  const k = facts(t);
  const box = (n: number, x: number, y: number, w: number, h: number, label: string, value: string, max = 72) => {
    const v = fit(f.sansHeavy, value, w - 48, max, 26, -0.8);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c.ink}" stroke-width="3"/><path fill="${c.soft}" d="${left(f.sansBold, `${n}  ${label}`, 22, x + 22, y + 44, 1.5)}"/><path fill="${c.ink}" d="${left(f.sansHeavy, v.text, v.size, x + 22, y + h - 30, -0.8)}"/>`;
  };
  const third = (R - X) / 3, half = (R - X) / 2;
  const name = fit(f.heavy, t.name.toUpperCase(), R - X, 92, 40, 1);
  const r = rng(hash(`${t.login}customs`));
  const cx = R - 150, cy = 1500;
  return `${head(t, c, `FORM UP-${t.year}`)}
    <path fill="${c.soft}" d="${left(f.sansBold, "CUSTOMS DECLARATION", 30, X, 400, 3)}"/>
    <path fill="${c.ink}" d="${left(f.heavy, name.text, name.size, X, 400 + 20 + name.size * 0.8, 1)}"/>
    ${box(1, X, 560, R - X, 230, "PULL REQUESTS MERGED", k.merges, 150)}
    ${box(2, X, 790, third, 190, "PROJECTS", k.projects)}${box(3, X + third, 790, third, 190, "FIRST VISITS", String(k.fresh))}${box(4, X + third * 2, 790, third, 190, "LINES", k.lines)}
    ${box(5, X, 980, half, 190, "BUSIEST MONTH", k.month)}${box(6, X + half, 980, half, 190, "MOST VISITED", k.top)}
    ${box(7, X, 1170, R - X, 190, "DECLARED", k.did)}
    <path fill="${c.soft}" d="${left(f.sansBold, "8  ACTIVITY BY MONTH", 22, X, 1412, 1.5)}"/>${months(t, X, 1430, 640, 110, c.soft, c.accent, c.soft)}
    <g transform="rotate(${r2(-14 + r() * 10)} ${cx} ${cy})" opacity=".9"><circle cx="${cx}" cy="${cy}" r="112" fill="none" stroke="${c.accent}" stroke-width="7"/><circle cx="${cx}" cy="${cy}" r="96" fill="none" stroke="${c.accent}" stroke-width="2.5"/>
      <path fill="${c.accent}" d="${lineText(f.heavy, "CLEARED", 46, cx, cy + 16, 2)}${lineText(f.sansBold, String(t.year), 24, cx, cy + 58, 3)}${lineText(f.sansBold, "UPSTREAM", 22, cx, cy - 44, 3)}"/></g>
    ${foot(t, c)}`;
}

// ── Itinerary: the year as a list of stops ──
function itinerary(t: Trip, c: Ink) {
  const k = facts(t);
  const stops = [...t.stops].sort((a, b) => b.count - a.count || b.stars - a.stars).slice(0, 5);
  const yr = lineText(f.heavy, String(t.year), 330, W / 2, 660, -4);
  const rows = stops.map((s, i) => {
    const y = 790 + i * 136;
    const name = fit(f.sansHeavy, s.name, 600, 54, 26, -0.6);
    const owner = fit(f.sansBold, s.owner, 600, 26, 16);
    const n = `${num(s.count)}×`;
    return `<path d="M${X} ${y + 108}H${R}" stroke="${c.soft}" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round"/>
      <path fill="${c.accent}" d="${left(f.heavy, String(i + 1).padStart(2, "0"), 44, X, y + 66)}"/>
      <path fill="${c.ink}" d="${left(f.sansHeavy, name.text, name.size, X + 104, y + 54, -0.6)}"/><path fill="${c.soft}" d="${left(f.sansBold, owner.text, owner.size, X + 104, y + 90)}"/>
      <path fill="${c.ink}" d="${right(f.heavy, n, 58, R, y + 70)}"/>`;
  }).join("");
  const sum = `${k.merges} merges · ${k.projects} projects · ${k.lines} lines`;
  return `${head(t, c, "ITINERARY")}
    <path fill="${c.accent}" d="${yr}"/>
    <path fill="${c.ink}" d="${lineText(f.sansHeavy, "Where my code went", 52, W / 2, 742, -0.8)}"/>
    ${rows}
    <path fill="${c.ink}" d="${lineText(f.sansBold, fit(f.sansBold, sum, R - X, 34, 20).text, fit(f.sansBold, sum, R - X, 34, 20).size, W / 2, 790 + stops.length * 136 + 70)}"/>
    ${foot(t, c)}`;
}

// ── Luggage tag: who you travel as, tied to the year ──
function tag(t: Trip, c: Ink) {
  const k = facts(t), key = t.login.toLowerCase();
  const tx = 150, ty = 430, tw = W - 300, th = 1110;
  const words = k.type.toUpperCase().split(" ");
  const lines = words.length > 1 ? [words.slice(0, -1).join(" "), words.at(-1)!] : words;
  const big = lines.map((l) => fit(f.heavy, l, tw - 120, 150, 50, 1));
  const r = rng(hash(`${key}tag`));
  let bars = "";
  for (let x = tx + 70; x < tx + tw - 70;) { const w = 3 + Math.floor(r() * 4) * 3; bars += `M${r2(x)} ${ty + th - 190}h${w}v96h${-w}Z`; x += w + 4 + Math.floor(r() * 3) * 4; }
  const row = (y: number, label: string, value: string) => `<path fill="${c.cardSoft}" d="${left(f.sansBold, label, 24, tx + 70, y, 2)}"/><path fill="${c.cardInk}" d="${right(f.sansHeavy, fit(f.sansHeavy, value, 440, 46, 22).text, fit(f.sansHeavy, value, 440, 46, 22).size, tx + tw - 70, y + 4, -0.5)}"/>`;
  return `${head(t, c, `TRAVEL BACK ${t.year}`)}
    <path d="M${W / 2} ${ty + 70}C${W / 2 - 40} ${ty - 120} ${W / 2 + 160} ${ty - 200} ${W / 2 + 60} ${ty - 330}" fill="none" stroke="${c.soft}" stroke-width="6" stroke-linecap="round"/>
    <path d="M${tx + 90} ${ty}H${tx + tw - 90}L${tx + tw} ${ty + 110}V${ty + th - 40}Q${tx + tw} ${ty + th} ${tx + tw - 40} ${ty + th}H${tx + 40}Q${tx} ${ty + th} ${tx} ${ty + th - 40}V${ty + 110}Z" fill="${c.card}"/>
    <circle cx="${W / 2}" cy="${ty + 70}" r="30" fill="${c.bg}" stroke="${c.accent}" stroke-width="8"/>
    <g fill="${c.accent}" stroke="${c.accent}" opacity=".9">${crest(key, W / 2, ty + 220, 66)}</g>
    <path fill="${c.cardSoft}" d="${lineText(f.sansBold, "TRAVELS AS", 28, W / 2, ty + 360, 4)}"/>
    <path fill="${c.accent}" d="${big.map((b, i) => lineText(f.heavy, b.text, b.size, W / 2, ty + 380 + big.slice(0, i + 1).reduce((s, x) => s + x.size * 0.9, 0), 1)).join("")}"/>
    ${row(ty + 700, "MERGES", k.merges)}${row(ty + 770, "PROJECTS", k.projects)}${row(ty + 840, "BUSIEST", k.month)}
    <path fill="${c.cardInk}" d="${bars}"/>
    <path fill="${c.cardSoft}" d="${lineText(f.condensed, `@${t.login.toUpperCase()}  ${t.number}`, 26, W / 2, ty + th - 50, 3)}"/>
    ${foot(t, c)}`;
}

const DRAW: Record<CardStyle, (t: Trip, c: Ink) => string> = { departures, customs, itinerary, tag };

/** The card itself, 1080x1920. */
export function cardBody(t: Trip, style: CardStyle, colour: CardColour): string {
  const c = PALETTE[colour];
  return `<rect width="${W}" height="${H}" fill="${c.bg}"/>${DRAW[style](t, c)}`;
}

/** The card as an image for one network: the story is the card, the rest frame it. */
export function cardSvg(t: Trip, style: CardStyle, colour: CardColour, format: Format | "card"): string {
  const title = `<title>${esc(`@${t.login}'s Travel Back ${t.year}: ${STYLE_LABEL[style]} card`)}</title>`;
  const card = cardBody(t, style, colour);
  if (format === "card" || format === "story") return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${title}${card}</svg>`;
  const { w, h } = FORMATS[format], c = PALETTE[colour];
  const ch = h - 80, cw = (ch * W) / H, x = (w - cw) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${title}<rect width="${w}" height="${h}" fill="${c.bg}"/><rect width="${w}" height="${h}" fill="${c.ink}" opacity=".06"/>
    <rect x="${r2(x + 10)}" y="54" width="${r2(cw)}" height="${ch}" rx="${r2((54 * cw) / W)}" fill="#000" opacity=".22"/>
    <svg x="${r2(x)}" y="40" width="${r2(cw)}" height="${ch}" viewBox="0 0 ${W} ${H}"><clipPath id="cc"><rect width="${W}" height="${H}" rx="54"/></clipPath><g clip-path="url(#cc)">${card}</g></svg></svg>`;
}
