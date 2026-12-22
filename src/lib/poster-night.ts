import "server-only";
import { appUrl, BRAND } from "./config";
import { mix } from "./design/schema";
import { FORMATS, type Format } from "./formats";
import { block, place, svgDoc, type Hero } from "./poster";
import { hash, r2, rng } from "./rand";
import { fonts, measure } from "./stamp/glyphs";
import { fit } from "./stamp/render";
import { left } from "./visa/render";

// The trip's own pictures (ticket, postcard, globe, ID): the printed thing in
// front of a contribution graph at night, in the project's inks.

export type Night = { login: string; night: true; inks: [string, string]; seed: string; title: string; line: string; hero: Hero; sample?: boolean; kicker?: string; path?: string };

/** The same ink with the light turned up, so a dark cover still glows. */
const lit = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), k = 205 / Math.max(60, ...c);
  return `#${c.map((v) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0")).join("")}`;
};

/** A contribution graph at night in the project's own inks, lit behind the hero and quiet under the words. */
function backdrop(w: number, h: number, inks: [string, string], seed: string, sun: { x: number; y: number; r: number }) {
  const [a, b] = inks;
  const base = "#0a0c11", bright = lit(a), other = lit(b);
  const r = rng(hash(seed));
  const cols = 14, step = w / cols, size = step * 0.86;
  let tiles = "";
  for (let y = (h % step) / 2 - step; y < h; y += step) for (let i = 0; i < cols; i++) {
    const x = i * step + (step - size) / 2, cy = y + step / 2;
    // words sit under the hero, or beside it on wide layouts, so the grid dims towards them
    const room = w > h * 1.2 ? 1.1 - Math.abs(x + step / 2 - sun.x) / (w * 0.36) : (h * 0.8 - cy) / (h * 0.32);
    const calm = Math.max(0, Math.min(1, room));
    const on = r() < 0.34, level = 0.18 + r() * 0.62, ink = r() < 0.3 ? other : bright;
    tiles += `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(size)}" height="${r2(size)}" rx="${r2(size * 0.18)}" fill="${on ? ink : "#ffffff"}" opacity="${r2(on ? level * (0.1 + 0.9 * calm) : 0.022 + 0.022 * calm)}"/>`;
  }
  return `<defs><radialGradient id="bs"><stop offset="0" stop-color="${bright}" stop-opacity=".5"/><stop offset="1" stop-color="${base}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${w}" height="${h}" fill="${base}"/>${tiles}<circle cx="${sun.x}" cy="${sun.y}" r="${sun.r * 1.7}" fill="url(#bs)"/>`;
}

const host = () => {
  const h = new URL(appUrl()).host;
  return /^localhost/.test(h) ? BRAND.toLowerCase() : h;
};

const mark = (x: number, y: number, s: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(${s / 32})" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="14" stroke-width="2.4"/><circle cx="16" cy="16" r="10.5" stroke-width="1" stroke-dasharray=".1 2.6"/><path d="M16 22V10m0 0l-5 5m5-5l5 5" stroke-width="2.6"/></g>`;

export function nightSvg(o: Night, format: Format): string {
  const { w, h } = FORMATS[format];
  const f = fonts, cream = "#fff9ee", soft = mix(mix(o.inks[0], "#ffffff", 0.75), "#ffffff", 0.25);
  const check = o.sample ? "Sample, made-up projects" : "Checked against GitHub";
  const where = `${host()}${o.path ?? `/@${o.login}`}`;

  if (w > h) {
    const u = h / 627, pad = 68 * u, col = w * 0.47;
    const t = block(f.sansHeavy, o.title, col, 3, 76 * u, 34 * u, -1.2 * u), l = block(f.sansBold, o.line, col, 2, 28 * u, 17 * u);
    const lh = t.size * 1, blockH = t.lines.length * lh + 24 * u + l.lines.length * l.size * 1.3;
    const both = `${where}   ${check}`, foot = fit(f.sansBold, measure(f.sansBold, both, 15 * u) > col ? where : both, col, 18 * u, 13 * u);
    const y = h * 0.51 - blockH / 2 + t.size * 0.78;
    const heroX = pad + col + 30 * u, heroW = w - heroX - 44 * u;
    return svgDoc(w, h, `${backdrop(w, h, o.inks, o.seed, { x: heroX + heroW / 2, y: h * 0.5, r: h * 0.36 })}
      ${mark(pad, pad - 16 * u, 40 * u, cream)}<path fill="${cream}" d="${left(f.sansHeavy, o.kicker ?? BRAND, 25 * u, pad + 54 * u, pad + 13 * u)}"/>
      <path fill="${cream}" d="${t.lines.map((s, i) => left(f.sansHeavy, s, t.size, pad, y + i * lh, -1.2 * u)).join("")}"/>
      <path fill="${soft}" d="${l.lines.map((s, i) => left(f.sansBold, s, l.size, pad + 2, y + t.lines.length * lh - t.size * 0.26 + 24 * u + i * l.size * 1.3)).join("")}"/>
      <path fill="${soft}" d="${left(f.sansBold, foot.text, foot.size, pad + 2, h - pad + 14 * u)}"/>
      ${place(o.hero, heroX, h * 0.075, heroW, h * 0.85)}`);
  }

  // the address gets the whole bottom line: with a long name it needs it
  const story = format === "story", foot = fit(f.sansBold, where, w - 168, 30, 18);
  const pad = 84, top = story ? 268 : 84, bottom = story ? 1560 : h - 88;
  const t = block(f.sansHeavy, o.title, w - pad * 2, 2, story ? 104 : 100, 46, -2), l = block(f.sansBold, o.line, w - pad * 2, 2, 41, 24);
  const footY = bottom, lineY = footY - 78 - (l.lines.length - 1) * l.size * 1.28, titleY = lineY - l.size - 46 - (t.lines.length - 1) * t.size * 0.98;
  const heroTop = top + 76, heroBottom = titleY - t.size * 0.8 - 44;
  return svgDoc(w, h, `${backdrop(w, h, o.inks, o.seed, { x: w / 2, y: (heroTop + heroBottom) / 2, r: w * 0.43 })}
    ${mark(pad, top - 34, 52, cream)}<path fill="${cream}" d="${left(f.sansHeavy, o.kicker ?? BRAND, 33, pad + 70, top + 4)}"/>
    ${place(o.hero, pad - 24, heroTop, w - pad * 2 + 48, heroBottom - heroTop)}
    <path fill="${cream}" d="${t.lines.map((s, i) => left(f.sansHeavy, s, t.size, pad - 3, titleY + i * t.size * 0.98, -2)).join("")}"/>
    <path fill="${soft}" d="${l.lines.map((s, i) => left(f.sansBold, s, l.size, pad, lineY + i * l.size * 1.28)).join("")}"/>
    <path fill="${soft}" d="${left(f.sansBold, foot.text, foot.size, pad, footY)}"/><path fill="${soft}" d="${left(f.sansBold, check, 27, w - pad - measure(f.sansBold, check, 27), top + 2)}"/>`);
}

