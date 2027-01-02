import "server-only";
import { coverStyle } from "../cover";
import { mix } from "../design/schema";
import { getDesign } from "../design/store";
import { nested, svgDoc, wrap, type Hero } from "../poster";
import type { Night } from "../poster-night";
import { compact } from "../passport";
import { hash, r2, rng } from "../rand";
import { rosette } from "../stamp/crest";
import { fonts, lineText, measure } from "../stamp/glyphs";
import { esc, fit } from "../stamp/render";
import { scenery } from "../visa/motifs";
import { left } from "../visa/render";
import { emblem } from "./emblems";
import { dayMonth, many, MONTHS, num, tripPath, type Trip } from "./trip";
import { along, buildWorld, facing, GRID, outline, PLANE, toLatLon, type V3 } from "./world";

// The printed things a trip leaves behind: ticket, postcard, globe, ID card.
// Each is one SVG, shown in the story and reused on the share images.

export const PIECES = ["ticket", "postcard", "globe", "id"] as const;
export type Piece = (typeof PIECES)[number];
export const isPiece = (s: string): s is Piece => (PIECES as readonly string[]).includes(s);

const path = (pts: [number, number][], cx: number, cy: number, R: number, close = true) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${r2(cx + x * R)} ${r2(cy + y * R)}`).join("") + (close ? "Z" : "");

/** The whole route on one side of the planet. */
export function globeBody(t: Trip, cx: number, cy: number, R: number, id: string, labels = true): string {
  const world = buildWorld(t.stops, t.login);
  const mid = world.islands.reduce<V3>((s, i) => [s[0] + i.pos[0], s[1] + i.pos[1], s[2] + i.pos[2]], [0, 0, 0]);
  const l = Math.hypot(...mid);
  const c = l > 0.2 ? toLatLon([mid[0] / l, mid[1] / l, mid[2] / l]) : world.islands[0];
  const turn = facing(c.lat * 0.6 + 8, c.lon);
  const run = (pts: V3[]) => {
    let d = "", pen = false;
    for (const p of pts) {
      const [x, y, z] = turn(p);
      if (z > 0) { d += `${pen ? "L" : "M"}${r2(cx + x * R)} ${r2(cy - y * R)}`; pen = true; } else pen = false;
    }
    return d;
  };
  const land = (o: { coast: V3[]; shelf: V3[]; high: V3[]; stop: Trip["stops"][number] | null }) => {
    const a = outline(o.shelf, turn), b = outline(o.coast, turn), h = outline(o.high, turn);
    if (!a || !b || !h) return "";
    const fill = o.stop ? o.stop.inks[0] : "#7f8bd0";
    return o.stop
      ? `<path d="${path(a, cx, cy, R)}" fill="#fff" opacity=".12"/><path d="${path(b, cx, cy, R)}" fill="${mix(fill, "#ffffff", 0.16)}" stroke="#fff6e6" stroke-width="${r2(R * 0.007)}"/><path d="${path(h, cx, cy, R)}" fill="none" stroke="#fff6e6" stroke-width="${r2(R * 0.004)}" opacity=".6"/>`
      : `<path d="${path(b, cx, cy, R)}" fill="${fill}" opacity=".32"/>`;
  };
  let route = "";
  world.islands.slice(1).forEach((b, i) => {
    let pen = false;
    for (let k = 0; k <= 40; k++) {
      const { p, h } = along(world.islands[i].pos, b.pos, k / 40);
      const [x, y, z] = turn(p);
      if (z > 0 || Math.hypot(x, y) * h > 1) { route += `${pen ? "L" : "M"}${r2(cx + x * h * R)} ${r2(cy - y * h * R)}`; pen = true; } else pen = false;
    }
  });
  const pins = world.islands.map((o) => {
    const [x, y, z] = turn(o.pos);
    if (z < 0.12) return "";
    const px = cx + x * R, py = cy - y * R, s = R * 0.066;
    const w = fit(fonts.heavy, o.stop!.name.toUpperCase(), R * 0.62, s * 1.5, s * 0.9, 0.3);
    const ly = py + R * (o.size * 0.0175 * 1.15) + s * 1.35;
    return `<circle cx="${r2(px)}" cy="${r2(py)}" r="${r2(R * 0.022)}" fill="#fff6e6"/>${labels ? `<path d="${lineText(fonts.heavy, w.text, w.size, px, ly, 0.3)}" fill="#fff6e6" stroke="#0b1440" stroke-width="${r2(R * 0.022)}" stroke-linejoin="round" paint-order="stroke"/>` : ""}`;
  }).join("");
  return `<defs><radialGradient id="${id}o" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#3a63d8"/><stop offset=".55" stop-color="#1d3596"/><stop offset="1" stop-color="#0c1650"/></radialGradient>
    <radialGradient id="${id}a"><stop offset=".8" stop-color="#9db8ff" stop-opacity=".55"/><stop offset="1" stop-color="#9db8ff" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${cx}" cy="${cy}" r="${r2(R * 1.17)}" fill="url(#${id}a)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}o)"/>
    <path d="${GRID.map(run).join("")}" fill="none" stroke="#c9d6ff" stroke-width="${r2(R * 0.0035)}" opacity=".32"/>
    ${world.islets.map(land).join("")}${world.islands.map(land).join("")}
    <path d="${route}" fill="none" stroke="#ffd778" stroke-width="${r2(R * 0.014)}" stroke-dasharray="${r2(R * 0.001)} ${r2(R * 0.034)}" stroke-linecap="round"/>${pins}
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#c9d6ff" stroke-width="${r2(R * 0.006)}" opacity=".5"/>`;
}

