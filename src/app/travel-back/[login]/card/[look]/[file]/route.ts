import { isValidLogin } from "@/lib/config";
import { drawn } from "@/lib/documents";
import { isFormat } from "@/lib/formats";
import { image } from "@/lib/respond";
import { toPng } from "@/lib/svg";
import { cardSvg } from "@/lib/travel/cards";
import { isLook, type CardColour, type CardStyle } from "@/lib/travel/looks";
import { loadTrip } from "@/lib/travel/load";
import { FORMATS } from "@/lib/formats";

// /travel-back/<login>/card/<style>-<colour>/card.svg     the card, for the story itself
// /travel-back/<login>/card/<style>-<colour>/story.png    (or post, linkedin, x) to share
export async function GET(_req: Request, { params }: { params: Promise<{ login: string; look: string; file: string }> }) {
  const { login, look, file } = await params;
  const [name, ext] = file.split(".");
  return image(async () => {
    if (!isValidLogin(login) || !isLook(look)) return null;
    const [style, colour] = look.split("-") as [CardStyle, CardColour];
    const { trip } = await loadTrip(login);
    if (!trip) return null;
    if (name === "card" && ext === "svg") return drawn(`card:${look}`, trip, async () => cardSvg(trip, style, colour, "card"));
    if (ext !== "png" || !isFormat(name)) return null;
    const buf = await drawn(`cardpng:${look}:${name}`, trip, () => toPng(cardSvg(trip, style, colour, name), FORMATS[name].w));
    return { buf, type: "image/png" as const };
  });
}
