import "server-only";
import { head, path, type Frame } from "../canvas";
import { mix } from "../design/schema";
import { compact } from "../passport";
import { r2 } from "../rand";
import { fonts, lineText, measure } from "../stamp/glyphs";
import { fit } from "../stamp/render";
import { left } from "../visa/render";
import { BULB, LIGHTS, SUN, type Ink, type Sun, type SunInk } from "./looks";
import { angle, dayOf, daysIn, months, clearing, DIAL, heatMap, rays, shade, SHADES, weight, type Activity } from "./ring";
import { num, type Trip } from "./trip";
import { PLANE } from "./world";

// The year card: every day a ray, everything they did in the middle. It is the
// one card that needs no merges, so anybody with a year on GitHub has it.

export type YearOf = Pick<Trip, "login" | "year" | "sample" | "until" | "merges" | "landed" | "added" | "removed"> & { activity: Activity };

const f = fonts;

/** The sun itself. R: as far as the busiest day reaches. */
function sun(t: YearOf, c: SunInk, cx: number, cy: number, R: number) {
  const { days, total, active } = t.activity, n = daysIn(t.year), today = Math.min(dayOf(t.until), n - 1), long = rays(days);
  const { disc, letters, orbit, base } = DIAL, end = angle(today, n), half = (Math.PI / n) * 0.78 * weight(active, n);
  const at = (a: number, r: number) => `${r2(cx + Math.sin(a) * r * R)} ${r2(cy - Math.cos(a) * r * R)}`;
  let lit = "", quiet = "", ahead = "";
  for (let i = 0; i < n; i++) {
    const a = angle(i, n), k = long[i] ?? 0, tip = base + (1 - base) * k;
    // a ray widens as it goes out, like the ones on old travel posters
    if (k) lit += `M${at(a - half, base)}L${at(a - half, tip)}L${at(a + half, tip)}L${at(a + half, base)}Z`;
    else if (i <= today) quiet += `M${at(a, base)}h0`;
    else ahead += `M${at(a, base)}h0`;
  }
  const dot = R * base * (Math.PI / n), edge = (i: number) => r2(base + ((1 - base) * i) / c.bands.length);
  const bands = c.bands.map((s, i) => `<stop offset="${edge(i)}" stop-color="${s}"/><stop offset="${edge(i + 1)}" stop-color="${s}"/>`).join("");
  // the number may be as wide as the sun is at the height it sits
  const big = fit(f.wide, num(total), disc * R * 1.72, R * 0.37, 20, -R * 0.013), track = -big.size * 0.035;
  const mid = cy + big.size * 0.3 - R * 0.05, word = R * 0.082, drop = total > 999 ? 1.55 : 1.42; // clear of the comma's tail
  return `<defs><radialGradient id="sun" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${r2(cy)}" r="${r2(R)}">${bands}</radialGradient>
    ${c.glow ? `<radialGradient id="halo"><stop offset=".25" stop-color="${c.glow}" stop-opacity=".34"/><stop offset=".6" stop-color="${c.glow}" stop-opacity=".1"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>` : ""}</defs>
    ${c.glow ? `<circle cx="${cx}" cy="${r2(cy)}" r="${r2(R * 1.7)}" fill="url(#halo)"/>` : ""}
    <path d="${lit}" fill="url(#sun)"/>
    <path d="${quiet}" stroke="${c.ink}" stroke-opacity=".45" stroke-width="${r2(dot * 1.3)}" stroke-linecap="round"/><path d="${ahead}" stroke="${c.ink}" stroke-opacity=".2" stroke-width="${r2(dot)}" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${r2(cy)}" r="${r2(disc * R)}" fill="${c.disc}"${c.glow ? ` stroke="${c.bands[0]}" stroke-width="${r2(R * 0.008)}"` : ""}/>
    <path d="M${at(0, orbit)}A${r2(orbit * R)} ${r2(orbit * R)} 0 ${end > Math.PI ? 1 : 0} 1 ${at(Math.max(0.001, end - 0.075), orbit)}" fill="none" stroke="${c.ink}" stroke-opacity=".7" stroke-width="${r2(R * 0.0055)}" stroke-dasharray="${r2(R * 0.001)} ${r2(R * 0.0165)}" stroke-linecap="round"/>
    ${[...new Set(t.landed.map((l) => l.day))].map((d) => `<circle cx="${at(angle(d, n), orbit).split(" ")[0]}" cy="${at(angle(d, n), orbit).split(" ")[1]}" r="${r2(R * 0.0125)}" fill="${c.accent}" stroke="${c.bg}" stroke-width="${r2(R * 0.005)}"/>`).join("")}
    <path transform="translate(${at(end, orbit)}) rotate(${r2((end * 180) / Math.PI)}) scale(${r2(R * 0.0031)})" fill="${c.ink}" stroke="${c.bg}" stroke-width="3" paint-order="stroke" d="${PLANE}"/>
    ${path(c.soft, months(t.year).map(({ letter, at: a }) => lineText(f.sansHeavy, letter, R * 0.046, cx + Math.sin(a) * letters * R, cy - Math.cos(a) * letters * R + R * 0.016)).join(""))}
    ${path(c.on, lineText(f.wide, big.text, big.size, cx, mid, track) + lineText(f.sansHeavy, total === 1 ? "contribution" : "contributions", word, cx, mid + word * drop, -word * 0.02) + lineText(f.sansHeavy, `in ${t.year}`, word * 0.72, cx, mid + word * (drop + 1.02)))}`;
}

