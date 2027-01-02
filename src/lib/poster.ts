import "server-only";
import sharp from "sharp";
import type { Badge, CountKind } from "./badge/achievements";
import { careerSeal, isPlaque, isWings, plaqueInput, wingsInput } from "./badge/badges";
import { plaqueBody, type PlaqueInput } from "./badge/plaque";
import { forWhat } from "./badge/ranks";
import type { Glyph, SealInput } from "./badge/seal";
import { wingsBody, type WingsInput } from "./badge/wings";
import { engraving, frame, head, host, path, right, say, shout, type Frame } from "./canvas";
import { isDemo } from "./demo";
import { hexToRgb, toInk } from "./design/schema";
import { getBrand, getDesign } from "./design/store";
import { FORMATS, type Format } from "./formats";
import { openPhoto, passportPhoto } from "./insta";
import { EN } from "./lang";
import type { Passport } from "./passport";
import { nightSvg, type Night } from "./poster-night";
import { r2 } from "./rand";
import { casePhoto, handPhoto, medalPhoto, pale } from "./share-photo";
import { crest } from "./stamp/crest";
import { fonts, measure } from "./stamp/glyphs";
import { GLYPHS } from "./stamp/kind-glyphs";
import { fit, stampBody, type StampInput } from "./stamp/render";
import { forPaint } from "./svg";
import { PALETTE, type Ink } from "./travel/looks";
import { left, visaBody, type VisaInput } from "./visa/render";
import type { Kind } from "./work";

// Share images: one bright colour, a number you can read from across the room,
// and the real thing, photographed in Blender.

type Font = (typeof fonts)["heavy"];

export function wrap(font: Font, text: string, size: number, maxW: number, tracking = 0): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(" ")) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && measure(font, next, size, tracking) > maxW) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Largest size at which the text fits in `rows` lines. */
export function block(font: Font, text: string, maxW: number, rows: number, max: number, min: number, tracking = 0) {
  let size = max;
  const ok = () => {
    const l = wrap(font, text, size, maxW, tracking);
    return l.length <= rows && l.every((x) => measure(font, x, size, tracking) <= maxW);
  };
  while (size > min && !ok()) size -= 2;
  const lines = wrap(font, text, size, maxW, tracking).slice(0, rows).map((l) => fit(font, l, maxW, size, size, tracking).text);
  return { size, lines };
}

export type Hero = { w: number; h: number; body: string; /** cards get rounded corners and a shadow */ card?: boolean; tilt?: number };
export const nested = (x: number, y: number, w: number, h: number, vw: number, vh: number, body: string) =>
  `<svg x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" viewBox="0 0 ${vw} ${vh}">${body}</svg>`;

/** Places a hero inside a box, as large as it goes. */
export function place(hero: Hero, x: number, y: number, w: number, h: number) {
  const s = Math.min(w / hero.w, h / hero.h), hw = hero.w * s, hh = hero.h * s;
  const hx = x + (w - hw) / 2, hy = y + (h - hh) / 2, cx = hx + hw / 2, cy = hy + hh / 2;
  const rad = hw * 0.034, art = nested(hx, hy, hw, hh, hero.w, hero.h, hero.body);
  const box = (dx: number, dy: number) => `x="${r2(hx + dx)}" y="${r2(hy + dy)}" width="${r2(hw)}" height="${r2(hh)}" rx="${r2(rad)}"`;
  // the same sun as in the photos: up and to the left
  return `<g transform="rotate(${hero.tilt ?? 0} ${r2(cx)} ${r2(cy)})">${
    hero.card
      ? `<defs><clipPath id="hc"><rect ${box(0, 0)}/></clipPath><filter id="hs" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="${r2(Math.min(hw, hh) * 0.016)}"/></filter></defs><rect ${box(Math.min(hw, hh) * 0.075, Math.min(hw, hh) * 0.085)} fill="#0a0410" opacity=".5" filter="url(#hs)"/><g clip-path="url(#hc)">${art}</g>`
      : art.replace("<svg ", `<svg overflow="visible" `) // shadows may fall past the box
  }</g>`;
}

