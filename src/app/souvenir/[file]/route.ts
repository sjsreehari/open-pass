import sharp from "sharp";
import { drawn } from "@/lib/documents";
import { isFormat } from "@/lib/formats";
import { toPoster } from "@/lib/poster";
import { image } from "@/lib/respond";
import { souvenirPicture, souvenirSvg } from "@/lib/souvenir";

type Ctx = { params: Promise<{ file: string }> };

// The stamp for finding the hidden page. The same for everyone, and about nobody.
//   /souvenir/stamp.svg      /souvenir/story.png (or post, linkedin, x; .webp is a small copy)
export async function GET(_req: Request, { params }: Ctx) {
  const { file } = await params;
  return image(async () => {
    if (file === "stamp.svg") return souvenirSvg();
    const [, format = "", type] = /^(\w+)\.(png|webp)$/.exec(file) ?? [];
    if (!isFormat(format)) return null;
    const png = await drawn(`souvenir1:${format}`, format, () => toPoster(souvenirPicture(format)));
    return type === "png" ? { buf: png, type: "image/png" as const } : { buf: await drawn(`souvenirwebp1:${format}`, format, () => sharp(png).resize({ width: 720 }).webp({ quality: 86 }).toBuffer()), type: "image/webp" as const };
  });
}