/** Their contribution graph, laid flat behind everything. `quiet`: boxes with words in them. */
function heat(t: YearOf, c: SunInk, F: Frame, sun: { x: number; y: number; R: number }, quiet: [number, number, number, number][]) {
  const { size, cells } = heatMap(t.year, F.w, F.h), long = rays(t.activity.days), s = size * 0.84, byInk = new Map<string, string>(), bulbs = new Map<string, string>();
  let glow = "";
  for (const { x, y, day } of cells) {
    const mx = x + size / 2, my = y + size / 2, worded = quiet.some(([l, u, r, b]) => mx > l && mx < r && my > u && my < b);
    const calm = Math.min(clearing(Math.hypot(mx - sun.x, my - sun.y) / sun.R), worded ? 0.34 : 1), busy = shade(long[day] ?? 0);
    // near the sun and under words the lights are off, and the squares stay green
    const bulb = busy && calm > 0.5 ? c.lights?.[day % LIGHTS] : undefined, ink = mix(c.bg, bulb ?? c.heat, (bulb ? BULB : SHADES)[busy] * calm);
    // bulbs go on top of the light they throw, so they stay sharp
    if (bulb) glow += `<circle cx="${r2(mx)}" cy="${r2(my)}" r="${r2(size * (0.8 + busy * 0.12))}" fill="url(#bulb${day % LIGHTS})" fill-opacity="${r2((calm * busy) / 4)}"/>`;
    const on = bulb ? bulbs : byInk;
    on.set(ink, `${on.get(ink) ?? ""}M${r2(x + size * 0.08 + s * 0.2)} ${r2(y + size * 0.08)}h${r2(s * 0.6)}q${r2(s * 0.2)} 0 ${r2(s * 0.2)} ${r2(s * 0.2)}v${r2(s * 0.6)}q0 ${r2(s * 0.2)} ${r2(-s * 0.2)} ${r2(s * 0.2)}h${r2(-s * 0.6)}q${r2(-s * 0.2)} 0 ${r2(-s * 0.2)} ${r2(-s * 0.2)}v${r2(-s * 0.6)}q0 ${r2(-s * 0.2)} ${r2(s * 0.2)} ${r2(-s * 0.2)}Z`);
  }
  const draw = (inks: Map<string, string>) => [...inks].map(([ink, d]) => path(ink, d)).join("");
  const light = glow && c.lights!.map((l, i) => `<radialGradient id="bulb${i}"><stop offset=".3" stop-color="${l}" stop-opacity=".42"/><stop offset="1" stop-color="${l}" stop-opacity="0"/></radialGradient>`).join("");
  return draw(byInk) + (glow && `<defs>${light}</defs>${glow}`) + draw(bulbs);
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

export function yearCard(t: YearOf, which: Sun, F: Frame): string {
  const c = SUN[which], h = head(t.login, t.sample, c, F), rows = facts(t);
  if (F.wide) {
    const R = 282, cx = F.w - F.pad - R + 14;
    return heat(t, c, F, { x: cx, y: F.h / 2, R }, [[0, 0, cx - R, F.h]]) + sun(t, c, cx, F.h / 2, R) + h.svg + stack(rows, c, F, cx - R - F.pad - 24);
  }
  const l = ledger(rows, c, F.pad, F.w - F.pad * 2, F.story ? 94 : 80), top = F.bottom - l.h;
  // the sun takes all the room between the name and the facts
  const from = h.y + (F.story ? 30 : 22), to = top - (F.story ? 64 : 48), R = Math.min(F.w / 2 - 34, (to - from) / 2);
  const cy = (from + to) / 2;
  return heat(t, c, F, { x: F.w / 2, y: cy, R }, [[0, F.top - 40, F.w, F.top + 70], [0, top - 34, F.w, F.bottom + 40]]) + sun(t, c, F.w / 2, cy, R) + h.svg + l.draw(top);
}