export const svgDoc = (w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

type Medal = { is: "medal"; seal: SealInput; n: string; words: string[] };
type Wings = { is: "wings"; wings: WingsInput; words: string[] };
type Plaque = { is: "plaque"; plaque: PlaqueInput; n: string; words: string[] };
type Case = { is: "case"; n: string; words: string[]; stickers: Sticker[] };
type Stamp = { is: "stamp"; stamp: StampInput; n: string; words: string[] };
type Visa = { is: "visa"; visa: VisaInput; stamps: StampInput[]; words: string[] };
type Sticker = { repo: string; owner: string; avatar: string; ink: string } | { glyph: Glyph; ink: string };
/** What to draw. Plain data, so a finished picture can be kept under it. */
export type Poster = { login: string; sample?: boolean } & (Medal | Wings | Plaque | Case | Stamp | Visa);

// ── colour: every ink gets a ground it stands out on ──
const MORE = {
  sky: { bg: "#9ad4ff", ink: "#06203a", soft: "#1c4668", accent: "#a4102b" },
  pink: { bg: "#ffb3d3", ink: "#2b0716", soft: "#6b2744", accent: "#0b6b4a" },
} satisfies Record<string, Ink>;
function ground(ink: string): Ink {
  const [r, g, b] = hexToRgb(ink), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo;
  if (d < 26) return PALETTE.yellow;
  const hue = (60 * (hi === r ? (g - b) / d : hi === g ? 2 + (b - r) / d : 4 + (r - g) / d) + 360) % 360;
  const c = hue < 16 || hue > 335 ? MORE.sky : hue < 75 ? PALETTE.violet : hue < 200 ? MORE.pink : hue < 236 ? PALETTE.orange : PALETTE.yellow;
  // the number in the badge's own ink, except where the ground is too dark for it
  return c === PALETTE.violet ? c : { ...c, accent: hue >= 200 && hue < 236 ? c.accent : toInk(ink) };
}

/** Who and where, along the bottom, for pictures with something hanging from the top. */
function foot(o: Poster, c: Ink, F: Frame) {
  const s = 32, site = o.sample ? "Sample, made-up projects" : host(), y = F.story ? 1662 : F.h - 66;
  const who = fit(fonts.sansHeavy, `@${o.login}`, F.w - F.pad * 2 - measure(fonts.sansBold, site, s) - 40, s, s * 0.6);
  return path(c.ink, left(fonts.sansHeavy, who.text, who.size, F.pad, y)) + path(c.soft, right(fonts.sansBold, site, s, F.w - F.pad, y));
}

/** A comma hangs below its number, so the words under it move down. */
const drop = (n: string, size: number) => (n.includes(",") ? size * 0.13 : 0);
/** The number, and beside it what it counts, both as tall as each other. y: the top; returns the bottom. */
function count(n: string, words: string[], c: Ink, x: number, y: number, w: number, max: number) {
  const tr = -0.035, gap = max * 0.12;
  let size = max;
  const wide = (s: number) => measure(fonts.wide, n, s, s * tr);
  const rest = (s: number) => w - wide(s) - gap;
  // big numbers give way until the words next to them can be read
  const wordsAt = (s: number) => { let k = (s * 0.73) / (0.76 + (words.length - 1) * 1.06); while (k > 12 && words.some((l) => measure(fonts.sansHeavy, l, k, -k * 0.02) > rest(s))) k -= 1; return k; };
  while (size > max * 0.7 && wordsAt(size) < max * 0.2) size -= 4;
  const k = wordsAt(size), cap = size * 0.73;
  // beside a single digit there is room for a long name, even if it comes out smaller
  if (k < max * (wide(size) < w * 0.3 ? 0.13 : 0.17)) { // a long number gets the whole width, and one line below it
    const a = shout(n, c.accent, x, y, w, max * 0.86), b = say([words.join(" ")], c.ink, x, a.y + max * 0.1 + drop(n, a.size), w, max * 0.24);
    return { svg: a.svg + b.svg, y: b.y };
  }
  const a = shout(n, c.accent, x, y, w, size), tall = k * (0.72 + (words.length - 1) * 1.06);
  return { svg: a.svg + say(words, c.ink, x + wide(size) + gap, y + (cap - tall) / 2 - k * 0.04, rest(size) + 2, k).svg, y: y + cap };
}
/** On wide pictures: the number, the words under it, in the middle of the left half. */
function column(n: string, words: string[], c: Ink, F: Frame, w: number) {
  const a = shout(n, c.accent, 0, 0, w, 250), b = say(words, c.ink, 0, 0, w, 58), low = a.y + 30 + drop(n, a.size), h = low + b.y;
  const y = Math.max(96, (F.h - h) / 2 - 6);
  return shout(n, c.accent, F.pad, y, w, 250).svg + say(words, c.ink, F.pad, y + low, w, 58).svg;
}

// ── the four pictures ──
type Drawing = { c: Ink; svg: string };

/** A badge, as a medal on a ribbon. */
async function medal(o: Poster & Medal, F: Frame): Promise<Drawing> {
  const ink = o.seal.inks[0], c = ground(ink), cloth = o.seal.inks[0], stripe = c.bg === PALETTE.yellow.bg ? "#ffffff" : pale(ink);
  if (F.wide) return { c, svg: head(o.login, o.sample, c, F).svg + column(o.n, o.words, c, F, F.w - F.pad - 500) + (await medalPhoto(o.seal, F.w - 250, 362, 1.42, cloth, stripe, 0)) };
  const y = F.story ? 1240 : 930;
  const cy = F.story ? 770 : 530;
  return { c, svg: (await medalPhoto(o.seal, F.w / 2, cy, F.story ? 2.7 : 2.4, cloth, stripe, -3)) + count(o.n, o.words, c, F.pad, y, F.w - F.pad * 2, F.story ? 390 : 330).svg + foot(o, c, F) };
}

/** Crew wings, up in the sky, with the rank as the big word. */
function wings(o: Poster & Wings, F: Frame): Drawing {
  const c = MORE.sky, [first, ...more] = o.words, body = wingsBody({ ...o.wings, uid: "p", shine: false });
  if (F.wide) {
    const w = F.w - F.pad * 2 - 520, a = say([first], c.accent, 0, 0, w, 100), b = say(more, c.ink, 0, 0, w, 44), y = (F.h - a.y - 18 - b.y) / 2;
    return { c, svg: head(o.login, o.sample, c, F).svg + nested(F.w - F.pad - 510, F.h / 2 - 270, 530, 546, 400, 412, body) + say([first], c.accent, F.pad, y, w, 100).svg + say(more, c.ink, F.pad, y + a.y + 18, w, 44).svg };
  }
  const size = F.story ? 1040 : 880, top = F.story ? 180 : 40, y = F.story ? 1210 : 960;
  const a = shout(first, c.accent, F.pad, y, F.w - F.pad * 2, F.story ? 230 : 200);
  return { c, svg: nested((F.w - size) / 2, top, size, size * 1.03, 400, 412, body) + a.svg + say(more, c.ink, F.pad, a.y + 34, F.w - F.pad * 2, F.story ? 66 : 58).svg + foot(o, c, F) };
}

/** The maintainer plaque and how many people it stands for. */
function plaque(o: Poster & Plaque, F: Frame): Drawing {
  const c = MORE.pink, body = plaqueBody({ ...o.plaque, uid: "p", shine: false });
  if (F.wide) return { c, svg: head(o.login, o.sample, c, F).svg + column(o.n, o.words, c, F, F.w - F.pad - 580) + nested(F.w - F.pad - 500, F.h / 2 - 262, 520, 536, 400, 412, body) };
  const size = F.story ? 980 : 830, top = F.story ? 210 : 40;
  return { c, svg: nested((F.w - size) / 2, top, size, size * 1.03, 400, 412, body) + count(o.n, o.words, c, F.pad, F.story ? 1250 : 940, F.w - F.pad * 2, F.story ? 390 : 330).svg + foot(o, c, F) };
}

/** Where stickers go on a shell 1000 wide and 1344 tall: x, y of the middle, size, turn. */
const SPOTS = [[262, 270, 330, -9], [700, 240, 310, 8], [745, 640, 330, -7], [700, 1060, 330, 9], [420, 590, 230, 9], [500, 890, 170, -14], [905, 850, 150, 16], [925, 425, 130, -10]];

async function sticker(s: Sticker, i: number, sample?: boolean) {
  const [x, y, z, a] = SPOTS[i], h = z / 2, round = i % 3 === 2 || "glyph" in s, rad = round ? h : z * 0.2, edge = z * 0.045;
  let art: string;
  if ("glyph" in s) {
    const k = (z * 0.52) / 24;
    art = `<rect x="${-h}" y="${-h}" width="${z}" height="${z}" fill="${s.ink}"/><path transform="scale(${r2(k)}) translate(-12 -12)" d="${s.glyph.d}" ${s.glyph.fill ? `fill="#fff"` : `fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"`}/>`;
  } else {
    const logo = sample ? null : await getBrand(s.owner, s.avatar, 320).then((b) => b.logo, () => null);
    art = logo ? `<image x="${-h}" y="${-h}" width="${z}" height="${z}" href="${logo}"/>` : `<rect x="${-h}" y="${-h}" width="${z}" height="${z}" fill="${s.ink}"/><g fill="#fff" stroke="#fff">${crest(s.repo, 0, 0, z * 0.33)}</g>`;
  }
  const box = (g: number, r: number) => `x="${r2(-h - g)}" y="${r2(-h - g)}" width="${r2(z + g * 2)}" height="${r2(z + g * 2)}" rx="${r2(r)}"`;
  return `<clipPath id="st${i}"><rect ${box(0, rad)}/></clipPath><g transform="translate(${x} ${y}) rotate(${a})"><rect ${box(edge, rad + edge)} transform="translate(3 5)" fill="#000" opacity=".28"/><rect ${box(edge, rad + edge)} fill="#fff"/><g clip-path="url(#st${i})">${art}</g></g>`;
}

/** The passport, on a suitcase with a sticker from everywhere it has been. */
async function luggage(o: Poster & Case, F: Frame): Promise<Drawing> {
  const c = PALETTE.violet, on = (await Promise.all(o.stickers.slice(0, SPOTS.length).map((s, i) => sticker(s, i, o.sample)))).join("");
  const top = head(o.login, o.sample, c, F);
  if (F.wide) {
    return { c, svg: top.svg + column(o.n, o.words, c, F, F.w * 0.42) + (await casePhoto(F.w - 445, 78, 368, PALETTE.yellow.bg, on, 5)) + (await passportPhoto(o.login, F.w - 590, 262, 218, -9)) };
  }
  const t = count(o.n, o.words, c, F.pad, top.y + (F.story ? 54 : 40), F.w - F.pad * 2, F.story ? 420 : 330);
  const w = F.story ? 800 : 640, y = t.y + (F.story ? 210 : 150);
  return { c, svg: top.svg + (await casePhoto(F.story ? 200 : 330, y, w, PALETTE.yellow.bg, on, 5)) + (await passportPhoto(o.login, F.story ? 60 : 80, Math.min(y + (F.story ? 480 : 250), F.h - (F.story ? 652 : 580)), F.story ? 440 : 390, -9)) + t.svg };
}

/** One stamp, just pressed: the ink on the page and the hand stamp put down next to it. */
async function pressed(o: Poster & Stamp, F: Frame): Promise<Drawing> {
  const c = ground(o.stamp.design.inks[0]), top = head(o.login, o.sample, c, F);
  const page = nested(75, 90, 560, 560, 320, 320, stampBody({ ...o.stamp, uid: "p", tilt: false }));
  if (F.wide) return { c, svg: top.svg + (await openPhoto(o.login, F.w - 118, 40, 416, -4, page, "")) + (await handPhoto(F.w - 96, 438, 400, 24)) + column(o.n, o.words, c, F, F.w - F.pad - 580) };
  const t = count(o.n, o.words, c, F.pad, top.y + (F.story ? 54 : 40), F.w - F.pad * 2, F.story ? 420 : 330);
  const y = t.y + (F.story ? 110 : 80), w = F.story ? 850 : 690;
  return { c, svg: top.svg + (await openPhoto(o.login, F.story ? 130 : 210, y, w, -6, "", page)) + (await handPhoto(F.story ? 800 : 850, y + (F.story ? 930 : 690), F.story ? 860 : 640, 28)) + t.svg };
}

/** A visa, in the passport it was issued to, across from the stamps that earned it. */
async function visa(o: Poster & Visa, F: Frame): Promise<Drawing> {
  const c = ground(o.visa.design.inks[0]), top = head(o.login, o.sample, c, F);
  const at = o.stamps.length === 1 ? [[125, 270, 460, -6]] : o.stamps.length === 2 ? [[50, 110, 430, -6], [200, 500, 430, 6]] : [[30, 60, 370, -7], [300, 340, 380, 6], [50, 620, 350, -4]];
  const inked = o.stamps.slice(0, 3).map((s, i) => { const [x, y, z, a] = at[i]; return `<g transform="rotate(${a} ${x + z / 2} ${y + z / 2})">${nested(x, y, z, z, 320, 320, stampBody({ ...s, uid: `v${i}` }))}</g>`; }).join("");
  const vis = visaBody({ ...o.visa, uid: "p" }), [first, ...more] = o.words;
  if (F.wide) {
    const w = F.w - F.pad - 660, a = say([first], c.accent, 0, 0, w, 92), b = say(more, c.ink, 0, 0, w, 42), y = (F.h - a.y - 16 - b.y) / 2;
    return { c, svg: top.svg + (await openPhoto(o.login, F.w - 226, 46, 386, 4, vis, inked)) + say([first], c.accent, F.pad, y, w, 92).svg + say(more, c.ink, F.pad, y + a.y + 16, w, 42).svg };
  }
  const a = say([first], c.accent, F.pad, top.y + (F.story ? 50 : 34), F.w - F.pad * 2, F.story ? 190 : 150), b = say(more, c.ink, F.pad, a.y + 6, F.w - F.pad * 2, F.story ? 72 : 60);
  const y = b.y + (F.story ? 96 : 70), w = F.story ? 800 : 620;
  return { c, svg: top.svg + a.svg + b.svg + (await openPhoto(o.login, F.story ? 880 : 740, y, w, -5, vis, inked)) };
}

const draw = (o: Poster, F: Frame) => (o.is === "medal" ? medal(o, F) : o.is === "wings" ? wings(o, F) : o.is === "plaque" ? plaque(o, F) : o.is === "case" ? luggage(o, F) : o.is === "stamp" ? pressed(o, F) : visa(o, F));

export async function posterSvg(o: Poster | Night, format: Format): Promise<string> {
  if ("night" in o) return nightSvg(o, format);
  const { w, h } = FORMATS[format], F = frame(format), { c, svg } = await draw(o, F);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${r2(F.w)} ${F.h}"><rect width="${r2(F.w + 1)}" height="${F.h}" fill="${c.bg}"/>${engraving(o.login, c, F)}${svg}</svg>`;
}

export const toPoster = (svg: string) => sharp(forPaint(svg)).png({ compressionLevel: 8 }).toBuffer();

// ── what can be on a poster ──
/** "20 bugs fixed" as the number and the rest, broken where it reads best. */
function split(line: string, ...more: string[]) {
  const [, n, rest] = /^(\S+) (.+)$/.exec(line) ?? [line, "", line];
  return { n, words: [rest, ...more] };
}

export const badgePoster = (login: string, repo: string, seal: SealInput): Poster => ({ is: "medal", login, seal, ...split(seal.line, `in ${repo.split("/")[1]}`), sample: isDemo(login) });

const CAREER: Record<CountKind, (b: Badge, one: boolean) => string[]> = {
  merged: (_, one) => [one ? "pull request" : "pull requests", "merged"],
  projects: (_, one) => [one ? "project uses" : "projects use", "my code"],
  top: (b) => ["contributor", b.label],
  issues: (_, one) => [one ? "issue I found" : "issues I found", "got fixed"],
  reviews: (_, one) => [one ? "pull request" : "pull requests", "reviewed"],
  landmark: (b) => ["stars on", b.label],
  years: (b, one) => [one ? "year in" : "years in", "open source"],
};
export const careerPoster = (login: string, b: Badge): Poster => {
  if (isWings(b)) return { is: "wings", login, wings: wingsInput(login, b.crew), words: [b.crew.rank, "of Open Pass,", ...(b.crew.number ? [b.line] : ["the open source passport"])] };
  if (isPlaque(b)) return { is: "plaque", login, plaque: plaqueInput(login, b), n: b.value, words: [b.value === "1" ? "person built" : "people built", "my projects with me"], sample: isDemo(login) };
  const total = b as Badge & { kind: CountKind }, n = b.value.split(" ")[0];
  return { is: "medal", login, seal: careerSeal(login, total), n, words: CAREER[total.kind](b, n === "1"), sample: isDemo(login) };
};

export const stampPoster = (s: StampInput & { login: string }): Poster => ({ is: "stamp", login: s.login, stamp: s, ...split(forWhat(EN, s.kind, s.count), `in ${s.repo.split("/")[1]}`), sample: s.sample });

export const visaPoster = (v: VisaInput, stamps: StampInput[] = []): Poster => {
  const n = v.activity.length;
  return { is: "visa", login: v.login, visa: v, stamps, words: [v.design.classes[v.tier], `at ${v.repo.split("/")[1]}, with ${n} ${n === 1 ? "merge" : "merges"}`], sample: v.sample };
};

const WORK_INK: Record<Kind, string> = { feature: "#6f35d6", fix: "#b81d36", performance: "#c24a08", security: "#0f7f48", docs: "#0b5fd0", tests: "#007a8a", refactor: "#86204a", build: "#2b3140" };

export async function passportPoster(p: Passport): Promise<Poster> {
  const { login } = p.profile, seen = new Set<string>();
  const places: Sticker[] = [];
  for (const v of [...p.visas].sort((a, b) => b.pulls.length - a.pulls.length || b.stars - a.stars)) {
    if (seen.has(v.owner) || places.length >= SPOTS.length) continue;
    seen.add(v.owner);
    places.push({ repo: v.repo, owner: v.owner, avatar: v.ownerAvatar, ink: (await getDesign(v.repo, v.ownerAvatar)).inks[0] });
  }
  // short trips get stickers for the kinds of work as well, so the case never looks new
  const work = p.kinds.map((k): Sticker => ({ glyph: GLYPHS[k.kind], ink: WORK_INK[k.kind] }));
  const stickers = [...places, ...work].slice(0, SPOTS.length);
  const n = p.visas.length;
  return {
    is: "case", login, stickers, sample: isDemo(login), n: p.total.toLocaleString("en-US"),
    words: !p.merges ? ["merges yet,", "but I'm packed"] : [p.total === 1 ? "pull request" : "pull requests", `in ${n}${p.partial ? "+" : ""} ${n === 1 ? "project" : "projects"}`],
  };
}
