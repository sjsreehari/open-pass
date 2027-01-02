import "server-only";
import { coverStyle, HOLDER } from "./cover";
import { coverArt } from "./cover-art";
import { isDemo } from "./demo";
import { EN, type T } from "./lang";
import { hash, rng } from "./rand";
import { stampInput } from "./documents";
import { compact, type Passport } from "./passport";
import { fonts, lineText } from "./stamp/glyphs";
import { esc, fit, stampBody, tileBody, type StampInput } from "./stamp/render";
import { left } from "./visa/render";
import { did as didOf, LEVELS } from "./work";

const year = (iso: string | null) => (iso ? new Date(iso).getUTCFullYear() : null);

export function record(p: Passport, t: T = EN) {
  if (!p.merges) return t("A new passport, ready for its first stamp.");
  const pulls = t.n(p.total, "{n} pull request", "{n} pull requests");
  const projects = p.partial ? t("{n}+ projects", { n: p.visas.length }) : t.n(p.visas.length, "{n} project", "{n} projects");
  return t("{pulls} merged by {projects} since {year}", { pulls, projects, year: year(p.since) ?? "" });
}

/** Cover with lettering, 710x1000. */
export function coverBody(login: string, id = "cv") {
  const f = fonts;
  const who = fit(f.serif, `@${login}`, 460, HOLDER.size, 20, 1.5);
  const foil = `url(#${id}f)`;
  return `${coverArt(login, id)}<g fill="${foil}"><path d="${lineText(f.serif, who.text, who.size, HOLDER.x, HOLDER.y, 1.5)}"/></g>`;
}

export const coverSvg = (login: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="710" height="1000" viewBox="0 0 710 1000" role="img" aria-label="Open source passport of @${esc(login)}">${coverBody(login)}</svg>`;

/** The most telling stamps: highest level first, one per project before repeats. */
async function bestStamps(p: Passport, n: number): Promise<StampInput[]> {
  const all = p.visas.flatMap((v, vi) => v.work.map((w, wi) => ({ v, w, rank: wi * 10 - w.level * 4 + vi })));
  all.sort((a, b) => a.rank - b.rank);
  return Promise.all(all.slice(0, n).map(({ v, w }) => stampInput(p.profile.login, v, w)));
}

const at = (x: number, y: number, size: number, body: string, box = 320) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 ${box} ${box}">${body}</svg>`;
/** Light ground with a faint contribution graph fading in from the right. Hundreds of squares: `fill-opacity` looks the same as `opacity`, which gives each one a layer of its own and is ten times the work. */
const paper = (id: string, w: number, h: number, tint: string) => {
  const step = 34, r = rng(hash(`${id}${tint}${w}`));
  let tiles = "";
  for (let y = 8; y < h; y += step) for (let x = 8; x < w; x += step) {
    const lit = r() < 0.13;
    tiles += `<rect x="${x}" y="${y}" width="27" height="27" rx="6" fill="${lit ? "#8250df" : "#59636e"}" fill-opacity="${((lit ? 0.12 : 0.035) * (0.25 + 0.75 * (x / w))).toFixed(3)}"/>`;
  }
  return `<rect width="${w}" height="${h}" fill="#f6f8fa"/>${tiles}`;
};

/** Wide README banner: the closed book and the best stamps. */
export async function passportStrip(p: Passport): Promise<string> {
  const f = fonts, { login } = p.profile;
  const { cloth } = coverStyle(login);
  const W = 880, H = 250;
  const stamps = await bestStamps(p, 3);
  const room = W - 206 - stamps.length * 138 - 34;
  const name = fit(f.sansHeavy, p.profile.name ?? login, room, 40, 18);
  const who = fit(f.sansBold, `@${login}`, room, 19, 10);
  const facts: [string, string][] = [[compact(p.total), p.total === 1 ? "merge" : "merges"], [`${p.visas.length}${p.partial ? "+" : ""}`, p.visas.length === 1 ? "project" : "projects"], [String(year(p.since) ?? "New"), p.since ? "since" : "passport"]];
  const title = esc(`${p.profile.name ?? login} on Open Pass: ${record(p)}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}"><title>${title}</title>
  <defs><clipPath id="sk"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18"/></clipPath></defs>
  <g clip-path="url(#sk)">${paper("sp", W, H, cloth)}</g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="18" fill="none" stroke="#c9cedb" stroke-width="1.5"/>
  <svg x="26" y="22" width="146" height="206" viewBox="0 0 710 1000">${coverBody(login)}</svg>
  <path fill="#12152e" d="${left(f.sansHeavy, name.text, name.size, 202, 74)}"/>
  <path fill="#565b7c" d="${left(f.sansBold, who.text, who.size, 203, 102)}"/>
  ${facts.map(([v, l], i) => { const x = 203 + i * 80; return `<path fill="#12152e" d="${left(f.heavy, v, 38, x, 180)}"/><path fill="#565b7c" d="${left(f.sansBold, l, 14, x, 203)}"/>`; }).join("")}
  ${stamps.map((s, i) => at(W - 22 - (stamps.length - i) * 138, 54, 136, stampBody({ ...s, uid: `s${i}` }))).join("")}
  ${isDemo(login) ? `<path fill="#565b7c" d="${left(f.sansBold, "Sample passport", 13, W - 136, 230)}"/>` : ""}
  </svg>`;
}

export async function passportOg(p: Passport): Promise<string> {
  const f = fonts, { login } = p.profile;
  const { cloth } = coverStyle(login);
  const stamps = await bestStamps(p, 4);
  const name = fit(f.sansHeavy, p.profile.name ?? `@${login}`, 660, 78, 34);
  const line = fit(f.sansBold, record(p), 660, 28, 16);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">${paper("op", 1200, 630, cloth)}
  <svg x="64" y="60" width="362" height="510" viewBox="0 0 710 1000">${coverBody(login)}</svg>
  <path fill="#12152e" d="${left(f.sansHeavy, name.text, name.size, 480, 158)}"/>
  <path fill="#4b5070" d="${left(f.sansBold, line.text, line.size, 482, 212)}"/>
  ${stamps.map((s, i) => at(470 + i * 170, 290, 176, stampBody({ ...s, uid: `o${i}` }))).join("")}
  <path fill="#4b5070" d="${left(f.sansBold, isDemo(login) ? "Sample passport on Open Pass" : "Every stamp can be checked on Open Pass", 22, 482, 556)}"/></svg>`;
}

export function stampOg(o: StampInput & { login: string }): string {
  const f = fonts;
  const [ink] = o.design.inks;
  const did = didOf(EN, o.kind, o.count);
  const a = fit(f.sansHeavy, `@${o.login}`, 610, 74, 30);
  const b = fit(f.sansBold, `${did} in`, 610, 40, 18);
  const c = fit(f.sansHeavy, o.repo, 610, 60, 22);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">${paper("ip", 1200, 630, ink)}
  <svg x="56" y="50" width="464" height="530" viewBox="0 0 320 366">${tileBody({ ...o, uid: "og" })}</svg>
  <path fill="#12152e" d="${left(f.sansHeavy, a.text, a.size, 566, 230)}"/><path fill="#4b5070" d="${left(f.sansBold, b.text, b.size, 568, 292)}"/><path fill="${ink}" d="${left(f.sansHeavy, c.text, c.size, 566, 362)}"/>
  <path fill="#4b5070" d="${left(f.sansBold, `Level ${LEVELS[o.level].numeral} ${o.design.stamps[o.kind].name.toLowerCase()} stamp${o.sample ? ", sample only" : ", checked against GitHub"}`, 24, 568, 420)}"/></svg>`;
}
