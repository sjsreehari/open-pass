import "server-only";
import { KEY } from "../badge/plaque";
import { UPKEEP, type Maintained } from "../maintainer";
import { compact } from "../passport";
import { hash, r2 } from "../rand";
import { rosette } from "../stamp/crest";
import { arcText, fonts, lineText } from "../stamp/glyphs";
import { esc, fit, FOIL } from "../stamp/render";
import { maintainerStyle } from "./maintainer-style";
import { scenery, type Activity } from "./motifs";
import { left, VISA, visaNumber } from "./render";

// The maintainer visa (served at /visa/{login}/diplomatic.svg), built with the
// same layout, resolved colour schemes, procedural motifs, guilloché rosette,
// and printing upgrades as regular project visas:
//   0 Consul         → single ink (entry)
//   1 Consul general → two inks (visa)
//   2 Envoy          → gold foil (resident)
//   3 Ambassador     → dark reversed + gold foil
//   4 Head of state  → dark reversed + gold foil + aurora sheen (citizen)

export type DiplomaticInput = { login: string; work: Maintained; sample?: boolean; uid?: string };

const mrz = (s: string) => (s.toUpperCase().replace(/[^A-Z0-9]+/g, "<") + "<".repeat(44)).slice(0, 40);

/** Derive deterministic motif activity from the holder's real maintained projects. */
function projectActivity(work: Maintained): Activity[] {
  const list = work.projects.slice(0, 40);
  if (!list.length) return [{ at: "2025-01-01T00:00:00Z", size: Math.max(1, work.people) * 10 }];
  const start = Date.parse("2024-01-01T00:00:00Z");
  const span = 365 * 864e5;
  return list.map((p, i) => ({
    at: new Date(start + (list.length === 1 ? span / 2 : (i / (list.length - 1)) * span)).toISOString(),
    size: Math.max(1, p.merges * 20),
  }));
}

