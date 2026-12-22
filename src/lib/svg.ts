import "server-only";
import sharp from "sharp";

export const svgHeaders = (maxAge = 3600) => ({
  "Content-Type": "image/svg+xml; charset=utf-8",
  // github.com proxies README images through camo; let it cache for an hour
  "Cache-Control": `public, max-age=${maxAge}, s-maxage=${maxAge}, stale-while-revalidate=86400`,
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
  "Access-Control-Allow-Origin": "*",
});

export async function toPng(svg: string, width: number): Promise<Buffer> {
  return sharp(Buffer.from(svg), { density: 144 }).resize({ width }).png().toBuffer();
}

export const imageResponse = (buf: Buffer, type: "image/png" | "image/gif" | "image/webp") =>
  new Response(new Uint8Array(buf), {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400", "Access-Control-Allow-Origin": "*" },
  });
