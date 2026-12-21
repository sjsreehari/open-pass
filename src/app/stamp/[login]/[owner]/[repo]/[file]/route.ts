import { drawn, findStamp } from "@/lib/documents";
import { image } from "@/lib/respond";
import { strikeGif } from "@/lib/stamp/gif";
import { stampSvg, tileSvg } from "@/lib/stamp/render";
import { isKind } from "@/lib/work";

// /stamp/{login}/{owner}/{repo}/{kind}.svg   README tile
// /stamp/{login}/{owner}/{repo}/{kind}.gif   README tile, struck on a loop
// ...svg?bare=1                              just the ink, for our own pages
export async function GET(req: Request, { params }: { params: Promise<{ login: string; owner: string; repo: string; file: string }> }) {
  const { login, owner, repo, file } = await params;
  const [, kind, ext] = /^([a-z]+)\.(svg|gif)$/.exec(file) ?? [];
  const bare = new URL(req.url).searchParams.has("bare");
  return image(async () => {
    if (!kind || !isKind(kind)) return null;
    const s = await findStamp(login, owner, repo, kind);
    if (!s) return null;
    if (ext === "gif") return { buf: await drawn(`gif:${s.repo}`, s, () => strikeGif(s)), type: "image/gif" };
    return bare ? stampSvg(s) : tileSvg(s);
  });
}
