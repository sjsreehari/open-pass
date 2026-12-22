import "server-only";
import { GitHubError } from "./github";
import { imageResponse, svgHeaders } from "./svg";
import { within } from "./visitor";

/** Runs an image route: SVG string or bitmap out, honest status codes on failure. */
export async function image(fn: () => Promise<string | { buf: Buffer; type: "image/png" | "image/gif" | "image/webp" } | null>): Promise<Response> {
  const fail = (body: string, status: number) => new Response(body, { status, headers: { "Cache-Control": "no-store" } });
  try {
    if (!(await within("image", 1500))) return fail("Too many pictures at once. Try again in a minute.", 429);
    const out = await fn();
    if (!out) return fail("No such stamp", 404);
    return typeof out === "string" ? new Response(out, { headers: svgHeaders() }) : imageResponse(out.buf, out.type);
  } catch (e) {
    if (e instanceof GitHubError) return fail(e.message, e.code === "not_found" ? 404 : 503);
    console.error(e);
    return fail("Couldn't draw this", 500);
  }
}
