import "server-only";
import { head, path, type Frame } from "../canvas";
import { compact } from "../passport";
import { r2 } from "../rand";
import { fonts, lineText, measure } from "../stamp/glyphs";
import { fit } from "../stamp/render";
import { left } from "../visa/render";
import { SUN, type CardColour, type Ink } from "./looks";
import { angle, dayOf, daysIn, months, rays, weight, type Activity } from "./ring";
import { num, type Trip } from "./trip";
import { PLANE } from "./world";

// The year card: every day a ray, everything they did in the middle. It is the
// one card that needs no merges, so anybody with a year on GitHub has it.

export type YearOf = Pick<Trip, "login" | "year" | "sample" | "until" | "merges" | "added" | "removed"> & { activity: Activity };

const f = fonts;

/** The sun itself. R: as far as the busiest day reaches. */
function sun(t: YearOf, c: Ink, colour: CardColour, cx: number, cy: number, R: number) {
  const { days, total } = t.activity, n = daysIn(t.year), today = dayOf(t.until), long = rays(days);
  const base = R * 0.6, slot = (base * Math.PI * 2) / n, w = slot * 0.74, orbit = base - R * 0.036, letters = base - R * 0.095;
  const at = (a: number, r: number) => `${r2(cx + Math.sin(a) * r)} ${r2(cy - Math.cos(a) * r)}`;
  let lit = "", quiet = "", ahead = "";
  for (let i = 0; i < n; i++) {
    const a = angle(i, n), k = long[i] ?? 0;
    if (k) lit += `M${at(a, base)}L${at(a, base + (R - base) * k)}`;
    else if (i <= today) quiet += `M${at(a, base)}h0`;
    else ahead += `M${at(a, base)}h0`;
  }
  const { stops, glow } = SUN[colour], end = angle(Math.min(today, n - 1), n), deg = (end * 180) / Math.PI;
  const wide = r2(w * weight(t.activity.active, n));
  const ray = `d="${lit}" fill="none" stroke="url(#sun)" stroke-width="${wide}" stroke-linecap="round"`;
  // on dark the rays give off light; on colour they stand up and throw a shadow, like the other cards' photos
  const under = glow
    ? `<g filter="url(#soft)" opacity=".62"><path ${ray}/></g>`
    : `<g filter="url(#soft)" opacity=".3" transform="translate(${r2(R * 0.02)} ${r2(R * 0.034)})"><path d="${lit}" fill="none" stroke="#000" stroke-width="${wide}" stroke-linecap="round"/></g>`;
  const label = total === 1 ? "contribution" : "contributions";
  // the number may be as wide as the circle is at the height it sits
  const big = fit(f.wide, num(total), letters * 1.62, R * 0.385, 20, -R * 0.013), track = -big.size * 0.035;
  const mid = cy + big.size * 0.3 - R * 0.045, word = R * 0.088, drop = total > 999 ? 1.55 : 1.4; // clear of the comma's tail
  return `<defs>
    <radialGradient id="sun" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r2(R)}">${stops.map((s, i) => `<stop offset="${r2((base + ((R - base) * i) / (stops.length - 1)) / R)}" stop-color="${s}"/>`).join("")}</radialGradient>
    <radialGradient id="halo"><stop offset=".2" stop-color="${stops[1]}" stop-opacity="0"/><stop offset=".36" stop-color="${stops[1]}" stop-opacity=".4"/><stop offset="1" stop-color="${stops[1]}" stop-opacity="0"/></radialGradient>
    <filter id="soft" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="${r2(R * (glow ? 0.034 : 0.016))}"/></filter></defs>
    ${glow ? `<circle cx="${cx}" cy="${r2(cy)}" r="${r2(R * 1.75)}" fill="url(#halo)"/>` : ""}${under}<path ${ray}/>
    <path d="${quiet}" stroke="${c.ink}" stroke-opacity=".42" stroke-width="${r2(w * 0.9)}" stroke-linecap="round"/><path d="${ahead}" stroke="${c.ink}" stroke-opacity=".16" stroke-width="${r2(w * 0.7)}" stroke-linecap="round"/>
    <path d="M${at(0, orbit)}A${r2(orbit)} ${r2(orbit)} 0 ${end > Math.PI ? 1 : 0} 1 ${at(Math.max(0.001, end - 0.075), orbit)}" fill="none" stroke="${c.accent}" stroke-width="${r2(R * 0.0062)}" stroke-dasharray="${r2(R * 0.001)} ${r2(R * 0.0165)}" stroke-linecap="round"/>
    <path transform="translate(${at(end, orbit)}) rotate(${r2(deg)}) scale(${r2(R * 0.0028)})" fill="${c.accent}" d="${PLANE}"/>
    ${path(c.soft, months(t.year).map(({ letter, at: a }) => lineText(f.sansHeavy, letter, R * 0.05, cx + Math.sin(a) * letters, cy - Math.cos(a) * letters + R * 0.018)).join(""))}
    ${path(c.ink, lineText(f.wide, big.text, big.size, cx, mid, track))}
    ${path(c.ink, lineText(f.sansHeavy, label, word, cx, mid + word * drop, -word * 0.02))}
    ${path(c.soft, lineText(f.sansBold, `in ${t.year}`, word * 0.72, cx, mid + word * (drop + 1.04)))}`;
}

