import { isValidLogin } from "@/lib/config";
import { image } from "@/lib/respond";
import { coverSvg } from "@/lib/share";

// /cover/{login}.svg
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const login = (await params).file.replace(/\.svg$/, "");
  return image(async () => (isValidLogin(login) ? coverSvg(login) : null));
}
