import { coverStyle } from "./cover";
import die from "./cover-foil.json";

/** The printed cover without the holder's name, in a 710x1000 box. Foil is painted with url(#idf). */
export function coverArt(login: string, id: string, rx = 38): string {
  const s = coverStyle(login);
  return `<defs>
    <linearGradient id="${id}f" gradientUnits="userSpaceOnUse" x1="60" y1="120" x2="640" y2="900">${s.foil.map((c, i) => `<stop offset="${i / 4}" stop-color="${c}"/>`).join("")}</linearGradient>
    <linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.cloth}"/><stop offset="1" stop-color="${s.deep}"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".4"/><stop offset=".03" stop-color="#fff" stop-opacity=".1"/><stop offset=".06" stop-color="#000" stop-opacity=".16"/><stop offset=".09" stop-color="#000" stop-opacity="0"/></linearGradient>
    <filter id="${id}n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="4" result="t"/><feDiffuseLighting in="t" surfaceScale="1.1" lighting-color="#fff"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting></filter>
    <clipPath id="${id}k"><rect width="710" height="1000" rx="${rx}"/></clipPath>
  </defs>
  <g clip-path="url(#${id}k)">
    <rect width="710" height="1000" fill="url(#${id}c)"/>
    <rect width="710" height="1000" filter="url(#${id}n)" opacity=".22" style="mix-blend-mode:soft-light"/>
    <rect width="710" height="1000" fill="url(#${id}s)"/>${die.body.replaceAll("{F}", `url(#${id}f)`).replaceAll("{G}", s.cloth)}
  </g>`;
}
