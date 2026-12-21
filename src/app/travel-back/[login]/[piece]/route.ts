import { isValidLogin } from "@/lib/config";
import { drawn } from "@/lib/documents";
import { image } from "@/lib/respond";
import { drawPiece, isPiece, pieceSvg } from "@/lib/travel/art";
import { loadTrip } from "@/lib/travel/load";

// /travel-back/<login>/ticket.svg, postcard.svg, globe.svg or id.svg
export async function GET(_req: Request, { params }: { params: Promise<{ login: string; piece: string }> }) {
  const { login, piece: file } = await params;
  const piece = file.replace(/\.svg$/, "");
  return image(async () => {
    if (!isValidLogin(login) || !isPiece(piece)) return null;
    const { trip } = await loadTrip(login);
    return trip && drawn(`trip:${piece}`, trip, async () => pieceSvg(await drawPiece(trip, piece), `@${trip.login}, Travel Back ${trip.year}`));
  });
}
