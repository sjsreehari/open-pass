import { drawn, loadPassport } from "@/lib/documents";
import { image } from "@/lib/respond";
import { passportOg } from "@/lib/share";
import { toPng } from "@/lib/svg";

export async function GET(_req: Request, { params }: { params: Promise<{ login: string }> }) {
  const { login } = await params;
  return image(async () => {
    const svg = await passportOg(await loadPassport(login));
    return { buf: await drawn("og", svg, () => toPng(svg, 1200)), type: "image/png" };
  });
}
