import "server-only";
import sharp from "sharp";
import { careerSeal, projectBadges } from "./badge/badges";
import { FOR, RANKS } from "./badge/ranks";
import { SEAL, sealBody, type SealInput } from "./badge/seal";
import type { Badge } from "./badge/achievements";
import { appUrl, BRAND } from "./config";
import { coverStyle } from "./cover";
import { isDemo } from "./demo";
import { mix } from "./design/schema";
import { FORMATS, type Format } from "./formats";
import type { Passport } from "./passport";
import { hash, r2, rng } from "./rand";
import { coverBody, record } from "./share";
import { rosette } from "./stamp/crest";
import { fonts, measure } from "./stamp/glyphs";
import { fit, tileBody, TILE, type StampInput } from "./stamp/render";
import { left, VISA, visaBody, type VisaInput } from "./visa/render";

// Share images. Everything is a travel poster: one hero, one line that says
// what happened, and where to check it. Stories keep their text clear of the
// strips Instagram covers with its own buttons.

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
export type Poster = {
  login: string;
  inks: [string, string];
  seed: string;
  title: string;
  line: string;
  hero: Hero;
  sample?: boolean;
  /** small line at the very top */
  kicker?: string;
  path?: string;
};

export const nested = (x: number, y: number, w: number, h: number, vw: number, vh: number, body: string) =>
  `<svg x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" viewBox="0 0 ${vw} ${vh}">${body}</svg>`;

/** Night-sea backdrop in the project's own inks: engraved sun, engraved swell. */
export function backdrop(w: number, h: number, inks: [string, string], seed: string, sun: { x: number; y: number; r: number }) {
  const [a, b] = inks;
  const top = mix(a, "#04061a", 0.5), mid = mix(a, "#0a0d2a", 0.12), low = mix(b, "#04061a", 0.42);
  const pale = mix(a, "#ffffff", 0.72);
  const r = rng(hash(seed));
  const p = [r() * 6, r() * 6, r() * 6];
  let swell = "";
  const y0 = h * 0.7, rows = 26;
  for (let i = 0; i < rows; i++) {
    const t = i / rows, y = y0 + (h - y0) * t ** 1.35 * 1.05, amp = 5 + t * h * 0.026;
    let d = "";
    for (let x = -10; x <= w + 10; x += w / 48) d += `${d ? "L" : "M"}${r2(x)} ${r2(y + amp * (Math.sin((x / w) * 9 + p[0] + i * 0.34) * 0.6 + Math.sin((x / w) * 21 - p[1] + i * 0.5) * 0.28 + Math.sin((x / w) * 4 + p[2] - i * 0.2) * 0.5))}`;
    swell += `<path d="${d}" fill="none" stroke="${pale}" stroke-width="${r2(1 + t * 1.6)}" opacity="${r2(0.1 + t * 0.3)}"/>`;
  }
  return `<defs><linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient>
    <radialGradient id="bs"><stop offset="0" stop-color="${mix(a, "#ffffff", 0.5)}" stop-opacity=".75"/><stop offset=".55" stop-color="${mix(b, "#ffffff", 0.4)}" stop-opacity=".25"/><stop offset="1" stop-color="${mid}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#bk)"/><circle cx="${sun.x}" cy="${sun.y}" r="${sun.r * 1.5}" fill="url(#bs)"/>
    <path d="${rosette(seed, sun.x, sun.y, sun.r * 1.35, 14)}" fill="none" stroke="${pale}" stroke-width="1.3" opacity=".3"/>${swell}`;
}

const host = () => {
  const h = new URL(appUrl()).host;
  return /^localhost/.test(h) ? BRAND.toLowerCase() : h;
};

