import "server-only";
import { frame, host, path, right, say } from "./canvas";
import { FORMATS, type Format } from "./formats";
import { FLIGHTS, GLOW, MAP, mapDots } from "./hidden";
import { arcText, fonts } from "./stamp/glyphs";
import { PLANE } from "./travel/world";
import { left } from "./visa/render";

// The keepsake for whoever finds the hidden page. It says what it is on its
// face, so nobody can take it for a stamp a project gave.

const ring = (r: number, w: number) => `<circle r="${r}" fill="none" stroke-width="${w}"/>`;
/** 400 across, around 0,0: an eye with a plane in it, and light coming off it. */
export function souvenirBody(ink = GLOW.red): string {
  const f = fonts.heavy;
  const rays = Array.from({ length: 7 }, (_, i) => { const a = ((i - 3) * 19 * Math.PI) / 180; return `M${(Math.sin(a) * 74).toFixed(1)} ${(-Math.cos(a) * 74).toFixed(1)}L${(Math.sin(a) * 98).toFixed(1)} ${(-Math.cos(a) * 98).toFixed(1)}`; }).join("");
  return `<g stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">${ring(190, 9)}${ring(176, 2.5)}${ring(120, 2.5)}<g fill="none" stroke-width="8"><path d="M-86 6Q0 -74 86 6Q0 86 -86 6Z"/><path d="${rays}"/></g></g>`
    + `<g fill="${ink}"><circle cy="6" r="33"/><path d="${arcText(f, "FOUND THE HIDDEN PAGE", 42, 0, 0, 133, "top", 3)}"/><path d="${arcText(f, "OPEN PASS SOUVENIR", 34, 0, 0, 159, "bottom", 3)}"/><circle cx="-148" cy="26" r="6"/><circle cx="148" cy="26" r="6"/></g><path d="${PLANE}" transform="translate(-1 6) rotate(-38) scale(1.45)" fill="#07100b"/>`;
}
const glow = (id: string, by: number) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${by}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

export const souvenirSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-212 -212 424 424"><defs>${glow("g", 7)}</defs><g filter="url(#g)">${souvenirBody()}</g></svg>`;

/** The souvenir in the shape each network wants. */
export function souvenirPicture(format: Format): string {
  const { w, h } = FORMATS[format], F = frame(format);
  const size = F.wide ? 1.12 : F.story ? 2.05 : 1.72, cx = F.wide ? F.w - F.pad - 230 : F.w / 2, cy = F.wide ? F.h / 2 : F.top + (F.story ? 850 : 760);
  const map = F.wide ? F.w * 1.06 : F.h * 1.05, s = F.wide ? 21 : 32;
  const words = say(F.wide ? ["I found", "the hidden", "page"] : ["I found the", "hidden page"], "#f4ffd9", F.pad, F.top + (F.wide ? 60 : 90), F.wide ? cx - 196 * size - F.pad - 34 : F.w - F.pad * 2, F.wide ? 110 : 168);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${F.w.toFixed(2)} ${F.h}"><defs>${glow("g", 9)}${glow("m", 4)}<radialGradient id="l" cx="${(cx / F.w).toFixed(3)}" cy="${(cy / F.h).toFixed(3)}" r="${F.wide ? 0.62 : 0.72}"><stop offset="0" stop-color="#143324"/><stop offset="1" stop-color="#050907"/></radialGradient></defs>`
    + `<rect width="${Math.ceil(F.w + 1)}" height="${F.h}" fill="url(#l)"/>`
    + `<g filter="url(#m)" opacity=".5" transform="translate(${((F.w - map) / 2).toFixed(1)} ${(cy - (map * MAP.h) / MAP.w / 2).toFixed(1)}) scale(${(map / MAP.w).toFixed(4)})"><path d="${mapDots()}" stroke="${GLOW.green}" stroke-width="3.4" stroke-linecap="round"/>${FLIGHTS.map((x) => `<path d="${x.d}" fill="none" stroke="${GLOW.yellow}" stroke-width="1.1" stroke-dasharray="2 5" stroke-linecap="round"/>`).join("")}</g>`
    + `<g transform="translate(${cx.toFixed(1)} ${cy}) rotate(-9) scale(${size})"><circle r="196" fill="#0a1a12" fill-opacity=".8"/><g filter="url(#g)">${souvenirBody()}</g></g>`
    + words.svg
    + path("#bfe9cc", left(fonts.sansBold, "A souvenir, not a merge", s, F.pad, F.wide ? F.bottom : F.top + s)) + (F.wide ? "" : path("#bfe9cc", right(fonts.sansBold, host(), s, F.w - F.pad, F.top + s))) + (F.wide ? path("#bfe9cc", left(fonts.sansBold, host(), s, F.pad, F.top + s)) : "")
    + "</svg>";
}
