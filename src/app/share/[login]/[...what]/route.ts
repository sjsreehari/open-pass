import { careerBadges, findProjectBadge } from "@/lib/badge/badges";
import { isValidLogin, REPO_PART_RE } from "@/lib/config";
import { drawn, findStamp, loadPassport, loadVisa, visaInput } from "@/lib/documents";
import { isFormat } from "@/lib/formats";
import { badgePoster, careerPoster, passportPoster, posterSvg, stampPoster, toPoster, visaPoster, type Poster } from "@/lib/poster";
import type { Night } from "@/lib/poster-night";
import { image } from "@/lib/respond";
import { isPiece, tripPoster } from "@/lib/travel/art";
import { loadTrip } from "@/lib/travel/load";
import { isKind } from "@/lib/work";

type Ctx = { params: Promise<{ login: string; what: string[] }> };

async function subject(login: string, what: string[]): Promise<Poster | Night | null> {
  const [type, a, b, c] = what;
  if (type === "passport" && what.length === 1) return passportPoster(await loadPassport(login));
  if (type === "travel-back" && what.length === 2 && isPiece(a)) {
    const { trip } = await loadTrip(login);
    return trip && tripPoster(trip, a);
  }
  if (type === "career" && what.length === 2) {
    const [badge, p] = await Promise.all([careerBadges(login).then((l) => l.find((x) => x.kind === a && x.earned)), loadPassport(login)]);
    return badge ? careerPoster(p.profile.login, badge) : null;
  }
  if (!a || !b || !REPO_PART_RE.test(a) || !REPO_PART_RE.test(b)) return null;
  if (type === "visa" && what.length === 3) {
    const hit = await loadVisa(login, a, b);
    return hit && visaPoster(await visaInput(hit.passport.profile.login, hit.visa));
  }
  if (what.length !== 4 || !isKind(c)) return null;
  if (type === "badge") {
    const hit = await findProjectBadge(login, a, b, c);
    return hit && badgePoster(hit.login, hit.badge.repo, hit.badge.seal);
  }
  if (type === "stamp") {
    const s = await findStamp(login, a, b, c);
    return s && stampPoster(s);
  }
  return null;
}

// Pictures sized for each network:
//   /share/<login>/passport/story.png      /share/<login>/visa/<owner>/<repo>/post.png
//   /share/<login>/travel-back/ticket/story.png (or postcard, globe, id)
//   /share/<login>/badge/<owner>/<repo>/<kind>/x.png      /share/<login>/career/merged/linkedin.png
export async function GET(_req: Request, { params }: Ctx) {
  const { login, what } = await params;
  const format = (what.pop() ?? "").replace(/\.png$/, "");
  return image(async () => {
    if (!isValidLogin(login) || !isFormat(format)) return null;
    const poster = await subject(login, what);
    if (!poster) return null;
    return { buf: await drawn(`share:${what.join("/")}:${format}`, poster, () => toPoster(posterSvg(poster, format))), type: "image/png" as const };
  });
}
