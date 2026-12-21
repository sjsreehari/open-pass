import { signStamp } from "@/lib/credential";
import { isDemo } from "@/lib/demo";
import { loadVisa } from "@/lib/documents";
import { GitHubError } from "@/lib/github";

// The signed record behind one stamp. The demo contributor is never signed.
export async function GET(_req: Request, { params }: { params: Promise<{ login: string; owner: string; repo: string; kind: string }> }) {
  const { login, owner, repo, kind } = await params;
  if (isDemo(login)) return Response.json({ error: "Sample stamps aren't signed." }, { status: 404 });
  try {
    const hit = await loadVisa(login, owner, repo);
    const stamp = hit?.visa.work.find((w) => w.kind === kind);
    if (!hit || !stamp) return Response.json({ error: "No such stamp." }, { status: 404 });
    return Response.json(signStamp(hit.passport.profile.login, hit.visa.repo, stamp), {
      headers: { "Cache-Control": "public, max-age=300", "Access-Control-Allow-Origin": "*", "Content-Disposition": `inline; filename="${repo}-${kind}.json"` },
    });
  } catch (e) {
    const known = e instanceof GitHubError;
    return Response.json({ error: known ? e.message : "Couldn't sign this." }, { status: known && e.code === "not_found" ? 404 : 503 });
  }
}
