import sharp from "sharp";
import { isValidLogin } from "@/lib/config";
import { drawn } from "@/lib/documents";
import { isFormat } from "@/lib/formats";
import { image } from "@/lib/respond";
import { forPaint } from "@/lib/svg";
import { cardSvg } from "@/lib/travel/cards";
import { isLook, SUN, sunOf, type CardStyle } from "@/lib/travel/looks";
import { loadTrip } from "@/lib/travel/load";

// /travel-back/<login>/card/<style>-<colour>/story.png    (or post, linkedin, x) to share
// /travel-back/<login>/card/<style>-<colour>/post.webp    the same picture, small, for the page
// An earlier year comes in through [piece]/[...what]
export async function GET(_req: Request, { params }: { params: Promise<{ login: string; look: string; file: string; year?: number }> }) {
  const { login, look, file, year } = await params;
  const [name, ext] = file.split(".");
  return image(async () => {
    if (!isValidLogin(login) || !isLook(look) || !isFormat(name) || (ext !== "png" && ext !== "webp")) return null;
    const [style, colour] = look.split("-") as [CardStyle, string];
    const { trip, own } = await loadTrip(login, year), from = style === "year" ? own && { own, ink: SUN[sunOf(colour)] } : trip;
    if (!from) return null;
    const png = await drawn(`card5png:${look}:${name}`, from, async () => sharp(forPaint((await cardSvg({ trip, own }, style, colour, name))!)).removeAlpha().png({ compressionLevel: 8 }).toBuffer());
    if (ext === "png") return { buf: png, type: "image/png" as const };
    return { buf: await drawn(`card5webp:${look}:${name}`, from, () => sharp(png).resize({ width: 720 }).webp({ quality: 86 }).toBuffer()), type: "image/webp" as const };
  });
}
