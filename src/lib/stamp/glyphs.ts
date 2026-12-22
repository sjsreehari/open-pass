import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parse, type Font, type PathCommand } from "opentype.js";

// Stamp text is converted to vector outlines, so a stamp renders identically
// in the app, in a README on github.com, and in share images.

const FONT_DIR = path.join(process.cwd(), "assets", "fonts");
const cache = new Map<string, Font>();

function load(file: string): Font {
  let f = cache.get(file);
  if (!f) {
    const buf = readFileSync(path.join(FONT_DIR, file));
    f = parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
    cache.set(file, f);
  }
  return f;
}

export const fonts = {
  get condensed() {
    return load("barlow-condensed-latin-700-normal.woff");
  },
  get heavy() {
    return load("barlow-condensed-latin-800-normal.woff");
  },
  get semi() {
    return load("barlow-condensed-latin-600-normal.woff");
  },
  get sans() {
    return load("mona-sans-latin-500-normal.woff");
  },
  get sansBold() {
    return load("mona-sans-latin-700-normal.woff");
  },
  get sansHeavy() {
    return load("mona-sans-latin-800-normal.woff");
  },
  /** Extra wide and black, for the one thing a share picture says. */
  get wide() {
    return load("mona-sans-wide-latin-900-normal.woff");
  },
  /** The face the passport cover is stamped in. */
  get serif() {
    return load("eb-garamond-latin-600-normal.woff");
  },
  get mono() {
    return load("ibm-plex-mono-latin-600-normal.woff");
  },
};

type M = [number, number, number, number, number, number]; // a b c d e f

function apply(m: M, x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

const n = (v: number) => (Math.round(v * 100) / 100).toString();

function cmdsToD(cmds: PathCommand[], m: M): string {
  let d = "";
  for (const c of cmds) {
    if (c.type === "M" || c.type === "L") {
      const [x, y] = apply(m, c.x, c.y);
      d += `${c.type}${n(x)} ${n(y)}`;
    } else if (c.type === "Q") {
      const [x1, y1] = apply(m, c.x1, c.y1);
      const [x, y] = apply(m, c.x, c.y);
      d += `Q${n(x1)} ${n(y1)} ${n(x)} ${n(y)}`;
    } else if (c.type === "C") {
      const [x1, y1] = apply(m, c.x1, c.y1);
      const [x2, y2] = apply(m, c.x2, c.y2);
      const [x, y] = apply(m, c.x, c.y);
      d += `C${n(x1)} ${n(y1)} ${n(x2)} ${n(y2)} ${n(x)} ${n(y)}`;
    } else if (c.type === "Z") {
      d += "Z";
    }
  }
  return d;
}

function glyphRuns(font: Font, text: string, size: number, tracking: number) {
  const glyphs = font.stringToGlyphs(text);
  const scale = size / font.unitsPerEm;
  const runs = glyphs.map((g) => ({ g, adv: (g.advanceWidth ?? 0) * scale }));
  const width = runs.reduce((s, r) => s + r.adv, 0) + tracking * Math.max(0, runs.length - 1);
  return { runs, width };
}

export function measure(font: Font, text: string, size: number, tracking = 0) {
  return glyphRuns(font, text, size, tracking).width;
}

/** Straight text centered on (cx, baseline). */
export function lineText(font: Font, text: string, size: number, cx: number, baseline: number, tracking = 0): string {
  const { runs, width } = glyphRuns(font, text, size, tracking);
  let x = cx - width / 2;
  let d = "";
  for (const { g, adv } of runs) {
    d += cmdsToD(g.getPath(0, 0, size).commands, [1, 0, 0, 1, x, baseline]);
    x += adv + tracking;
  }
  return d;
}

/**
 * Text along a circle. "top" reads left to right over the top with letters
 * pointing outward; "bottom" reads left to right under the bottom, upright.
 */
export function arcText(
  font: Font,
  text: string,
  size: number,
  cx: number,
  cy: number,
  r: number,
  side: "top" | "bottom",
  tracking = 0,
): string {
  const { runs, width } = glyphRuns(font, text, size, tracking);
  let s = -width / 2;
  let d = "";
  for (const { g, adv } of runs) {
    const mid = s + adv / 2;
    const a = mid / r;
    let m: M;
    if (side === "top") {
      const px = cx + r * Math.sin(a);
      const py = cy - r * Math.cos(a);
      const cos = Math.cos(a), sin = Math.sin(a);
      // rotate by +a, glyph centered on its advance
      m = [cos, sin, -sin, cos, px - cos * (adv / 2), py - sin * (adv / 2)];
    } else {
      const px = cx + r * Math.sin(a);
      const py = cy + r * Math.cos(a);
      const cos = Math.cos(-a), sin = Math.sin(-a);
      m = [cos, sin, -sin, cos, px - cos * (adv / 2), py - sin * (adv / 2)];
    }
    d += cmdsToD(g.getPath(0, 0, size).commands, m);
    s += adv + tracking;
  }
  return d;
}
