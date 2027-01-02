import { chosenBadges, projectBadges } from "@/lib/badge/badges";
import { SEAL, sealBody } from "@/lib/badge/seal";
import { isValidLogin, ROW_MAX } from "@/lib/config";
import { loadPassport } from "@/lib/documents";
import { image } from "@/lib/respond";
import { esc } from "@/lib/stamp/render";

type Ctx = { params: Promise<{ login: string }> };

// /badge/<login>.svg : the best project badges in one row, for the top of a README
// /badge/<login>.svg?show=<owner>/<repo>,<owner>/<repo> : the same for the projects someone picked
export async function GET(req: Request, { params }: Ctx) {
  const login = (await params).login.replace(/\.svg$/i, "");
  const show = new URL(req.url).searchParams.get("show");
  return image(async () => {
    if (!isValidLogin(login)) return null;
    const p = await loadPassport(login);
    const row = show ? await chosenBadges(p, show.split(","), ROW_MAX) : await projectBadges(p, ROW_MAX);
    if (!row.length) return null;
    const w = 164, h = Math.round((w * SEAL.h) / SEAL.w), W = row.length * w;
    const title = esc(`@${p.profile.login} on Open Pass: ${row.map((b) => b.title).join(", ")}`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${title}"><title>${title}</title>${row.map((b, i) => `<svg x="${i * w}" width="${w}" height="${h}" viewBox="0 0 ${SEAL.w} ${SEAL.h}">${sealBody({ ...b.seal, uid: `r${i}`, shine: false })}</svg>`).join("")}</svg>`;
  });
}
