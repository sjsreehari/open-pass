import { boardingPass } from "@/lib/badge/render";
import { stripSvg, svgResponse } from "@/lib/badge/respond";
import { appUrl } from "@/lib/config";
import { getMergedPulls, getPull } from "@/lib/github";
import { buildStamps, countsTowardPassport } from "@/lib/passport";

type Ctx = { params: Promise<{ owner: string; repo: string; pr: string }> };

// /pass/<owner>/<repo>/<pr>.svg: the boarding pass for one stamp
export async function GET(_req: Request, { params }: Ctx) {
  const { owner, repo, pr } = await params;
  const number = Number(stripSvg(pr));
  try {
    const pull = await getPull(owner, repo, number);
    if (!pull || !pull.merged || !countsTowardPassport(pull)) return new Response("No stamp for this pull request.", { status: 404 });
    const pulls = await getMergedPulls(pull.authorLogin).catch(() => []);
    const stamp = buildStamps(pulls).find((s) => s.repo.toLowerCase() === pull.repo.toLowerCase());
    return svgResponse(
      boardingPass({
        login: pull.authorLogin,
        repo: pull.repo,
        pr: number,
        mergedAt: pull.mergedAt,
        tier: stamp?.tier ?? "entry",
        merges: stamp?.pulls.length ?? 1,
        verifyPath: `${new URL(appUrl()).host}/v/${owner}/${repo}/${number}`,
      }),
    );
  } catch {
    return new Response("Couldn't reach GitHub.", { status: 503 });
  }
}
