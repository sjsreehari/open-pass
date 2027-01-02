import "server-only";
import sharp from "sharp";
import { hash } from "../rand";
import { forPaint } from "../svg";
import { stampBody, TILE, tileBody, type StampInput } from "./render";

// The README GIF: the finished stamp rests for a few seconds, lifts away, and
// is struck again. The finished stamp is the first frame, so anything that
// doesn't animate GIFs still shows the whole thing.

const W = 280;
const H = Math.round((W * TILE.h) / TILE.w);
const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${TILE.w} ${TILE.h}">${inner}</svg>`;
const uri = (b: Buffer) => `data:image/png;base64,${b.toString("base64")}`;

type Frame = { s: number; o: number; ms: number; dy?: number; ring?: number };
const FRAMES: Frame[] = [
  { s: 1, o: 1, ms: 3800 },
  { s: 1, o: 0.55, ms: 60 }, { s: 1, o: 0.2, ms: 60 }, { s: 1, o: 0, ms: 520 },
  { s: 1.75, o: 0.14, ms: 40, dy: -34 }, { s: 1.52, o: 0.32, ms: 40, dy: -24 }, { s: 1.3, o: 0.58, ms: 40, dy: -14 }, { s: 1.12, o: 0.85, ms: 40, dy: -5 },
  { s: 0.955, o: 1, ms: 60, ring: 0.1 }, { s: 0.985, o: 1, ms: 50, ring: 0.45 }, { s: 1.012, o: 1, ms: 50, ring: 0.8 }, { s: 1, o: 1, ms: 60, ring: 1.1 },
];

export async function strikeGif(o: StampInput & { login: string }): Promise<Buffer> {
  const uid = `g${hash(o.login).toString(36)}`;
  const [paper, stamp] = await Promise.all([
    sharp(Buffer.from(wrap(tileBody({ ...o, uid }, false)))).png().toBuffer(),
    sharp(forPaint(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">${stampBody({ ...o, uid })}</svg>`)).png().toBuffer(),
  ]);
  const [bg, art] = [uri(paper), uri(stamp)];
  const frames = await Promise.all(
    FRAMES.map(({ s, o: op, dy = 0, ring }) => {
      const c = 160, y = 158 + dy;
      const shock = ring
        ? `<circle cx="${c}" cy="158" r="${128 + ring * 34}" fill="none" stroke="${o.design.inks[0]}" stroke-width="${(5 * (1.2 - ring)).toFixed(2)}" opacity="${(0.4 * (1.2 - ring)).toFixed(2)}"/>`
        : "";
      return sharp(
        Buffer.from(
          wrap(
            `<image href="${bg}" width="${TILE.w}" height="${TILE.h}"/><svg width="${TILE.w}" height="326" viewBox="0 0 ${TILE.w} 326">${shock}${op ? `<image href="${art}" x="${c - 154 * s}" y="${y - 154 * s}" width="${308 * s}" height="${308 * s}" opacity="${op}"/>` : ""}</svg>`,
          ),
        ),
      )
        .png()
        .toBuffer();
    }),
  );
  return sharp(frames, { join: { animated: true } })
    .gif({ delay: FRAMES.map((f) => f.ms), loop: 0, colours: 64, dither: 0, effort: 7, interFrameMaxError: 8 })
    .toBuffer();
}
