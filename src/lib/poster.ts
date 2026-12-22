import "server-only";
import sharp from "sharp";
import { careerSeal } from "./badge/badges";
import { FOR, RANKS } from "./badge/ranks";
import { SEAL, sealBody, type SealInput } from "./badge/seal";
import type { Badge } from "./badge/achievements";
import { frame, head, path, say } from "./canvas";
import { isDemo } from "./demo";
import { FORMATS, type Format } from "./formats";
import { passportPhoto } from "./insta";
import { nightSvg, type Night } from "./poster-night";
import type { Passport } from "./passport";
import { r2 } from "./rand";
import { record } from "./share";
import { PALETTE, type CardColour } from "./travel/looks";
import { fonts, measure } from "./stamp/glyphs";
import { fit, tileBody, TILE, type StampInput } from "./stamp/render";
import { left, VISA, visaBody, type VisaInput } from "./visa/render";

// Share images: one flat colour, what happened in big words, and the thing itself.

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
export type Poster = { login: string; on: CardColour; title: string; line: string; hero: Hero; sample?: boolean };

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

export function posterSvg(o: Poster | Night, format: Format): string {
  if ("night" in o) return nightSvg(o, format);
  const { w, h } = FORMATS[format], F = frame(format), c = PALETTE[o.on];
  const top = head(o.login, o.sample, c, F), f = fonts;
  const col = F.wide ? F.w * 0.47 : F.w - F.pad * 2, big = F.wide ? 76 : F.story ? 128 : 116;
  const t = block(f.sansHeavy, o.title, col, 3, big, 30, -big * 0.02), l = block(f.sansBold, o.line, col, 3, F.wide ? 27 : 41, 17);
  const th = t.lines.length * t.size * 1.06, lh = l.lines.length * l.size * 1.3;
  const y = F.wide ? Math.max(top.y + 20, F.h / 2 - (th + 26 + lh) / 2) : top.y + (F.story ? 44 : 32);
  const title = say(t.lines, c.ink, F.pad, y, col + 2, t.size), ly = title.y + (F.wide ? 20 : 26);
  const words = top.svg + title.svg + path(c.soft, l.lines.map((s, i) => left(f.sansBold, s, l.size, F.pad, ly + l.size * 0.76 + i * l.size * 1.3)).join(""));
  const from = ly + lh + (F.story ? 60 : 40);
  const art = F.wide ? place(o.hero, F.pad + col + 36, 44, F.w - F.pad - col - 80, F.h - 88) : place(o.hero, 60, from, F.w - 120, (F.story ? F.bottom + 40 : F.h - 60) - from);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${r2(F.w)} ${F.h}"><rect width="${r2(F.w + 1)}" height="${F.h}" fill="${c.bg}"/>${art}${words}</svg>`;
}

export const toPoster = (svg: string) => sharp(Buffer.from(svg)).png({ compressionLevel: 8 }).toBuffer();

// ── what can be on a poster ──
const sentence = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const sealHero = (s: SealInput): Hero => ({ w: SEAL.w, h: SEAL.h, body: sealBody({ ...s, uid: "p", shine: false }) });

export const badgePoster = (login: string, repo: string, seal: SealInput): Poster => ({
  login, on: "black", title: sentence(seal.line), line: `in ${repo}. ${RANKS[seal.rank].name} badge, merged by the people who run it.`, hero: sealHero(seal), sample: isDemo(login),
});

export const careerPoster = (login: string, b: Badge): Poster => {
  const seal = careerSeal(login, b);
  return { login, on: "black", title: b.kind === "top" || b.kind === "landmark" ? `${b.value} ${b.line}` : `${b.value} ${b.label}`, line: `${RANKS[seal.rank].name} badge. ${sentence(b.sentence)}.`, hero: sealHero(seal), sample: isDemo(login) };
};

export const stampPoster = (s: StampInput & { login: string }): Poster => ({
  login: s.login, on: "yellow", title: sentence(FOR[s.kind](s.count)), line: `in ${s.repo}. They stamped my passport for it.`, hero: { w: TILE.w, h: TILE.h, body: tileBody({ ...s, uid: "p" }), card: true, tilt: -4 }, sample: s.sample,
});

export const visaPoster = (v: VisaInput): Poster => ({
  login: v.login, on: "orange", title: `${v.design.classes[v.tier]} at ${v.repo.split("/")[1]}`, line: `${v.activity.length} ${v.activity.length === 1 ? "merge" : "merges"} in ${v.repo}. This visa is drawn from them, so nobody else has it.`, hero: { w: VISA.w, h: VISA.h, body: visaBody({ ...v, uid: "p" }), card: true, tilt: -4 }, sample: v.sample,
});

export async function passportPoster(p: Passport): Promise<Poster> {
  const { login, name } = p.profile;
  return { login, on: "violet", title: name ?? `@${login}`, line: `${record(p)}.`.replace("..", "."), hero: { w: 1080, h: 1290, body: await passportPhoto(login, 130, 66, 780, -6) }, sample: isDemo(login) };
}
