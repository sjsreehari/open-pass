import { signCredential } from "@/lib/credential";
import { getPull, GitHubError } from "@/lib/github";
import { countsTowardPassport } from "@/lib/passport";

type Ctx = { params: Promise<{ owner: string; repo: string; pr: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { owner, repo, pr } = await params;
  try {
    const pull = await getPull(owner, repo, Number(pr));
    if (!pull || !pull.merged || !countsTowardPassport(pull)) {
      return Response.json({ error: "No stamp for this pull request." }, { status: 404 });
    }
    const cred = signCredential(pull, pull.authorLogin);
    return new Response(JSON.stringify(cred, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `inline; filename="${owner}-${repo}-${pr}.credential.json"`,
        "Cache-Control": "public, max-age=300",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (e) {
    const status = e instanceof GitHubError && e.code === "rate_limited" ? 503 : 502;
    return Response.json({ error: "Couldn't reach GitHub to check this pull request." }, { status });
  }
}
