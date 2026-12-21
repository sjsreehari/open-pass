import { loadPassport } from "@/lib/documents";
import { image } from "@/lib/respond";
import { passportStrip } from "@/lib/share";

// /passport/{login}.svg: the wide README banner
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const login = (await params).file.replace(/\.svg$/, "");
  return image(async () => passportStrip(await loadPassport(login)));
}
