import "server-only";
import { frame, head, path, say, shout, type Frame } from "../canvas";
import { loadVisa, stampInput, visaInput } from "../documents";
import { getBrand } from "../design/store";
import { FORMATS, type Format } from "../formats";
import { COVER_RATIO, openPhoto, passportPhoto, thingPhoto, type Thing } from "../insta";
import { r2 } from "../rand";
import { crest, rosette } from "../stamp/crest";
import { fonts, lineText, measure } from "../stamp/glyphs";
import { esc, fit, stampBody } from "../stamp/render";
import { left, visaBody } from "../visa/render";
import { PALETTE, STYLE_LABEL, type CardColour, type CardStyle, type Ink } from "./looks";
import { many, MONTHS, num, type Stop, type Trip } from "./trip";

// Year cards: the pictures people post. Five layouts, one idea each, every one
// set for tall and for wide canvases.

const f = fonts;

type Draw = (t: Trip, c: Ink, F: Frame) => Promise<string>;

const into = (t: Trip) => many(t.stops.length, "project");
const prs = (n: number) => (n === 1 ? "pull request" : "pull requests");
const col = (F: Frame) => (F.wide ? F.w * 0.5 - F.pad : F.w - F.pad * 2);

/** The fine line-work of a banknote, in the background's own colour, so no picture has an empty corner. */
const engraving = (seed: string, c: Ink, F: Frame) => {
  const at = F.wide ? [[F.w * 0.74, F.h * 0.5, 470]] : [[F.w * 0.97, F.h * 0.12, 560], [F.w * 0.08, F.h * 0.8, 760]];
  return `<g fill="none" stroke="${c.ink}" stroke-opacity="${c.ink === "#ffffff" ? 0.17 : 0.13}" stroke-width="${F.wide ? 1.4 : 2.2}">${at.map(([x, y, r], i) => `<path d="${rosette(`${seed}${i}`, x, y, r, 13)}"/>`).join("")}</g>`;
};

// ── Passport: the number, and whose it is ──
const passport: Draw = async (t, c, F) => {
  const h = head(t.login, t.sample, c, F);
  if (F.wide) {
    const n = shout(num(t.merges), c.accent, F.pad, 190, col(F), 210);
    const l = say([`${prs(t.merges)} merged`, `into ${into(t)}`, `in ${t.year}`], c.ink, F.pad, n.y + 30, col(F), 46);
    return h.svg + n.svg + l.svg + (await passportPhoto(t.login, F.w - 452, 108, 340, 7));
  }
  const n = shout(num(t.merges), c.accent, F.pad, h.y + (F.story ? 50 : 34), col(F), F.story ? 590 : 360);
  const l = say([`${prs(t.merges)} merged into`, `${into(t)} in ${t.year}`], c.ink, F.pad, n.y + 40, col(F), F.story ? 76 : 66);
  // as large as fits, with the name still in view
  const y = l.y + (F.story ? 78 : 62), room = (F.story ? F.h - 60 : F.h + 40) - y, cw = Math.min(F.story ? 700 : 640, room / COVER_RATIO);
  return h.svg + n.svg + l.svg + (await passportPhoto(t.login, (F.w - cw) / 2 + 30, y, cw, -8));
};

// ── Projects: the number over everyone who said yes ──
const byMerges = (t: Trip) => [...t.stops].sort((a, b) => b.count - a.count || b.stars - a.stars);

