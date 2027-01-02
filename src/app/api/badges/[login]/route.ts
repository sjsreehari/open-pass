import { badgeProjects, careerBadges } from "@/lib/badge/badges";
import { isValidLogin } from "@/lib/config";
import { loadPassport } from "@/lib/documents";
import { GitHubError } from "@/lib/github";
import { within } from "@/lib/visitor";

const no = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

// GET: which badges someone has really earned, and from which projects, so the badge maker never offers one that says 0.
export async function GET(_req: Request, { params }: { params: Promise<{ login: string }> }) {
  const { login } = await params;
  if (!isValidLogin(login)) return no("not a username", 400);
  try {
    if (!(await within("badges", 600))) return no("slow down", 429);
    const [p, all] = await Promise.all([loadPassport(login), careerBadges(login)]);
    return Response.json({ stamps: p.visas.length, earned: all.filter((b) => b.earned).map((b) => b.kind), projects: badgeProjects(p) }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } });
  } catch (e) {
    if (e instanceof GitHubError) return no(e.message, e.code === "not_found" ? 404 : 503);
    console.error(e);
    return no("couldn't read this", 500);
  }
}
