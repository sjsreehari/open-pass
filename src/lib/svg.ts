import "server-only";
import sharp from "sharp";

/** How long our host keeps a finished picture, in seconds. Merges are read again every six hours, so drawing one sooner mostly gives the same picture. A new deploy starts afresh. */
const KEEP = 6 * 3600;

export const svgHeaders = (maxAge = 3600, keep = KEEP) => ({
  "Content-Type": "image/svg+xml; charset=utf-8",
  // github.com proxies README images through camo; let it cache for an hour
  "Cache-Control": `public, max-age=${maxAge}, s-maxage=${keep}, stale-while-revalidate=86400`,
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
  "Access-Control-Allow-Origin": "*",
});

/**
 * A drawing made ready for our server to paint. The torn edge of a stamp's ink
 * moves it by about a pixel and is most of the work, so a PNG goes without.
 * An SVG keeps it: there the reader's own browser does the painting.
 */
export const forPaint = (svg: string) =>
  Buffer.from(svg.replace(/<feTurbulence[^>]*result="warp"\/>\s*<feDisplacementMap[^>]*result="rough"\/>/g, "").replaceAll('in="rough"', 'in="SourceGraphic"'));

export async function toPng(svg: string, width: number): Promise<Buffer> {
  return sharp(forPaint(svg), { density: 144 }).resize({ width }).png().toBuffer();
}

export const imageResponse = (buf: Buffer, type: "image/png" | "image/gif" | "image/webp") =>
  new Response(new Uint8Array(buf), {
    headers: { "Content-Type": type, "Cache-Control": `public, max-age=3600, s-maxage=${KEEP}, stale-while-revalidate=86400`, "Access-Control-Allow-Origin": "*" },
  });
