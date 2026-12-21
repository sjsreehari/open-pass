import { drawn, findStamp } from "@/lib/documents";
import { image } from "@/lib/respond";
import { stampOg } from "@/lib/share";
import { toPng } from "@/lib/svg";
import { isKind } from "@/lib/work";

export async function GET(_req: Request, { params }: { params: Promise<{ login: string; owner: string; repo: string; kind: string }> }) {
  const { login, owner, repo, kind } = await params;
  return image(async () => {
    if (!isKind(kind)) return null;
    const s = await findStamp(login, owner, repo, kind);
    return s ? { buf: await drawn(`og:${s.repo}`, s, () => toPng(stampOg(s), 1200)), type: "image/png" } : null;
  });
}