const TICKET = { w: 760, h: 1160 };
function ticketBody(t: Trip): string {
  const f = fonts, ink = "#12152e", soft = "#4b5070", { cloth } = coverStyle(t.login), W = TICKET.w, H = TICKET.h, cut = 868;
  const name = fit(f.heavy, t.name.toUpperCase(), 640, 62, 26, 0.5);
  const type = fit(f.heavy, t.type.name.toUpperCase(), 640, 58, 28, 0.5);
  const cells: [string, string][] = [
    [num(t.merges), t.merges === 1 ? "merge" : "merges"], [String(t.stops.length), t.stops.length === 1 ? "project" : "projects"],
    [compact(t.added + t.removed), "lines changed"], [MONTHS[t.busiest].slice(0, 3).toUpperCase(), "busiest month"],
  ];
  const r = rng(hash(t.login));
  let bars = "";
  for (let x = 60; x < 700; ) { const w = 2 + Math.floor(r() * 4) * 2.2; bars += `M${r2(x)} 1056h${r2(w)}v54h${r2(-w)}Z`; x += w + 3 + Math.floor(r() * 3) * 2.4; }
  const plane = (x: number, y: number, s: number, c: string) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="${PLANE}"/>`;
  return `<defs><clipPath id="tk"><path d="M34 0H${W - 34}Q${W} 0 ${W} 34V${cut - 26}a26 26 0 0 0 0 52V${H - 34}Q${W} ${H} ${W - 34} ${H}H34Q0 ${H} 0 ${H - 34}V${cut + 26}a26 26 0 0 0 0 -52V34Q0 0 34 0Z"/></clipPath>
    <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfbff"/><stop offset="1" stop-color="#eef3f8"/></linearGradient></defs>
  <g clip-path="url(#tk)"><rect width="${W}" height="${H}" fill="url(#tg)"/>
    <rect width="${W}" height="118" fill="${cloth}"/><path fill="#fff9ee" d="${left(f.sansHeavy, "Travel Back", 46, 60, 76, -1)}${left(f.sansHeavy, String(t.year), 46, W - 60 - measure(f.sansHeavy, String(t.year), 46), 76)}"/>
    <path fill="${soft}" d="${left(f.sansBold, "Passenger", 20, 60, 166)}${left(f.sansBold, "Passport", 20, 520, 166)}"/>
    <path fill="${ink}" d="${left(f.heavy, name.text, Math.min(name.size, 52), 60, 214, 0.5)}"/><path fill="${ink}" d="${measure(f.heavy, name.text, Math.min(name.size, 52), 0.5) < 440 ? left(f.heavy, t.number, 40, 520, 212, 0.5) : ""}"/>
    <svg x="0" y="238" width="${W}" height="356" viewBox="0 0 ${W} 356"><rect width="${W}" height="356" fill="#0d1440"/>${Array.from({ length: 60 }, () => `<circle cx="${r2(r() * W)}" cy="${r2(r() * 356)}" r="${r2(0.6 + r() * 1.5)}" fill="#fff" fill-opacity="${r2(0.25 + r() * 0.6)}"/>`).join("")}${globeBody(t, W / 2, 236, 206, "tw")}</svg>
    ${cells.map(([v, l], i) => { const x = 60 + (i % 4) * 165; return `<path fill="${ink}" d="${left(f.heavy, v, fit(f.heavy, v, 148, 72, 40).size, x, 684)}"/><path fill="${soft}" d="${left(f.sansBold, l, 19, x, 714)}"/>`; }).join("")}
    <path fill="${soft}" d="${left(f.sansBold, "Travels as", 20, 60, 772)}"/><path fill="${cloth}" d="${left(f.heavy, type.text, type.size, 60, 826, 0.5)}"/>
    <path d="M44 ${cut}H${W - 44}" stroke="#9aa0bd" stroke-width="3" stroke-dasharray="1 11" stroke-linecap="round"/>
    <path fill="${ink}" d="${left(f.heavy, "JAN", 92, 60, 984)}${left(f.heavy, MONTHS[new Date(t.until).getUTCMonth()].slice(0, 3).toUpperCase(), 92, W - 60 - measure(f.heavy, MONTHS[new Date(t.until).getUTCMonth()].slice(0, 3).toUpperCase(), 92), 984)}"/>
    <path d="M222 952H${W - 236}" stroke="${cloth}" stroke-width="4" stroke-dasharray=".1 13" stroke-linecap="round"/>${plane(W / 2, 952, 2.1, cloth)}
    <path fill="${soft}" d="${lineText(f.sansBold, `First merge ${dayMonth(t.first.date)}`, 20, W / 2, 1006)}"/>
    <path fill="${ink}" d="${bars}"/>
  </g>`;
}

const CARD = { w: 1050, h: 700 };
async function postcardBody(t: Trip): Promise<string> {
  const s = t.landmark, d = await getDesign(s.repo, ""), [a, b] = s.inks, f = fonts;
  const act = t.months.flatMap((n, i) => Array.from({ length: n }, (_, k) => ({ at: new Date(Date.UTC(t.year, i, 2 + ((k * 7) % 26))).toISOString(), size: 60 + ((k * 91) % 300) })));
  const lines = scenery(d.motif, s.repo, act, { x: -20, y: 250, w: 1090, h: 440 });
  const inside = scenery(d.motif, s.repo, act, { x: 0, y: 170, w: 1050, h: 360 });
  const big = fit(f.heavy, s.name.toUpperCase(), 930, 330, 70, 2);
  const base = 372 + big.size * 0.36, word = lineText(f.heavy, big.text, big.size, 525, base, 2);
  const sky = mix(b, "#ffffff", 0.72), warm = mix(a, "#fff3df", 0.7), dark = mix(a, "#05061a", 0.55);
  const foot = `${s.owner}/${s.name}`;
  return `<defs><linearGradient id="ps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(b, "#ffffff", 0.3)}"/><stop offset=".5" stop-color="${sky}"/><stop offset=".78" stop-color="${warm}"/><stop offset="1" stop-color="${mix(a, "#ffffff", 0.3)}"/></linearGradient>
    <linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(a, "#ffffff", 0.22)}"/><stop offset="1" stop-color="${mix(a, "#05061a", 0.1)}"/></linearGradient><clipPath id="pw"><path d="${word}"/></clipPath></defs>
  <rect width="1050" height="700" fill="#fffaf0"/><svg x="26" y="26" width="998" height="648" viewBox="26 26 998 648">
    <rect width="1050" height="700" fill="url(#ps)"/><circle cx="800" cy="238" r="150" fill="#fff8e4" opacity=".85"/><path d="${rosette(s.repo, 800, 238, 214, 10)}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6"/>
    ${lines.map((l) => `<path d="${l.d}" fill="${l.fill ? mix(l.tone ? b : a, "#ffffff", 0.42) : "none"}" fill-opacity=".5" stroke="${l.tone ? b : a}" stroke-width="${l.width * 1.1}" opacity=".62"/>`).join("")}
    <path d="${word}" transform="translate(12 14)" fill="${dark}"/><path d="${word}" transform="translate(6 7)" fill="${dark}"/><path d="${word}" fill="url(#pl)" stroke="#fffaf0" stroke-width="9" stroke-linejoin="round" paint-order="stroke"/>
    <g clip-path="url(#pw)">${inside.map((l) => `<path d="${l.d}" fill="none" stroke="#fffaf0" stroke-width="${l.width * 1.5}" opacity="${l.tone ? 0.62 : 0.34}"/>`).join("")}</g>
    <path d="${left(f.sansHeavy, "Greetings from", 54, 74, 116, -1)}" fill="${dark}"/>
    <rect y="610" width="1050" height="80" fill="${dark}"/><path fill="#fffaf0" d="${left(f.sansBold, fit(f.sansBold, foot, 560, 27, 15).text, fit(f.sansBold, foot, 560, 27, 15).size, 74, 652)}"/>${s.stars ? `<path fill="#fffaf0" d="${left(f.sansBold, `${compact(s.stars)} stars`, 27, 976 - measure(f.sansBold, `${compact(s.stars)} stars`, 27), 652)}"/>` : ""}
  </svg>`;
}

const ID = { w: 710, h: 1000 };
function idBody(t: Trip): string {
  const { cloth, deep, foil } = coverStyle(t.login), f = fonts, key = t.login.toLowerCase(), g = "url(#if)";
  const words = t.type.name.toUpperCase().split(" "), last = words.pop()!, first = words.join(" ");
  const a = fit(f.heavy, first, 560, 116, 40, 1), b = fit(f.heavy, last, 560, 196, 60, 1);
  // as few lines as fit, then as even as they go
  let rows = wrap(f.sansBold, t.type.line, 34, 540);
  for (let w = 520; w > 200; w -= 20) { const r = wrap(f.sansBold, t.type.line, 34, w); if (r.length > rows.length) break; rows = r; }
  const top = t.bags[0], facts = [`${many(t.merges, "merge")} in ${t.year}`, top.did];
  return `<defs><linearGradient id="if" gradientUnits="userSpaceOnUse" x1="40" y1="60" x2="660" y2="900">${foil.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="ie" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="190" y2="200">${foil.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join("")}</linearGradient>
    <radialGradient id="ib" cx=".5" cy=".28" r=".9"><stop offset="0" stop-color="${mix(cloth, "#ffffff", 0.2)}"/><stop offset=".6" stop-color="${cloth}"/><stop offset="1" stop-color="${deep}"/></radialGradient><clipPath id="ic"><rect width="710" height="1000" rx="30"/></clipPath></defs>
  <g clip-path="url(#ic)"><rect width="710" height="1000" fill="url(#ib)"/><path d="${rosette(`${key}-id`, 355, 300, 520, 16)}" fill="none" stroke="${foil[3]}" stroke-width="1.2" opacity=".2"/>
    <rect x="30" y="30" width="650" height="940" rx="18" fill="none" stroke="${g}" stroke-width="3"/>
    <path d="${rosette(key, 355, 292, 182, 11)}" fill="none" stroke="${g}" stroke-width="1.4"/><circle cx="355" cy="292" r="118" fill="${deep}" stroke="${g}" stroke-width="4"/>${emblem(t.type.mark, 355, 292, 88, "url(#ie)", deep)}
    <path fill="${g}" d="${lineText(f.condensed, `@${t.login}`, fit(f.condensed, `@${t.login}`, 520, 36, 18, 2).size, 355, 96, 2)}"/>
    <path fill="${g}" d="${first ? lineText(f.heavy, a.text, a.size, 355, 590, 1) : ""}${lineText(f.heavy, b.text, b.size, 355, 590 + b.size * 0.84, 1)}"/>
    <path fill="#fff9ee" d="${rows.slice(0, 3).map((s, i) => lineText(f.sansBold, s, 34, 355, 590 + b.size * 0.84 + 66 + i * 45)).join("")}"/>
    <path fill="${foil[3]}" d="${lineText(f.sansBold, facts.join(". ") + ".", fit(f.sansBold, facts.join(". ") + ".", 590, 25, 14).size, 355, 926)}"/></g>`;
}

export async function drawPiece(t: Trip, piece: Piece): Promise<Hero> {
  if (piece === "ticket") return { ...TICKET, body: ticketBody(t), tilt: -2 };
  if (piece === "postcard") return { ...CARD, body: await postcardBody(t), card: true, tilt: -4 };
  if (piece === "id") return { ...ID, body: idBody(t), card: true, tilt: 2.5 };
  return { w: 1000, h: 1000, body: globeBody(t, 500, 500, 416, "gl") };
}

export const pieceSvg = (h: Hero, title: string) => svgDoc(h.w, h.h, `<title>${esc(title)}</title>${nested(0, 0, h.w, h.h, h.w, h.h, h.body)}`);

export async function tripPoster(t: Trip, piece: Piece): Promise<Night> {
  const hero = await drawPiece(t, piece), { cloth, deep } = coverStyle(t.login);
  const base = { login: t.login, night: true as const, hero, sample: t.sample, kicker: `Travel Back ${t.year}`, path: tripPath(t.login, t.year), seed: t.login };
  const across = `across ${many(t.stops.length, "project")}`;
  if (piece === "ticket") return { ...base, inks: [mix(cloth, "#ffffff", 0.2), "#c2542b"] as [string, string], title: `My ${t.year}, stamped`, line: `${many(t.merges, "merge")} ${across}, and a passport to prove it.` };
  if (piece === "postcard") return { ...base, inks: t.landmark.inks, seed: t.landmark.repo, title: `My code landed in ${t.landmark.name}`, line: `${many(t.landmark.count, "merge")} there in ${t.year}${t.landmark.stars > 9 ? `. It has ${compact(t.landmark.stars)} stars` : ""}.` };
  if (piece === "id") return { ...base, inks: [mix(cloth, "#ffffff", 0.22), deep], title: `I'm ${t.type.name.replace(/^The /, "the ")}`, line: `${many(t.merges, "merge")} ${across} in ${t.year}.` };
  return { ...base, inks: ["#1d3596", "#0b6470"], title: `${many(t.stops.length, "project")}, one year`, line: `${many(t.merges, "merge")} in ${t.year}. Every island is a project that merged my code.` };
}
