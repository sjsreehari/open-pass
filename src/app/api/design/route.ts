import { REPO_PART_RE } from "@/lib/config";
import { getRepoFacts, GitHubError } from "@/lib/github";
import { getDesign } from "@/lib/design/store";

// GET /api/design?repo=owner/name: the design a project uses right now
export async function GET(req: Request) {
  const [owner, name, extra] = (new URL(req.url).searchParams.get("repo") ?? "").split("/");
  if (extra !== undefined || !REPO_PART_RE.test(owner ?? "") || !REPO_PART_RE.test(name ?? "")) {
    return Response.json({ error: "Write the project as owner/name." }, { status: 400 });
  }
  let facts: Awaited<ReturnType<typeof getRepoFacts>> = null;
  try {
    facts = await getRepoFacts(owner, name);
  } catch (e) {
    if (e instanceof GitHubError && e.code === "rate_limited") return Response.json({ error: e.message }, { status: 429, headers: { "Cache-Control": "no-store" } });
  }
  const repo = facts?.repo ?? `${owner}/${name}`;
  return Response.json({ repo, branch: facts?.branch ?? null, design: await getDesign(repo, facts?.ownerAvatar ?? "") }, { headers: { "Cache-Control": "no-store" } });
}
