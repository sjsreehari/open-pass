// Draws every icon file from src/lib/logo.ts. Run after changing the mark:
//   npm run icons
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";
import sharp from "sharp";
import ts from "typescript";

// logo.ts needs one small helper, so it is loaded without a bundler
const src = readFileSync("src/lib/logo.ts", "utf8").replace(/^import .*$/m, "const r2 = (n: number) => Math.round(n * 100) / 100;");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { markBody, BRAND_INK } = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

const svg = (body, box = "0 0 64 64") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`;
const png = (s, size) => sharp(Buffer.from(s), { density: Math.min(2400, (72 * size) / 64 * 4) }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

const mark = svg(markBody(BRAND_INK));
// phones cut their own shape, so those get the colour edge to edge
const solid = (scale) => svg(`<rect width="64" height="64" fill="${BRAND_INK.seal}"/><g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${markBody(BRAND_INK, false)}</g>`);

/** An .ico holding PNGs. */
const ico = (images) => {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let at = head.length;
  images.forEach(({ size, buf }, i) => {
    const o = 6 + 16 * i;
    head.writeUInt8(size % 256, o);
    head.writeUInt8(size % 256, o + 1);
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(buf.length, o + 8);
    head.writeUInt32LE(at, o + 12);
    at += buf.length;
  });
  return Buffer.concat([head, ...images.map((x) => x.buf)]);
};

mkdirSync("public/brand", { recursive: true });
writeFileSync("src/app/icon.svg", mark);
writeFileSync("public/brand/logo.svg", mark);
writeFileSync("src/app/favicon.ico", ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, buf: await png(mark, size) })))));
writeFileSync("src/app/apple-icon.png", await png(solid(1.12), 180));
for (const size of [192, 512]) writeFileSync(`public/brand/icon-${size}.png`, await png(mark, size));
writeFileSync("public/brand/icon-maskable.png", await png(solid(0.92), 512));
writeFileSync("public/brand/logo.png", await png(mark, 1024));

// The picture shown when a link to the site is posted, and at the top of the repository
const face = (file) => { const b = readFileSync(`assets/fonts/${file}`); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const heavy = face("mona-sans-wide-latin-900-normal.woff"), medium = face("mona-sans-latin-500-normal.woff");
const words = (font, text, size, x, y, fill, spacing = 0) => `<path fill="${fill}" d="${font.getPath(text, x, y, size, { letterSpacing: spacing }).toPathData(2)}"/>`;
async function card(file, w, h) {
  const left = 72, top = h / 2;
  const art = await sharp("public/art/open.webp").resize({ width: 712 }).toBuffer({ resolveWithObject: true });
  const base = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#f6f8fa"/></svg>`);
  const front = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g transform="translate(${left - 4} ${top - 226}) scale(1.06)">${markBody(BRAND_INK)}</g>${words(heavy, "Upstream", 40, left + 80, top - 178, "#0d1117", -0.03)}
    ${["Your open", "source", "passport"].map((l, i) => words(heavy, l, 80, left - 4, top - 48 + i * 78, "#0d1117", -0.03)).join("")}
    ${words(medium, "GitHub README badges from the", 27, left, top + 178, "#59636e")}${words(medium, "pull requests other projects merged", 27, left, top + 214, "#59636e")}</svg>`;
  await sharp(base).composite([{ input: art.data, left: w - 706, top: Math.round((h - art.info.height) / 2) + 6 }]).toBuffer()
    .then((b) => sharp(b).composite([{ input: Buffer.from(front) }]).png({ compressionLevel: 9 }).toFile(file));
}
await card("public/brand/og.png", 1200, 630);
await card("public/brand/social.png", 1280, 640);
console.log("icons drawn");
