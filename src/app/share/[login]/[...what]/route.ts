import sharp from "sharp";
import { careerBadges, findProjectBadge } from "@/lib/badge/badges";
import { isValidLogin, REPO_PART_RE } from "@/lib/config";
import { drawn, findStamp, loadPassport, loadVisa, stampInput, visaInput } from "@/lib/documents";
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
    if (!hit) return null;
    const who = hit.passport.profile.login;
    const [v, stamps] = await Promise.all([visaInput(who, hit.visa), Promise.all(hit.visa.work.slice(0, 3).map((w) => stampInput(who, hit.visa, w)))]);
    return visaPoster(v, stamps);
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
// The same with .webp is a small copy for the page.
export async function GET(_req: Request, { params }: Ctx) {
  const { login, what } = await params;
  const file = what.pop() ?? "", small = file.endsWith(".webp"), format = file.replace(/\.(png|webp)$/, "");
  return image(async () => {
    if (!isValidLogin(login) || !isFormat(format)) return null;
    const poster = await subject(login, what);
    if (!poster) return null;
    const png = await drawn(`share7:${what.join("/")}:${format}`, poster, async () => toPoster(await posterSvg(poster, format)));
    if (!small) return { buf: png, type: "image/png" as const };
    return { buf: await drawn(`sharewebp7:${what.join("/")}:${format}`, poster, () => sharp(png).resize({ width: 720 }).webp({ quality: 86 }).toBuffer()), type: "image/webp" as const };
  });
}
