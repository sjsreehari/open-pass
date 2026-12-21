import { careerBadges, careerSeal } from "@/lib/badge/badges";
import { sealSvg } from "@/lib/badge/seal";
import { isValidLogin } from "@/lib/config";
import { image } from "@/lib/respond";

type Ctx = { params: Promise<{ login: string; kind: string }> };

// Career totals: /badge/<login>/merged.svg
export async function GET(req: Request, { params }: Ctx) {
  const { login, kind } = await params;
  const q = new URL(req.url).searchParams;
  return image(async () => {
    if (!isValidLogin(login)) return null;
    const b = (await careerBadges(login)).find((x) => x.kind === kind.replace(/\.svg$/i, "").toLowerCase());
    if (!b) return null;
    const title = `@${login}: ${b.value} ${b.label}${b.earned ? "" : " (not earned yet)"}`;
    return sealSvg({ ...careerSeal(login, b), shine: q.get("still") !== "1" }, title, Math.min(800, Math.max(60, Number(q.get("size")) || 180)));
  });
}