export function diplomaticBody(v: DiplomaticInput): string {
  const { login, work } = v;
  const f = fonts;
  const s = maintainerStyle(login, work);
  const { step, design: d, two, foil, dark, aurora, inks: [a, b], bg, text, soft, line, night } = s;
  const more = work.complete ? "" : "+";
  const id = `dp${hash(login).toString(36)}${v.uid ?? ""}`;
  const gold = `url(#${id}g)`;

  const scene = { x: 0, y: 268, w: 710, h: 400 };
  const engraving = scenery(d.motif, `${login}/maintainer`, projectActivity(work), scene)
    .map((l) => `<path d="${l.d}" fill="${l.fill ? `url(#${id}b)` : "none"}" stroke="${line[l.tone]}" stroke-width="${l.width.toFixed(2)}" stroke-linejoin="round" opacity="${dark ? 0.85 : 0.72}"/>`)
    .join("");

  const title = fit(f.heavy, "MAINTAINER", 396, 100, 30, 0.5);
  const cl = fit(f.heavy, UPKEEP[step].name.toUpperCase(), 560, 82, 34, 1);
  const motto = fit(f.sans, "Issued by the people who built with the holder", 420, 21, 13);
  const no = visaNumber("diplomatic", login);
  const seal = { x: 566, y: 148, r: 84 };

  const field = (label: string, value: string, x: number, y: number, w: number, big = 27) => {
    const val = fit(f.condensed, value, w, big, 13, 0.6);
    return `<path fill="${soft}" d="${left(f.sansBold, label, 13.5, x, y, 0.2)}"/><path fill="${text}" d="${left(f.condensed, val.text, val.size, x, y + 30, 0.6)}"/>`;
  };

  return `<defs>
    <linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="710" y2="900">${bg.map((c, i) => `<stop offset="${i / (bg.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="${id}h" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="710" y2="1000"><stop offset="0" stop-color="#ff8fd0"/><stop offset=".25" stop-color="#8fe3ff"/><stop offset=".5" stop-color="#baffa0"/><stop offset=".75" stop-color="#ffe08a"/><stop offset="1" stop-color="#b79bff"/></linearGradient>
    <linearGradient id="${id}u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.14" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="${id}e" maskUnits="userSpaceOnUse" x="0" y="236" width="710" height="456"><rect x="0" y="236" width="710" height="456" fill="url(#${id}u)"/></mask>
    ${FOIL(`${id}g`, 1, 0.4)}
  </defs>
  <rect width="710" height="1000" fill="url(#${id}b)"/>
  <path d="${rosette(`${login}/diplomatic`, seal.x, seal.y, 250, 12)}" fill="none" stroke="${line[0]}" stroke-width=".7" opacity="${dark ? 0.3 : 0.26}"/>
  <g mask="url(#${id}e)">${engraving}</g>
  ${aurora ? `<rect width="710" height="1000" fill="url(#${id}h)" opacity=".09"/>` : ""}
  <rect x="24" y="24" width="662" height="952" rx="14" fill="none" stroke="${foil ? gold : a}" stroke-width="${foil ? 3.5 : 1.6}" opacity="${foil ? 1 : 0.6}"/>
  ${two ? `<rect x="32" y="32" width="646" height="936" rx="8" fill="none" stroke="${foil ? gold : b}" stroke-width="1" opacity=".75"/>` : ""}
  ${v.sample ? `<path fill="${text}" opacity=".06" transform="rotate(-24 355 480)" d="${lineText(f.heavy, "SAMPLE", 200, 355, 550, 18)}"/>` : ""}

  <path fill="${foil ? gold : a}" d="${left(f.heavy, "VISA", 34, 56, 88, 7)}"/>
  <path fill="${soft}" d="${left(f.mono, `NO. ${no}`, 15, 166, 86, 0.6)}"/>
  <path fill="${text}" d="${left(f.heavy, title.text, title.size, 54, 112 + title.size * 0.76, 0.5)}"/>
  <path fill="${soft}" d="${left(f.sans, motto.text, motto.size, 56, 112 + title.size * 0.76 + 36)}"/>

  <circle cx="${seal.x}" cy="${seal.y}" r="${seal.r}" fill="url(#${id}b)" stroke="${foil ? gold : a}" stroke-width="3.5"/>
  <circle cx="${seal.x}" cy="${seal.y}" r="${seal.r - 28}" fill="${dark ? night : "#fff"}" stroke="${foil ? gold : a}" stroke-width="1.4"/>
  <path fill="${foil && dark ? gold : a}" d="${arcText(f.condensed, "OPEN SOURCE", 17, seal.x, seal.y, 63.5, "top", 3.4)}"/>
  <path fill="${soft}" d="${arcText(f.condensed, "MAINTAINER", 13, seal.x, seal.y, 72, "bottom", 3)}"/>
  <g transform="translate(${seal.x - 39.6} ${seal.y - 39.6}) scale(3.300)"><path d="${KEY}" fill="${foil && dark ? gold : dark ? "#e2c26c" : a}" fill-rule="evenodd"/></g>

  <path fill="${soft}" d="${left(f.sansBold, "Class of visa", 13.5, 56, 702, 0.2)}"/>
  <path fill="${foil ? gold : a}" d="${left(f.heavy, cl.text, cl.size, 54, 708 + cl.size * 0.8, 1)}"/>
  <path d="M56 792H654" stroke="${foil ? "#c29735" : a}" stroke-width="1.2" opacity=".55"/>
  ${field("Holder", `@${login}`, 56, 816, 270)}${field("Contributors", `${work.people.toLocaleString("en-US")}${more}`, 356, 816, 120)}${field("Merged", work.merges.toLocaleString("en-US"), 496, 816, 160)}
  ${field("Projects", `${work.projects.length}${more}`, 56, 868, 130, 24)}${field("Their stars", `${compact(work.stars)}${more}`, 206, 868, 130, 24)}${field("Valid", "While the door is open", 356, 868, 300, 24)}
  <g opacity=".92"><rect x="24" y="912" width="662" height="64" fill="${dark ? "#05071a" : "#ffffff"}" opacity=".5"/>
  <path fill="${text}" opacity=".85" d="${left(f.mono, mrz(`VD<OSS${login}<<DIPLOMATIC`), 21.5, 54, 938, 2.1)}${left(f.mono, mrz(`${no}<P${String(work.people).padStart(4, "0")}<M${String(work.merges).padStart(5, "0")}`), 21.5, 54, 964, 2.1)}"/></g>`;
}

export const diplomaticTitle = (v: DiplomaticInput) => `Maintainer visa held by @${v.login}: ${v.work.people}${v.work.complete ? "" : "+"} contributors to ${v.work.projects.length}${v.work.complete ? "" : "+"} ${v.work.projects.length === 1 ? "project" : "projects"}`;

export function diplomaticSvg(v: DiplomaticInput, width = VISA.w): string {
  const t = esc(diplomaticTitle(v));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${r2((width * VISA.h) / VISA.w)}" viewBox="0 0 ${VISA.w} ${VISA.h}" role="img" aria-label="${t}"><title>${t}</title>${diplomaticBody(v)}</svg>`;
}
