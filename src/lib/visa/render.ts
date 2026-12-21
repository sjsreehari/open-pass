import "server-only";
import type { Font } from "opentype.js";
import { mix, type Design } from "../design/schema";
import { hash, r2 } from "../rand";
import { crest, rosette } from "../stamp/crest";
import { arcText, fonts, lineText, measure } from "../stamp/glyphs";
import { esc, fit, FOIL, fmtDate } from "../stamp/render";
import type { VisaClass } from "../work";
import { scenery, type Activity } from "./motifs";

// A visa is a full passport page a project issues to one contributor.
// The class changes the printing: one ink, two inks, gold foil, and finally
// a dark reversed page for citizens.

export const VISA = { w: 710, h: 1000 };

export type VisaInput = {
  sample?: boolean;
  repo: string;
  login: string;
  tier: VisaClass;
  design: Design;
  activity: Activity[]; // oldest first
  purposes: string[];
  /** owner's avatar as a data URI */
  logo: string | null;
  uid?: string;
};

export const left = (font: Font, text: string, size: number, x: number, y: number, tracking = 0) =>
  lineText(font, text, size, x + measure(font, text, size, tracking) / 2, y, tracking);

export const visaNumber = (repo: string, login: string) =>
  hash(`${repo}/${login}`.toLowerCase()).toString(36).toUpperCase().padStart(7, "0").slice(0, 7);

const mrz = (s: string) => (s.toUpperCase().replace(/[^A-Z0-9]+/g, "<") + "<".repeat(44)).slice(0, 40);

