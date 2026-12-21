import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fonts, lineText, measure } from "../stamp/glyphs";
import type { Badge } from "./achievements";

// Achievement badges: a physical render from design/blender/badges.py with
// the holder's real number printed on its blank banner. Text is outlined so
// the SVG looks the same on github.com, LinkedIn and everywhere else.

const DIR = path.join(process.cwd(), "public", "badges");
const cache = new Map<string, string>();

// the banner's face in the 240x280 box (measured with badges.py --probe)
const BANNER = { x0: 26.4, x1: 213.6, y0: 173.4, y1: 216.7 };

export function badgeImagePath(b: Badge, variant: "md" | "lg" = "md") {
  const base = b.earned ? `${b.kind}-${b.level}` : `${b.kind}-bronze`;
  return variant === "lg" ? `/badges/${base}.png` : `/badges/${base}@${b.earned ? "md" : "lock"}.png`;
}

function dataUri(b: Badge) {
  const rel = badgeImagePath(b);
  if (!cache.has(rel)) cache.set(rel, `data:image/png;base64,${readFileSync(path.join(DIR, path.basename(rel))).toString("base64")}`);
  return cache.get(rel)!;
}

function fit(font: Parameters<typeof measure>[0], text: string, size: number, max: number, tracking = 0) {
  let s = size;
  while (s > 6 && measure(font, text, s, tracking) > max) s -= 0.5;
  return s;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Markup in a 240x280 box. */
export function badgeInner(b: Badge, opts: { embed?: boolean; href?: string } = {}) {
  const href = opts.href ?? (opts.embed === false ? badgeImagePath(b) : dataUri(b));
  const w = BANNER.x1 - BANNER.x0 - 16;
  const cx = (BANNER.x0 + BANNER.x1) / 2;
  const ink = b.earned ? "#1a1c2e" : "#8b8d98";
  const vs = fit(fonts.sansHeavy, b.value, 26, w, -0.4);
  const label = b.label.toUpperCase();
  const ls = fit(fonts.sansBold, label, 9.4, w, 1);
  return `<image href="${href}" x="0" y="0" width="240" height="280"/>
  <path d="${lineText(fonts.sansHeavy, b.value, vs, cx, 200.5, -0.4)}" fill="${ink}"/>
  <path d="${lineText(fonts.sansBold, label, ls, cx, 212, 1)}" fill="${b.earned ? "#5b5e70" : "#9fa1ab"}"/>`;
}

export function badgeSvg(b: Badge, opts: { size?: number; title?: string; embed?: boolean } = {}) {
  const size = opts.size ?? 160;
  const title = esc(opts.title ?? `${b.title}: ${b.value} ${b.label}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${size}" height="${Math.round((size * 280) / 240)}" viewBox="0 0 240 280" role="img" aria-label="${title}"><title>${title}</title>${badgeInner(b, { embed: opts.embed })}</svg>`;
}

/** The earned badges side by side, for the top of a README. */
export function badgeShelf(login: string, badges: Badge[]) {
  const row = badges.filter((b) => b.earned).slice(0, 7);
  const BW = 120, GAP = 2;
  const W = Math.max(1, row.length) * (BW + GAP) - GAP;
  const H = Math.round((BW * 280) / 240);
  const items = row.map((b, i) => `<svg x="${i * (BW + GAP)}" y="0" width="${BW}" height="${H}" viewBox="0 0 240 280">${badgeInner(b)}</svg>`).join("");
  const title = esc(`@${login} on Upstream: ${row.map((b) => `${b.value} ${b.label}`).join(", ")}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}"><title>${title}</title>${items}</svg>`;
}
