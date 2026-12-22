import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { clothKey, coverStyle, HOLDER } from "./cover";
import measured from "./insta.json";
import { memo } from "./memo";
import { r2 } from "./rand";
import { fonts, lineText } from "./stamp/glyphs";
import { fit } from "./stamp/render";

/** Where things are in each photo, in its own pixels. */
export const boxes = measured;

// Real photos (Blender, from straight above) for the share pictures. The camera
// is flat, so names, visas and stamps are printed on by plain placement.

const DIR = path.join(process.cwd(), "assets", "insta");

/** The SVG renderer can't read WebP, so photos are kept small on disk and unpacked once. */
export const photo = (name: string) =>
  memo(`insta:${name}`, 24 * 60 * 60 * 1000, async () => {
    const buf = await sharp(readFileSync(path.join(DIR, `${name}.webp`))).png({ compressionLevel: 2 }).toBuffer();
    return `data:image/png;base64,${buf.toString("base64")}`;
  });

type Box = number[];
const nest = (x: number, y: number, w: number, h: number, vw: number, vh: number, body: string, style = "") =>
  `<svg x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" viewBox="0 0 ${vw} ${vh}"${style}>${body}</svg>`;

/** A photo scaled so that `box` is `width` wide with its top left at x, y. */
function put(src: string, p: { w: number; h: number }, box: Box, x: number, y: number, width: number) {
  const s = width / box[2];
  const at = ([bx, by, bw, bh]: Box) => ({ x: x + (bx - box[0]) * s, y: y + (by - box[1]) * s, w: bw * s, h: bh * s });
  return { at, img: `<image x="${r2(x - box[0] * s)}" y="${r2(y - box[1] * s)}" width="${r2(p.w * s)}" height="${r2(p.h * s)}" href="${src}"/>` };
}
const turned = (deg: number, cx: number, cy: number, body: string) => `<g transform="rotate(${deg} ${r2(cx)} ${r2(cy)})">${body}</g>`;

export const COVER_RATIO = boxes.closed.cover[3] / boxes.closed.cover[2];

/** Someone's own passport, name in gold. x, y, width: the cover itself, without its shadow. */
export async function passportPhoto(login: string, x: number, y: number, width: number, tilt = 0): Promise<string> {
  const { at, img } = put(await photo(`closed-${clothKey(coverStyle(login).cloth)}`), boxes.closed, boxes.closed.cover, x, y, width);
  const c = at(boxes.closed.cover);
  const who = fit(fonts.serif, `@${login}`, 520, 56, 22, 1.5);
  return turned(tilt, x + width / 2, y + c.h / 2, `<defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3b866"/><stop offset=".5" stop-color="#c5943f"/><stop offset="1" stop-color="#d8aa5a"/></linearGradient></defs>${img}${nest(c.x, c.y, c.w, c.h, 710, 1000, `<path fill="url(#gold)" d="${lineText(fonts.serif, who.text, who.size, HOLDER.x, HOLDER.y + 4, 1.5)}"/>`)}`);
}

/** The passport lying open. `left` and `right` are drawn in 710x1000 boxes. x, y, width: the right page. */
export async function openPhoto(login: string, x: number, y: number, width: number, tilt: number, left: string, right: string): Promise<string> {
  const { at, img } = put(await photo(`open-${clothKey(coverStyle(login).cloth)}`), boxes.open, boxes.open.right, x, y, width);
  const l = at(boxes.open.left), r = at(boxes.open.right);
  // multiplied, so the paper's own shading stays on top of the ink
  const ink = (b: typeof l, body: string) => `<g style="mix-blend-mode:multiply">${nest(b.x, b.y, b.w, b.h, 710, 1000, body)}</g>`;
  return turned(tilt, x, y + r.h / 2, `<g style="isolation:isolate">${img}${ink(l, left)}${ink(r, right)}</g>`);
}

export type Thing = "beetle" | "book" | "flame";
/** Bugs, docs or a streak, as an object. `n` is cut into the ones that have room for it. */
export async function thingPhoto(name: Thing, cx: number, cy: number, size: number, n: string, tilt = 0): Promise<string> {
  const p = boxes[name], src = await photo(name);
  const { at, img } = put(src, p, [0, 0, p.w, p.h], cx - size / 2, cy - size / 2, size);
  let label = "";
  if ("number" in p) {
    const b = at(p.number as Box), t = fit(fonts.wide, n, b.w * 0.94, b.h * 0.9, 10, -1);
    label = `<path fill="${name === "book" ? "#26324f" : "#7d0a1f"}" d="${lineText(fonts.wide, t.text, t.size, b.x + b.w / 2, b.y + b.h / 2 + t.size * 0.36, -1)}"/>`;
  }
  return turned(tilt, cx, cy, img + label);
}
