import { wholeCrew } from "@/lib/crew";
import { getCrew } from "@/lib/github";

// GET: who made Open Pass itself, for the page under the page.
export async function GET() {
  const merged = await getCrew().catch(() => null);
  // when GitHub won't say, the team is still here, and we ask again next time
  return Response.json({ crew: wholeCrew(merged ?? []) }, { headers: { "Cache-Control": merged ? "public, max-age=600, s-maxage=3600" : "no-store" } });
}