async function logos(t: Trip, x: number, y: number, w: number, h: number, most: number, gap: number) {
  const seen = new Set<string>();
  const all = byMerges(t).filter((s) => !seen.has(s.owner) && seen.add(s.owner));
  // the grid that covers most of the space; a short last row is fine, an empty one isn't
  let best = { cols: 1, rows: 1, size: 0, score: 0 };
  for (let cols = 1; cols <= 6; cols++) for (let rows = 1; rows <= 6; rows++) {
    const n = Math.min(cols * rows, most, all.length), size = Math.min((w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows);
    if (cols * (rows - 1) >= n) continue;
    const score = n * size * size * (n === cols * rows ? 1.1 : 1) * (1 + n * 0.03);
    if (score > best.score) best = { cols, rows, size, score };
  }
  const { cols, rows, size } = best, shown = all.slice(0, Math.min(most, cols * rows));
  const tile = async (s: Stop, i: number) => {
    const { logo } = t.sample ? { logo: null } : await getBrand(s.owner, s.avatar, 320);
    const tx = x + (i % cols) * (size + gap), ty = y + Math.floor(i / cols) * (size + gap), rad = size * 0.2;
    const art = logo
      ? `<image x="${r2(tx)}" y="${r2(ty)}" width="${r2(size)}" height="${r2(size)}" href="${logo}"/>`
      : `<rect x="${r2(tx)}" y="${r2(ty)}" width="${r2(size)}" height="${r2(size)}" fill="${s.inks[0]}"/><g fill="#fff" stroke="#fff">${crest(s.repo, tx + size / 2, ty + size / 2, size * 0.33)}</g>`;
    return `<clipPath id="lg${i}"><rect x="${r2(tx)}" y="${r2(ty)}" width="${r2(size)}" height="${r2(size)}" rx="${r2(rad)}"/></clipPath><g clip-path="url(#lg${i})">${art}</g>`;
  };
  return { svg: (await Promise.all(shown.map(tile))).join(""), h: rows * size + (rows - 1) * gap };
}

const number: Draw = async (t, c, F) => {
  const h = head(t.login, t.sample, c, F), n = t.stops.length;
  if (F.wide) {
    const s = shout(num(n), c.accent, F.pad, 190, col(F), 230);
    const l = say(n === 1 ? ["project merged", `my code in ${t.year}`] : ["projects merged", `my code in ${t.year}`], c.ink, F.pad, s.y + 30, col(F), 50);
    const x = F.w * 0.54;
    return h.svg + s.svg + l.svg + (await logos(t, x, 110, F.w - F.pad - x, F.bottom - 110, 12, 14)).svg;
  }
  const s = shout(num(n), c.accent, F.pad, h.y + (F.story ? 50 : 34), col(F), F.story ? 460 : 340);
  const l = say(n === 1 ? ["project merged my", `code in ${t.year}`] : ["projects merged my", `code in ${t.year}`], c.ink, F.pad, s.y + 36, col(F), 78);
  const y = l.y + 56, g = await logos(t, F.pad, y, col(F), F.bottom - y, F.story ? 16 : 12, 20);
  return h.svg + s.svg + l.svg + g.svg;
};

// ── Stamps: their own page, printed from the real thing ──
const SPOTS = [[24, 26, 318, -7], [366, 78, 304, 8], [40, 356, 336, 5], [382, 416, 296, -9], [196, 676, 300, 4]];
const stamps: Draw = async (t, c, F) => {
  const h = head(t.login, t.sample, c, F);
  const [owner, name] = t.top.repo.split("/");
  const [visa, inks] = await Promise.all([
    loadVisa(t.login, owner, name).then((v) => (v ? visaInput(t.login, v.visa) : null)),
    Promise.all(t.stamps.slice(0, SPOTS.length).map(async (s) => {
      const [o, r] = s.repo.split("/");
      const v = await loadVisa(t.login, o, r), w = v?.visa.work.find((x) => x.kind === s.kind);
      return v && w ? stampInput(t.login, v.visa, w) : null;
    })),
  ]);
  const got = inks.filter((s) => s !== null);
  // one or two stamps sit larger, in the middle of the page
  const spots = got.length === 1 ? [[125, 230, 460, -6]] : got.length === 2 ? [[60, 90, 420, -6], [230, 520, 420, 7]] : SPOTS;
  const page = got.map((s, i) => { const [x, y, z, a] = spots[i]; return `<g transform="rotate(${a} ${x + z / 2} ${y + z / 2})"><svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 320 320">${stampBody({ ...s, uid: `cs${i}` })}</svg></g>`; }).join("");
  const n = t.stops.length, words = n === 1 ? ["1 project", "stamped my", "passport"] : [`${num(n)} projects`, "stamped my", "passport"];
  const vis = visa ? visaBody({ ...visa, uid: "cv" }) : "";
  if (F.wide) {
    const l = say(words, c.ink, F.pad, 178, F.w - 852 - F.pad, 84);
    const y = say([`in ${t.year}`], c.accent, F.pad, l.y + 18, F.w * 0.4, 40);
    return h.svg + (await openPhoto(t.login, F.w - 400, 62, 356, 5, vis, page)) + l.svg + y.svg;
  }
  const big = say([words[0]], c.accent, F.pad, h.y + (F.story ? 50 : 32), col(F), F.story ? 172 : 128);
  const l = say(["stamped my passport", `in ${t.year}`], c.ink, F.pad, big.y + 4, col(F), F.story ? 88 : 72);
  const top = l.y + (F.story ? 92 : 66), w = Math.min(F.story ? 830 : 660, ((F.story ? F.h - 70 : F.h + 30) - top) / 1.41);
  return h.svg + big.svg + l.svg + (await openPhoto(t.login, F.w - w - 50, top, w, -5, vis, page));
};

// ── Line-up: the year as a festival bill ──
const lineup: Draw = async (t, c, F) => {
  const h = head(t.login, t.sample, c, F), W = F.w - F.pad * 2, cx = F.w / 2;
  const all = byMerges(t);
  const y0 = h.y + (F.wide ? 26 : F.story ? 60 : 44), sum = F.wide ? 24 : 38;
  const title = fit(f.wide, `Open source ${t.year}`, W, F.wide ? 58 : 110, 20, -2);
  const from = y0 + title.size * 0.73 + (F.wide ? 38 : 84), to = F.bottom - sum - (F.wide ? 24 : 46);
  // headliner alone, then two, then more to a line as the names get smaller
  const plan = all.length <= 4 ? all.map(() => 1) : [1, 2, 2, 3, 3, 4, 4, 4];
  const gapX = F.wide ? 26 : 38;
  const rows: { names: string[]; size: number }[] = [];
  let i = 0, max = F.wide ? 112 : 210;
  for (const n of plan) {
    if (i >= all.length) break;
    const names = all.slice(i, i + n).map((s) => s.name);
    const width = (s: number) => names.reduce((a, x) => a + measure(f.wide, x, s, -s * 0.03), 0) + gapX * (names.length - 1);
    let size = max;
    while (size > 14 && width(size) > W) size -= 1;
    // too long to share a line: this one goes alone. A short bill keeps its names larger.
    const least = (F.wide ? 0.56 : 1) * (all.length <= 6 ? 74 : 30);
    if (size < least && names.length > 1) {
      names.length = 1;
      size = Math.min(max, all.length <= 6 ? 110 * (F.wide ? 0.5 : 1) : least * 1.6);
      while (size > 12 && width(size) > W) size -= 1;
    }
    const tight = F.wide ? 14 : 34, used = rows.reduce((a, r) => a + r.size * 0.8 + tight, 0) + size * 0.8;
    if (used > to - from && rows.length) break;
    rows.push({ names, size });
    max = size * 0.92;
    i += names.length;
  }
  // spread what's there over the whole bill
  const ink = rows.reduce((a, r) => a + r.size * 0.8, 0), air = Math.min(F.wide ? 30 : 110, (to - from - ink) / Math.max(1, rows.length - 1)), slack = Math.max(0, to - from - ink - air * (rows.length - 1)) / 2;
  let y = from + slack;
  const bill = rows.map((r, k) => {
    y += r.size * 0.8;
    const wide = r.names.map((x) => measure(f.wide, x, r.size, -r.size * 0.03));
    let x = cx - (wide.reduce((a, b) => a + b, 0) + gapX * (r.names.length - 1)) / 2;
    const d = r.names.map((name, j) => { const p = left(f.wide, name, r.size, x, y - r.size * 0.1, -r.size * 0.03); x += wide[j] + gapX; return p; }).join("");
    y += air;
    return path(k % 2 ? c.accent : c.ink, d);
  }).join("");
  const rest = all.length - i;
  const line = `${rest > 0 ? `and ${many(rest, "more project")}. ` : ""}${many(t.merges, "pull request")} merged.`;
  return `${h.svg}${path(c.ink, lineText(f.wide, title.text, title.size, cx, y0 + title.size * 0.73, -2))}${bill}${F.wide ? "" : path(c.soft, lineText(f.sansHeavy, fit(f.sansHeavy, line, W, sum, sum * 0.6).text, sum, cx, F.bottom))}`;
};

// ── Highlight: the thing they did most, as an object ──
/** The longest run of months with a merge in each. */
export function streak(months: number[]) {
  let best = 0, run = 0;
  for (const m of months) best = Math.max(best, (run = m ? run + 1 : 0));
  return best;
}

function highlightOf(t: Trip): { thing: Thing; n: number; words: string[] } {
  const count = (k: string) => t.bags.find((b) => b.kind === k)?.count ?? 0;
  const fixes = count("fix"), docs = count("docs"), run = streak(t.months), lead = t.bags[0]?.kind;
  const bug = { thing: "beetle" as const, n: fixes, words: [fixes === 1 ? "bug fixed" : "bugs fixed", `for other people in ${t.year}`] };
  const book = { thing: "book" as const, n: docs, words: [docs === 1 ? "docs fix" : "docs fixes", `other people read in ${t.year}`] };
  const fire = { thing: "flame" as const, n: run, words: ["months in a row", `with code merged in ${t.year}`] };
  if (lead === "docs") return book;
  if (lead === "fix" && fixes > 1) return bug;
  if (run >= 3) return fire;
  if (fixes > 1) return bug;
  if (docs > 1) return book;
  if (run > 1) return fire;
  const peak = t.months[t.busiest];
  return { thing: "flame", n: peak, words: [peak === 1 ? "pull request merged" : "pull requests merged", `in ${MONTHS[t.busiest]} ${t.year}`] };
}

/** Where the smaller bugs crawl on a tall picture: x, y, size, heading. Clear of the words. */
const CRAWL = [[945, 690, 250, -38], [120, 1190, 270, 64], [978, 1130, 230, -70], [150, 1660, 300, 30], [930, 1720, 290, -28], [560, 130, 210, 84], [880, 440, 165, 20], [90, 90, 190, 130], [560, 1850, 220, 172], [985, 110, 200, 215], [62, 1420, 180, 100]];

const highlight: Draw = async (t, c, F) => {
  const h = head(t.login, t.sample, c, F), { thing, n, words } = highlightOf(t), beetle = thing === "beetle", tilt = beetle ? 14 : 6;
  // the book and the flame carry the number themselves
  const [first, ...more] = beetle ? words : [`${num(n)} ${words[0]}`, ...words.slice(1)];
  if (F.wide) {
    const s = beetle ? shout(num(n), c.accent, F.pad, 180, col(F), 230) : { svg: "", y: 200 };
    const a = say([first], beetle ? c.ink : c.accent, F.pad, s.y + 30, col(F), beetle ? 46 : 84), b = say(more, c.ink, F.pad, a.y + 8, col(F), 40);
    return h.svg + s.svg + a.svg + b.svg + (await thingPhoto(thing, F.w - 300, 330, 600, num(n), tilt));
  }
  const s = beetle ? shout(num(n), c.accent, F.pad, h.y + (F.story ? 50 : 34), col(F), F.story ? 560 : 330) : { svg: "", y: h.y + (F.story ? 20 : 0) };
  const a = say([first], beetle ? c.ink : c.accent, F.pad, s.y + 36, col(F), beetle ? (F.story ? 104 : 80) : 128), b = say(more, c.ink, F.pad, a.y + 8, col(F), 66);
  const room = (F.story ? F.h - 40 : F.h) - b.y, size = Math.min(F.story ? 1240 : 1000, room * (beetle ? 0.98 : F.story ? 1.06 : 1.04));
  const cy = b.y + room / 2 + (F.story ? (beetle ? 24 : 0) : 10), main = await thingPhoto(thing, F.w / 2 + 10, cy, size, num(n), tilt);
  // as many bugs as were fixed, up to a dozen: one large, the rest crawling round it
  const small = beetle && F.story ? CRAWL.slice(0, n - 1) : [];
  const crawl = small.length ? `<defs><g id="bug">${await thingPhoto("beetle", 0, 0, 400, "")}</g></defs>${small.map(([x, y, z, r]) => `<use href="#bug" transform="translate(${x} ${y}) rotate(${r}) scale(${r2(z / 400)})"/>`).join("")}` : "";
  return h.svg + crawl + s.svg + a.svg + b.svg + main;
};

const DRAW: Record<CardStyle, Draw> = { passport, number, stamps, lineup, highlight };

/** One card, laid out for one network. */
export async function cardSvg(t: Trip, style: CardStyle, colour: CardColour, format: Format): Promise<string> {
  const { w, h } = FORMATS[format], F = frame(format), c = PALETTE[colour];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${r2(F.w)} ${F.h}"><title>${esc(`@${t.login}'s Travel Back ${t.year}: ${STYLE_LABEL[style]}`)}</title><rect width="${r2(F.w + 1)}" height="${F.h}" fill="${c.bg}"/>${engraving(t.login, c, F)}${await DRAW[style](t, c, F)}</svg>`;
}
