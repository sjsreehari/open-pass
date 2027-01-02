import { isValidLogin } from "@/lib/config";
import { GitHubError, lookForMerges } from "@/lib/github";
import { within } from "@/lib/visitor";

const say = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// POST: has GitHub got merges this passport doesn't show yet? If so, the next page view reads them.
export async function POST(_req: Request, { params }: { params: Promise<{ login: string }> }) {
  const { login } = await params;
  if (!isValidLogin(login)) return say({ error: "not a username" }, 400);
  try {
    if (!(await within("check", 20))) return say({ error: "slow down" }, 429);
    return say({ more: await lookForMerges(login) });
  } catch (e) {
    if (e instanceof GitHubError) return say({ error: e.message }, e.code === "not_found" ? 404 : 503);
    console.error(e);
    return say({ error: "couldn't read this" }, 500);
  }
}
