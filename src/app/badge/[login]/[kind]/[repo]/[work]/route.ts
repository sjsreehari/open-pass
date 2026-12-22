import { findProjectBadge } from "@/lib/badge/badges";
import { sealSvg } from "@/lib/badge/seal";
import { isValidLogin, REPO_PART_RE } from "@/lib/config";
import { image } from "@/lib/respond";

type Ctx = { params: Promise<{ login: string; kind: string; repo: string; work: string }> };

// /badge/<login>/<owner>/<repo>/<work>.svg   (`kind` holds the owner: Next wants one name per position)
export async function GET(req: Request, { params }: Ctx) {
  const { login, kind: owner, repo, work } = await params;
  const q = new URL(req.url).searchParams;
  return image(async () => {
    if (!isValidLogin(login) || !REPO_PART_RE.test(owner) || !REPO_PART_RE.test(repo)) return null;
    const hit = await findProjectBadge(login, owner, repo, work.replace(/\.svg$/, "").toLowerCase());
    if (!hit) return null;
    const { seal, title } = hit.badge;
    return sealSvg({ ...seal, shine: q.get("still") !== "1" }, `@${hit.login}. ${title}. Verify on Open Pass.`, Math.min(800, Math.max(60, Number(q.get("size")) || 180)));
  });
}
