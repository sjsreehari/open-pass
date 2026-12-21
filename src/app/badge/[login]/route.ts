import { passportTicket } from "@/lib/badge/render";
import { stripSvg, svgResponse } from "@/lib/badge/respond";
import { isValidLogin } from "@/lib/config";
import { getMergedPulls, GitHubError } from "@/lib/github";
import { buildStamps, countsTowardPassport } from "@/lib/passport";

type Ctx = { params: Promise<{ login: string }> };

// /badge/<login>.svg?theme=day|night
export async function GET(req: Request, { params }: Ctx) {
  const login = stripSvg((await params).login);
  const theme = new URL(req.url).searchParams.get("theme") === "night" ? "night" : "day";
  if (!isValidLogin(login)) return svgResponse(passportTicket({ login: "unknown", stamps: [], merges: 0, theme }), 404);
  try {
    const pulls = await getMergedPulls(login);
    const stamps = buildStamps(pulls);
    return svgResponse(passportTicket({ login, stamps, merges: pulls.filter(countsTowardPassport).length, theme }));
  } catch (e) {
    return svgResponse(passportTicket({ login, stamps: [], merges: 0, theme }), e instanceof GitHubError && e.code === "not_found" ? 404 : 503);
  }
}
