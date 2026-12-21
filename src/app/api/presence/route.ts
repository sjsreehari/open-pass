import { presence } from "@/lib/presence";

// GET: how many people are looking right now. POST {id}: I'm still here.
const ID = /^[a-z0-9]{12,32}$/;
const json = (count: number) => Response.json({ count }, { headers: { "Cache-Control": "no-store" } });

export async function GET() {
  return json(await presence());
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof body?.id === "string" && ID.test(body.id) ? body.id : undefined;
  if (!id) return Response.json({ error: "bad id" }, { status: 400 });
  return json(await presence(id));
}