export function visaBody(v: VisaInput): string {
  const { design: d, tier } = v;
  const f = fonts;
  const id = `v${hash(v.repo + v.login).toString(36)}${v.uid ?? ""}`;
  const [owner, name] = v.repo.split("/");
  const dark = tier === "citizen", foil = tier === "resident" || dark, two = tier !== "entry";
  const [a, b] = [d.inks[0], two ? d.inks[1] : d.inks[0]];
  const night = mix(a, "#070a1c", 0.72);
  const text = dark ? "#f6f1e2" : mix(a, "#0d1024", 0.62);
  const soft = dark ? mix(night, "#ffffff", 0.6) : mix(a, "#6d7288", 0.62);
  const line = dark ? [mix(a, "#ffffff", 0.52), "#e2c26c"] : [a, b];
  const gold = `url(#${id}g)`;
  const bg = dark
    ? [night, mix(b, "#070a1c", 0.74)]
    : [mix(a, "#ffffff", 0.87), "#f7f8fb", mix(b, "#ffffff", 0.84)];

  const scene = { x: 0, y: 268, w: 710, h: 400 };
  const engraving = scenery(d.motif, v.repo, v.activity, scene)
    .map((l) => `<path d="${l.d}" fill="${l.fill ? `url(#${id}b)` : "none"}" stroke="${line[l.tone]}" stroke-width="${l.width.toFixed(2)}" stroke-linejoin="round" opacity="${dark ? 0.85 : 0.72}"/>`)
    .join("");

  const nm = fit(f.heavy, name.toUpperCase(), 396, 100, 30, 0.5);
  const cls = d.classes[tier].toUpperCase();
  const cl = fit(f.heavy, cls, 560, 82, 34, 1);
  const motto = d.motto ? fit(f.sans, d.motto, 420, 21, 13) : null;
  const first = v.activity[0].at, last = v.activity[v.activity.length - 1].at;
  const field = (label: string, value: string, x: number, y: number, w: number, big = 27) => {
    const val = fit(f.condensed, value, w, big, 13, 0.6);
    return `<path fill="${soft}" d="${left(f.sansBold, label, 13.5, x, y, 0.2)}"/><path fill="${text}" d="${left(f.condensed, val.text, val.size, x, y + 30, 0.6)}"/>`;
  };
  const seal = { x: 566, y: 148, r: 84 };
  const issuer = fit(f.condensed, owner.toUpperCase(), 210, 17, 9, 3.4);

  return `<defs>
    <linearGradient id="${id}b" gradientUnits="userSpaceOnUse" x1="0" y1="80" x2="710" y2="900">${bg.map((c, i) => `<stop offset="${i / (bg.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="${id}h" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="710" y2="1000"><stop offset="0" stop-color="#ff8fd0"/><stop offset=".25" stop-color="#8fe3ff"/><stop offset=".5" stop-color="#baffa0"/><stop offset=".75" stop-color="#ffe08a"/><stop offset="1" stop-color="#b79bff"/></linearGradient>
    <linearGradient id="${id}u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.14" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="${id}e" maskUnits="userSpaceOnUse" x="0" y="236" width="710" height="456"><rect x="0" y="236" width="710" height="456" fill="url(#${id}u)"/></mask>
    <clipPath id="${id}l"><circle cx="${seal.x}" cy="${seal.y}" r="50"/></clipPath>
    ${FOIL(`${id}g`, 1, 0.4)}
  </defs>
  <rect width="710" height="1000" fill="url(#${id}b)"/>
  <path d="${rosette(v.repo, seal.x, seal.y, 250, 12)}" fill="none" stroke="${line[0]}" stroke-width=".7" opacity="${dark ? 0.3 : 0.26}"/>
  <g mask="url(#${id}e)">${engraving}</g>
  ${dark ? `<rect width="710" height="1000" fill="url(#${id}h)" opacity=".07"/>` : ""}
  <rect x="24" y="24" width="662" height="952" rx="14" fill="none" stroke="${foil ? gold : a}" stroke-width="${foil ? 3.5 : 1.6}" opacity="${foil ? 1 : 0.6}"/>
  ${two ? `<rect x="32" y="32" width="646" height="936" rx="8" fill="none" stroke="${foil ? gold : b}" stroke-width="1" opacity=".75"/>` : ""}
  ${v.sample ? `<path fill="${text}" opacity=".06" transform="rotate(-24 355 480)" d="${lineText(f.heavy, "SAMPLE", 200, 355, 550, 18)}"/>` : ""}

  <path fill="${foil ? gold : a}" d="${left(f.heavy, "VISA", 34, 56, 88, 7)}"/>
  <path fill="${soft}" d="${left(f.mono, `NO. ${visaNumber(v.repo, v.login)}`, 15, 166, 86, 0.6)}"/>
  <path fill="${text}" d="${left(f.heavy, nm.text, nm.size, 54, 112 + nm.size * 0.76, 0.5)}"/>
  ${motto ? `<path fill="${soft}" d="${left(f.sans, motto.text, motto.size, 56, 112 + nm.size * 0.76 + 36)}"/>` : ""}

  <circle cx="${seal.x}" cy="${seal.y}" r="${seal.r}" fill="url(#${id}b)" stroke="${foil ? gold : a}" stroke-width="3.5"/>
  <circle cx="${seal.x}" cy="${seal.y}" r="${seal.r - 28}" fill="${dark ? night : "#fff"}" stroke="${foil ? gold : a}" stroke-width="1.4"/>
  <path fill="${foil && dark ? gold : a}" d="${arcText(f.condensed, issuer.text, issuer.size, seal.x, seal.y, 63.5, "top", 3.4)}"/>
  <path fill="${soft}" d="${arcText(f.condensed, "ISSUING PROJECT", 11.5, seal.x, seal.y, 72, "bottom", 2.4)}"/>
  ${v.logo
    ? `<image href="${v.logo}" x="${seal.x - 50}" y="${seal.y - 50}" width="100" height="100" clip-path="url(#${id}l)"/>`
    : `<g fill="${dark ? "#e2c26c" : a}" stroke="${dark ? "#e2c26c" : a}">${crest(d.crest, seal.x, seal.y, 44, d.crestPath)}</g>`}

  <path fill="${soft}" d="${left(f.sansBold, "Class of visa", 13.5, 56, 702, 0.2)}"/>
  <path fill="${foil ? gold : a}" d="${left(f.heavy, cl.text, cl.size, 54, 708 + cl.size * 0.8, 1)}"/>
  <path d="M56 792H654" stroke="${foil ? "#c29735" : a}" stroke-width="1.2" opacity=".55"/>
  ${field("Holder", `@${v.login}`, 56, 816, 270)}
  ${field("Merges", String(v.activity.length), 356, 816, 90)}
  ${field("Purpose of visits", v.purposes.slice(0, 2).join(", "), 456, 816, 200)}
  ${field("First entry", fmtDate(first), 56, 868, 270, 24)}
  ${field("Latest entry", fmtDate(last), 356, 868, 90 + 90, 24)}
  ${field("Valid", "For life", 556, 868, 100, 24)}
  <g opacity=".92"><rect x="24" y="912" width="662" height="64" fill="${dark ? "#05071a" : "#ffffff"}" opacity=".5"/>
  <path fill="${text}" opacity=".85" d="${left(f.mono, mrz(`V<OSS${v.login}<<${name}`), 21.5, 54, 938, 2.1)}${left(f.mono, mrz(`${visaNumber(v.repo, v.login)}<${first.slice(2, 10).replace(/-/g, "")}<${last.slice(2, 10).replace(/-/g, "")}<M${String(v.activity.length).padStart(4, "0")}`), 21.5, 54, 964, 2.1)}"/></g>`;
}

export const visaTitle = (v: VisaInput) => `${v.design.classes[v.tier]} visa for ${v.repo}, held by @${v.login}: ${v.activity.length} merged pull request${v.activity.length === 1 ? "" : "s"}`;

export function visaSvg(v: VisaInput, width = VISA.w): string {
  const t = esc(visaTitle(v));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${r2((width * VISA.h) / VISA.w)}" viewBox="0 0 ${VISA.w} ${VISA.h}" role="img" aria-label="${t}"><title>${t}</title>${visaBody(v)}</svg>`;
}
