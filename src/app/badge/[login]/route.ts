import { projectBadges } from "@/lib/badge/badges";
import { SEAL, sealBody } from "@/lib/badge/seal";
import { isValidLogin } from "@/lib/config";
import { loadPassport } from "@/lib/documents";
import { image } from "@/lib/respond";
import { esc } from "@/lib/stamp/render";

type Ctx = { params: Promise<{ login: string }> };

// /badge/<login>.svg : the best project badges in one row, for the top of a README
export async function GET(_req: Request, { params }: Ctx) {
  const login = (await params).login.replace(/\.svg$/i, "");
  return image(async () => {
    if (!isValidLogin(login)) return null;
    const p = await loadPassport(login);
    const row = (await projectBadges(p)).slice(0, 5);
    if (!row.length) return null;
    const w = 164, h = Math.round((w * SEAL.h) / SEAL.w), W = row.length * w;
    const title = esc(`@${p.profile.login} on Upstream: ${row.map((b) => b.title).join(", ")}`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${title}"><title>${title}</title>${row.map((b, i) => `<svg x="${i * w}" width="${w}" height="${h}" viewBox="0 0 ${SEAL.w} ${SEAL.h}">${sealBody({ ...b.seal, uid: `r${i}`, shine: false })}</svg>`).join("")}</svg>`;
  });
}
