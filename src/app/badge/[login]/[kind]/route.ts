import { badgesFor } from "@/lib/badge/data";
import { badgeSvg } from "@/lib/badge/pins";
import { stripSvg, svgResponse } from "@/lib/badge/respond";
import { isValidLogin } from "@/lib/config";

type Ctx = { params: Promise<{ login: string; kind: string }> };

// /badge/<login>/<kind>.svg  e.g. /badge/octocat/merged.svg
export async function GET(req: Request, { params }: Ctx) {
  const { login, kind } = await params;
  if (!isValidLogin(login)) return new Response("Not a GitHub username.", { status: 404 });
  const size = Math.min(480, Math.max(48, Number(new URL(req.url).searchParams.get("size")) || 150));
  try {
    const b = (await badgesFor(login)).find((x) => x.kind === stripSvg(kind).toLowerCase());
    if (!b) return new Response("No such badge.", { status: 404 });
    return svgResponse(badgeSvg(b, { size, title: `@${login}: ${b.value} ${b.label}${b.earned ? "" : " (not earned yet)"}` }));
  } catch {
    return new Response("Couldn't reach GitHub.", { status: 503 });
  }
}
