import { getCrew } from "@/lib/github";

// GET: who has had a change merged into Open Pass itself, for the page under the page.
export async function GET() {
  const names = await getCrew().catch(() => null);
  // when GitHub won't say, the page does without and asks again next time
  return Response.json({ names: names ?? [] }, { headers: { "Cache-Control": names ? "public, max-age=600, s-maxage=3600" : "no-store" } });
}
