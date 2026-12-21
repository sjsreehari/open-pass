import { badgesFor } from "@/lib/badge/data";
import { badgeShelf } from "@/lib/badge/pins";
import { stripSvg, svgResponse } from "@/lib/badge/respond";
import { isValidLogin } from "@/lib/config";

type Ctx = { params: Promise<{ login: string }> };

// /badge/<login>.svg : every earned badge in one row, for a README
export async function GET(_req: Request, { params }: Ctx) {
  const login = stripSvg((await params).login);
  if (!isValidLogin(login)) return new Response("Not a GitHub username.", { status: 404 });
  try {
    return svgResponse(badgeShelf(login, await badgesFor(login)));
  } catch {
    return new Response("Couldn't reach GitHub.", { status: 503 });
  }
}
