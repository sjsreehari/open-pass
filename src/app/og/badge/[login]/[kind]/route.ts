import { careerBadges } from "@/lib/badge/badges";
import { isValidLogin } from "@/lib/config";
import { drawn, loadPassport } from "@/lib/documents";
import { careerPoster, passportPoster, posterSvg, toPoster } from "@/lib/poster";
import { image } from "@/lib/respond";

type Ctx = { params: Promise<{ login: string; kind: string }> };

// Link preview for the badges page: /og/badge/<login>/<kind|all>
export async function GET(_req: Request, { params }: Ctx) {
  const { login, kind } = await params;
  return image(async () => {
    if (!isValidLogin(login)) return null;
    const p = await loadPassport(login);
    const one = kind === "all" ? null : (await careerBadges(login)).find((b) => b.kind === kind && b.earned);
    const poster = one ? careerPoster(p.profile.login, one) : await passportPoster(p);
    return { buf: await drawn("og-badge3", poster, async () => toPoster(await posterSvg(poster, "linkedin"))), type: "image/png" as const };
  });
}
