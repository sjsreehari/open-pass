import "server-only";
import { metalOf, outlineOf, sealBody, type SealInput } from "./badge/seal";
import { mix, type Shape } from "./design/schema";
import { boxes, photo } from "./insta";
import { r2 } from "./rand";

// The things in the share pictures that are photographed in neutral grey and
// dyed here: a medal on its ribbon, a suitcase, a hand stamp.

/** Grey photo to metal: dark, middle and bright each get the metal's own colour. */
const dye = (id: string, stops: string[]) => {
  const at = (i: number) => stops.map((h) => r2(parseInt(h.slice(i, i + 2), 16) / 255)).join(" ");
  return `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="${at(1)}"/><feFuncG type="table" tableValues="${at(3)}"/><feFuncB type="table" tableValues="${at(5)}"/></feComponentTransfer></filter>`;
};

/** How far above its middle each outline reaches on the centre line, in the drawing's units. */
const TOP: Record<Shape, number> = { circle: 138, scallop: 138, hexagon: 146, diamond: 152, shield: 144, page: 138, arch: 136, oval: 108, frame: 96, slant: 94 };
/** Heights above and below the middle, for laying out. */
export const medalTop = (shape: Shape, unit: number) => TOP[shape] * unit;

/**
 * Someone's badge, struck in metal and hanging from above the picture.
 * cx, cy: the middle of the medal. unit: pixels for one unit of the badge drawing (it is about 280 across).
 */
export async function medalPhoto(o: SealInput, cx: number, cy: number, unit: number, cloth: string, stripe: string, tilt = 0): Promise<string> {
  const [medal, ribbon] = await Promise.all([photo(`medal-${o.shape}`), photo("ribbon")]);
  const m = boxes.medal, b = boxes.ribbon, k = (unit * 100) / m.unit, q = (unit * 100) / b.unit;
  const ringY = cy - TOP[o.shape] * unit - 5 * unit, rx = cx - b.ring[0] * q, ry = ringY - b.ring[1] * q;
  const { d, lean } = outlineOf(o.shape, -4), metal = metalOf(o.rank);
  const [x, y, w, h] = b.cloth, image = (id: string, extra = "") => `<use href="#${id}"${extra}/>`;
  const box = `x="${x}" y="${y}" width="${w}" height="${h}"`, third = w / 7;
  // the medal hangs from the top edge, so that is where it swings from
  return `<g transform="rotate(${tilt} ${r2(cx)} ${r2(-200)})">
    <defs>${dye("mt", metal)}<clipPath id="mc"><path d="${d}"${lean}/></clipPath><clipPath id="rc"><rect ${box}/></clipPath>
      <image id="mi" width="${m.w}" height="${m.h}" href="${medal}"/><image id="ri" width="${b.w}" height="${b.h}" href="${ribbon}"/></defs>
    <g transform="translate(${r2(rx)} ${r2(ry)}) scale(${r2(q * 1e3) / 1e3})">
      ${image("ri")}<g clip-path="url(#rh)">${image("ri", ` filter="url(#mt)"`)}</g>
      <clipPath id="rh"><rect x="${x - 60}" y="${y + h}" width="${w + 120}" height="150"/><rect x="${x - 60}" y="${y + h - 72}" width="60" height="76"/><rect x="${x + w}" y="${y + h - 72}" width="60" height="76"/></clipPath>
      <g style="isolation:isolate"><g clip-path="url(#rc)"><rect ${box} fill="${cloth}"/><path d="M${r2(x + third)} ${y}h${r2(third)}v${h}h${r2(-third)}zM${r2(x + w - 2 * third)} ${y}h${r2(third)}v${h}h${r2(-third)}z" fill="${stripe}"/><g style="mix-blend-mode:multiply">${image("ri")}</g></g></g>
    </g>
    <g transform="translate(${r2(cx - (m.w / 2) * k)} ${r2(cy - (m.h / 2) * k)}) scale(${r2(k * 1e3) / 1e3})">${image("mi")}</g>
    <g transform="translate(${r2(cx - 160 * unit)} ${r2(cy - 160 * unit)}) scale(${r2(unit * 1e3) / 1e3})">
      <g clip-path="url(#mc)"><g transform="translate(160 160) scale(${100 / m.unit}) translate(${-m.w / 2} ${-m.h / 2})">${image("mi", ` filter="url(#mt)"`)}</g>${o.rank === 6 ? `<defs><linearGradient id="au" x2="1" y2="1"><stop stop-color="#ff7ac0"/><stop offset=".25" stop-color="#86ccff"/><stop offset=".5" stop-color="#8dffc4"/><stop offset=".75" stop-color="#ffe37a"/><stop offset="1" stop-color="#c08cff"/></linearGradient></defs><rect width="320" height="320" fill="url(#au)" style="mix-blend-mode:multiply" opacity=".55"/>` : ""}</g>
      ${sealBody({ ...o, uid: "md", shine: false }, true)}
    </g></g>`;
}

export const CASE_RATIO = boxes.case.shell[3] / boxes.case.shell[2];

/** A suitcase, its shell in `colour`. x, y, width: the shell. `stickers` is drawn on a shell 1000 wide. */
export async function casePhoto(x: number, y: number, width: number, colour: string, stickers: string, tilt = 0): Promise<string> {
  const [body, shine] = await Promise.all([photo("case"), photo("case-shine")]);
  const c = boxes.case, [sx, sy, sw, sh] = c.shell, k = width / sw;
  const rect = `x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${c.r}"`;
  const img = (src: string, extra = "") => `<image width="${c.w}" height="${c.h}" href="${src}"${extra}/>`;
  return `<g transform="rotate(${tilt} ${r2(x + width / 2)} ${r2(y + (width * CASE_RATIO) / 2)}) translate(${r2(x - sx * k)} ${r2(y - sy * k)}) scale(${r2(k * 1e3) / 1e3})">
    <defs><clipPath id="cs"><rect ${rect}/></clipPath></defs>${img(body)}
    <g style="isolation:isolate" clip-path="url(#cs)"><rect ${rect} fill="${colour}"/><svg x="${sx}" y="${sy}" width="${sw}" height="${sh}" viewBox="0 0 1000 ${r2(1000 * CASE_RATIO)}">${stickers}</svg>${img(body, ` style="mix-blend-mode:multiply"`)}${img(shine, ` style="mix-blend-mode:screen" opacity=".8"`)}</g></g>`;
}

/** The hand stamp, lying on its side. cx, cy: its middle. */
export async function handPhoto(cx: number, cy: number, height: number, tilt: number): Promise<string> {
  const p = boxes.hand, w = (height * p.w) / p.h;
  return `<image x="${r2(cx - w / 2)}" y="${r2(cy - height / 2)}" width="${r2(w)}" height="${r2(height)}" href="${await photo("hand")}" transform="rotate(${tilt} ${r2(cx)} ${r2(cy)})"/>`;
}

/** A light version of an ink, for stripes and paper. */
export const pale = (ink: string) => mix(ink, "#ffffff", 0.82);
