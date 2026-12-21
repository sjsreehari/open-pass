import "server-only";

export function svgResponse(svg: string, status = 200) {
  return new Response(svg, {
    status,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      // github.com proxies README images through camo; let it cache for an hour
      "Cache-Control": status === 200 ? "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400" : "no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export const stripSvg = (s: string) => s.replace(/\.svg$/i, "");