const short = (n: number) => (n < 1_000_000 ? num(n) : compact(n));

/** The three facts worth saying, biggest claim first. Nothing is shown as a zero. */
export function facts(t: YearOf): [string, string][] {
  const { commits, active, streak } = t.activity, lines = t.added + t.removed;
  const all: [number, string, string][] = [
    [commits, "commit", "commits"],
    [t.merges, "pull request merged", "pull requests merged"],
    // the lines in those pull requests: GitHub has no count for the rest
    [lines, "line changed", "lines changed"],
    [active, "active day", "active days"],
    [streak > 1 ? streak : 0, "day in a row", "days in a row"],
  ];
  return all.filter(([n]) => n > 0).slice(0, 3).map(([n, one, more]) => [short(n), n === 1 ? one : more]);
}

/** Facts one under another, all one size, the numbers in the accent. Returns their height too. */
function ledger(rows: [string, string][], c: Ink, x: number, w: number, max: number) {
  const tr = -0.022, gap = 0.26;
  let size = max;
  const width = ([n, l]: [string, string], s: number) => measure(f.sansHeavy, n, s, s * tr) + s * gap + measure(f.sansHeavy, l, s, s * tr);
  while (size > 16 && rows.some((r) => width(r, size) > w)) size -= 1;
  const step = size * 1.1, h = size * 0.74 + (rows.length - 1) * step;
  const draw = (y: number) => rows.map(([n, l], i) => {
    const b = y + size * 0.74 + i * step;
    return path(c.accent, left(f.sansHeavy, n, size, x, b, size * tr)) + path(c.ink, left(f.sansHeavy, l, size, x + measure(f.sansHeavy, n, size, size * tr) + size * gap, b, size * tr));
  }).join("");
  return { h, draw };
}

/** Wide pictures have height to spare: each number over its words. */
function stack(rows: [string, string][], c: Ink, F: Frame, w: number) {
  const step = 134, top = F.h / 2 - (rows.length * step - 24) / 2 + 6;
  let size = 80;
  while (size > 30 && rows.some(([n]) => measure(f.wide, n, size, -size * 0.035) > w)) size -= 1;
  return rows.map(([n, l], i) => {
    const y = top + i * step, word = fit(f.sansHeavy, l, w, 32, 16, -0.6);
    return path(c.accent, left(f.wide, n, size, F.pad - size * 0.04, y + 60, -size * 0.035)) + path(c.ink, left(f.sansHeavy, word.text, word.size, F.pad, y + 104, -0.6));
  }).join("");
}

export function yearCard(t: YearOf, c: Ink, colour: CardColour, F: Frame): string {
  const h = head(t.login, t.sample, c, F), rows = facts(t);
  if (F.wide) {
    const R = 282, cx = F.w - F.pad - R + 14;
    return h.svg + sun(t, c, colour, cx, F.h / 2, R) + stack(rows, c, F, cx - R - F.pad - 24);
  }
  const l = ledger(rows, c, F.pad, F.w - F.pad * 2, F.story ? 94 : 80), top = F.bottom - l.h;
  // the sun takes all the room between the name and the facts
  const from = h.y + (F.story ? 30 : 22), to = top - (F.story ? 64 : 48), R = Math.min(F.w / 2 - 34, (to - from) / 2);
  return h.svg + sun(t, c, colour, F.w / 2, (from + to) / 2, R) + l.draw(top);
}