export const mark = (x: number, y: number, s: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(${s / 32})" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="14" stroke-width="2.4"/><circle cx="16" cy="16" r="10.5" stroke-width="1" stroke-dasharray=".1 2.6"/><path d="M16 22V10m0 0l-5 5m5-5l5 5" stroke-width="2.6"/></g>`;

/** Places a hero inside a box, as large as it goes. */
export function place(hero: Hero, x: number, y: number, w: number, h: number) {
  const s = Math.min(w / hero.w, h / hero.h), hw = hero.w * s, hh = hero.h * s;
  const hx = x + (w - hw) / 2, hy = y + (h - hh) / 2, cx = hx + hw / 2, cy = hy + hh / 2;
  const rad = hw * 0.034;
  const art = nested(hx, hy, hw, hh, hero.w, hero.h, hero.body);
  return `<g transform="rotate(${hero.tilt ?? 0} ${r2(cx)} ${r2(cy)})">${
    hero.card
      ? `<defs><clipPath id="hc"><rect x="${r2(hx)}" y="${r2(hy)}" width="${r2(hw)}" height="${r2(hh)}" rx="${r2(rad)}"/></clipPath><filter id="hs" x="-30%" y="-20%" width="160%" height="150%"><feGaussianBlur stdDeviation="${r2(hw * 0.04)}"/></filter></defs>
         <rect x="${r2(hx + hw * 0.03)}" y="${r2(hy + hw * 0.09)}" width="${r2(hw * 0.94)}" height="${r2(hh * 0.96)}" rx="${r2(rad)}" fill="#02030f" opacity=".6" filter="url(#hs)"/><g clip-path="url(#hc)">${art}</g>`
      : art
  }</g>`;
}

export const svgDoc = (w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

export function posterSvg(o: Poster, format: Format): string {
  const { w, h } = FORMATS[format];
  const f = fonts, cream = "#fff9ee", soft = mix(mix(o.inks[0], "#ffffff", 0.75), "#ffffff", 0.25);
  const check = o.sample ? "Sample, made-up projects" : "Checked against GitHub";
  const where = `${host()}${o.path ?? `/@${o.login}`}`;

  if (w > h) {
    const u = h / 627, pad = 68 * u, col = w * 0.47;
    const t = block(f.sansHeavy, o.title, col, 3, 76 * u, 34 * u, -1.2 * u), l = block(f.sansBold, o.line, col, 2, 28 * u, 17 * u);
    const lh = t.size * 1, blockH = t.lines.length * lh + 24 * u + l.lines.length * l.size * 1.3;
    const y = h * 0.51 - blockH / 2 + t.size * 0.78;
    const heroX = pad + col + 30 * u, heroW = w - heroX - 44 * u;
    return svgDoc(w, h, `${backdrop(w, h, o.inks, o.seed, { x: heroX + heroW / 2, y: h * 0.5, r: h * 0.36 })}
      ${mark(pad, pad - 16 * u, 40 * u, cream)}<path fill="${cream}" d="${left(f.sansHeavy, o.kicker ?? BRAND, 25 * u, pad + 54 * u, pad + 13 * u)}"/>
      <path fill="${cream}" d="${t.lines.map((s, i) => left(f.sansHeavy, s, t.size, pad, y + i * lh, -1.2 * u)).join("")}"/>
      <path fill="${soft}" d="${l.lines.map((s, i) => left(f.sansBold, s, l.size, pad + 2, y + t.lines.length * lh - t.size * 0.26 + 24 * u + i * l.size * 1.3)).join("")}"/>
      <path fill="${soft}" d="${left(f.sansBold, `${where}   ${check}`, 18 * u, pad + 2, h - pad + 14 * u)}"/>
      ${place(o.hero, heroX, h * 0.075, heroW, h * 0.85)}`);
  }

  const story = format === "story";
  const pad = 84, top = story ? 268 : 84, bottom = story ? 1560 : h - 88;
  const t = block(f.sansHeavy, o.title, w - pad * 2, 2, story ? 104 : 100, 46, -2), l = block(f.sansBold, o.line, w - pad * 2, 2, 41, 24);
  const footY = bottom, lineY = footY - 78 - (l.lines.length - 1) * l.size * 1.28, titleY = lineY - l.size - 46 - (t.lines.length - 1) * t.size * 0.98;
  const heroTop = top + 76, heroBottom = titleY - t.size * 0.8 - 44;
  return svgDoc(w, h, `${backdrop(w, h, o.inks, o.seed, { x: w / 2, y: (heroTop + heroBottom) / 2, r: w * 0.43 })}
    ${mark(pad, top - 34, 52, cream)}<path fill="${cream}" d="${left(f.sansHeavy, o.kicker ?? BRAND, 33, pad + 70, top + 4)}"/>
    ${place(o.hero, pad - 24, heroTop, w - pad * 2 + 48, heroBottom - heroTop)}
    <path fill="${cream}" d="${t.lines.map((s, i) => left(f.sansHeavy, s, t.size, pad - 3, titleY + i * t.size * 0.98, -2)).join("")}"/>
    <path fill="${soft}" d="${l.lines.map((s, i) => left(f.sansBold, s, l.size, pad, lineY + i * l.size * 1.28)).join("")}"/>
    <path fill="${soft}" d="${left(f.sansBold, where, 27, pad, footY)}"/><path fill="${soft}" d="${left(f.sansBold, check, 27, w - pad - measure(f.sansBold, check, 27), footY)}"/>`);
}

export const toPoster = (svg: string) => sharp(Buffer.from(svg)).png({ compressionLevel: 8 }).toBuffer();

// ── what can be on a poster ──
const sentence = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const sealHero = (s: SealInput): Hero => ({ w: SEAL.w, h: SEAL.h, body: sealBody({ ...s, uid: "p", shine: false }) });

export const badgePoster = (login: string, repo: string, seal: SealInput): Poster => ({
  login, inks: seal.inks, seed: repo, title: sentence(seal.line), line: `in ${repo}. ${RANKS[seal.rank].name} badge, merged by the people who run it.`, hero: sealHero(seal), sample: isDemo(login), kicker: `@${login}`, path: `/@${login}/${repo}`,
});

export const careerPoster = (login: string, b: Badge): Poster => {
  const seal = careerSeal(login, b);
  return { login, inks: [seal.inks[0], coverStyle(login).deep], seed: `${login}${b.kind}`, title: b.kind === "top" || b.kind === "landmark" ? `${b.value} ${b.line}` : `${b.value} ${b.label}`, line: `${RANKS[seal.rank].name} badge. ${sentence(b.sentence)}.`, hero: sealHero(seal), sample: isDemo(login), kicker: `@${login}`, path: `/@${login}/badges` };
};

export const stampPoster = (s: StampInput & { login: string }): Poster => ({
  login: s.login, inks: s.design.inks, seed: s.repo, title: sentence(FOR[s.kind](s.count)), line: `in ${s.repo}. They stamped my passport for it.`, hero: { w: TILE.w, h: TILE.h, body: tileBody({ ...s, uid: "p" }), card: true, tilt: -3 }, sample: s.sample, kicker: `@${s.login}`, path: `/@${s.login}/${s.repo}`,
});

export const visaPoster = (v: VisaInput): Poster => ({
  login: v.login, inks: v.design.inks, seed: v.repo, title: v.design.classes[v.tier], line: `${v.activity.length} ${v.activity.length === 1 ? "merge" : "merges"} in ${v.repo}. This visa is drawn from them, so nobody else has it.`, hero: { w: VISA.w, h: VISA.h, body: visaBody({ ...v, uid: "p" }), card: true, tilt: -2.5 }, sample: v.sample, kicker: `@${v.login}`, path: `/@${v.login}/${v.repo}`,
});

export async function passportPoster(p: Passport): Promise<Poster> {
  const { login, name } = p.profile, { cloth, deep } = coverStyle(login);
  const seen = new Set<string>();
  const top = (await projectBadges(p)).filter((b) => !seen.has(b.repo) && seen.add(b.repo)).slice(0, 3);
  const spots = top.length === 1 ? [[640, 560, 400]] : [[700, 60, 350], [770, 372, 330], [690, 662, 330]];
  const body = `<defs><filter id="ps" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="20"/></filter></defs>
    <rect x="50" y="70" width="640" height="940" rx="26" fill="#02030f" opacity=".6" filter="url(#ps)"/>${nested(10, 20, 710, 1000, 710, 1000, coverBody(login, "pc"))}
    ${top.map((b, i) => { const [x, y, s] = spots[i]; return nested(x, y, s, (s * SEAL.h) / SEAL.w, SEAL.w, SEAL.h, sealBody({ ...b.seal, uid: `pp${i}`, shine: false })); }).join("")}`;
  return { login, inks: [mix(cloth, "#ffffff", 0.16), deep], seed: login, title: name ?? `@${login}`, line: `${record(p)}.`.replace("..", "."), hero: { w: top.length ? 1110 : 730, h: 1060, body }, sample: isDemo(login), kicker: "Open source passport" };
}

