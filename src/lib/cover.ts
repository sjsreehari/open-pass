import { hash, rng } from "./rand";
import { crest, rosette } from "./stamp/crest";

// Every holder's passport is bound differently. The cloth, the foil and the
// emblem come from the username, so the same person always gets the same book.
// Pure, so the landing page can draw a cover while you type.

const CLOTHS = [
  { cloth: "#5b1526", deep: "#350a14" }, { cloth: "#16244f", deep: "#0b1330" }, { cloth: "#12412f", deep: "#08251a" },
  { cloth: "#3c1b52", deep: "#210d30" }, { cloth: "#0d3f4b", deep: "#06242c" }, { cloth: "#542713", deep: "#301408" },
  { cloth: "#29314a", deep: "#151a2a" }, { cloth: "#1d3491", deep: "#0f1d59" }, { cloth: "#1b1b22", deep: "#0a0a0e" },
  { cloth: "#6b1f4a", deep: "#3f0e2a" },
];
const FOILS = {
  gold: ["#8f6a1c", "#ecd17c", "#b68b2b", "#fbe9ae", "#a87d24"],
  silver: ["#7c828f", "#e8ebf0", "#a5abb7", "#ffffff", "#8d93a0"],
  rose: ["#8f5238", "#f0c0a4", "#bd7a5c", "#ffe2d2", "#a4664a"],
};

export function coverStyle(login: string) {
  const r = rng(hash(`cover:${login.toLowerCase()}`));
  const c = CLOTHS[Math.floor(r() * CLOTHS.length)];
  const roll = r();
  return { ...c, foil: roll < 0.6 ? FOILS.gold : roll < 0.82 ? FOILS.silver : FOILS.rose };
}

/** The cover without lettering, in a 710x1000 box. `foil(id)` paints with url(#idf). */
export function coverArt(login: string, id: string, rx = 26): string {
  const s = coverStyle(login);
  const key = login.toLowerCase() || "upstream";
  const foil = `url(#${id}f)`;
  return `<defs>
    <linearGradient id="${id}f" gradientUnits="userSpaceOnUse" x1="60" y1="120" x2="640" y2="900">${s.foil.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.cloth}"/><stop offset="1" stop-color="${s.deep}"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".035" stop-color="#fff" stop-opacity=".12"/><stop offset=".07" stop-color="#000" stop-opacity=".22"/><stop offset=".1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <filter id="${id}n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 .34 0 0 -.12"/></filter>
    <clipPath id="${id}k"><rect width="710" height="1000" rx="${rx}"/></clipPath>
  </defs>
  <g clip-path="url(#${id}k)">
    <rect width="710" height="1000" fill="url(#${id}c)"/>
    <path d="${rosette(key, 355, 500, 560, 10)}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".055"/>
    <rect width="710" height="1000" filter="url(#${id}n)" opacity=".5"/>
    <rect width="710" height="1000" fill="url(#${id}s)"/>
    <rect x="62" y="46" width="606" height="908" rx="16" fill="none" stroke="${foil}" stroke-width="3"/>
    <rect x="72" y="56" width="586" height="888" rx="9" fill="none" stroke="${foil}" stroke-width="1" opacity=".7"/>
    <path d="${rosette(key, 365, 490, 178, 9)}" fill="none" stroke="${foil}" stroke-width="1.1"/>
    <circle cx="365" cy="490" r="72" fill="${s.deep}" stroke="${foil}" stroke-width="3"/>
    <g fill="${foil}" stroke="${foil}">${crest(key, 365, 490, 54)}</g>
    <g fill="none" stroke="${foil}" stroke-linecap="round" stroke-linejoin="round"><circle cx="365" cy="884" r="23" stroke-width="3"/><path d="M365 895v-22m-8.500 8.500l8.500-8.500 8.500 8.500" stroke-width="3.600"/></g>
  </g>`;
}
