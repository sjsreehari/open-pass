import { presence } from "@/lib/presence";
import { within } from "@/lib/visitor";

// GET: how many people are looking right now. POST {id}: I'm still here.
const ID = /^[a-z0-9]{12,32}$/;
const json = (count: number, cache = "no-store") => Response.json({ count }, { headers: { "Cache-Control": cache } });

/** The JSON body, or null when it's broken or bigger than a tab id could ever need. */
async function read(req: Request): Promise<unknown> {
  let text = "";
  const utf8 = new TextDecoder();
  try {
    for await (const part of (req.body ?? []) as unknown as AsyncIterable<Uint8Array>) {
      text += utf8.decode(part, { stream: true });
      if (text.length > 200) return null;
    }
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function GET() {
  // everyone who asks within half a minute shares one answer, so a busy day costs no more than a quiet one
  return json(await presence(), "public, max-age=0, s-maxage=30");
}

export async function POST(req: Request) {
  // only our own pages may count people
  const from = req.headers.get("sec-fetch-site");
  if (from && from !== "same-origin") return Response.json({ error: "not from here" }, { status: 403 });
  // a tab beats once a minute, so this leaves room for a full campus on one address
  if (!(await within("beat", 600))) return Response.json({ error: "slow down" }, { status: 429 });
  const body = (await read(req)) as { id?: unknown } | null;
  const id = typeof body?.id === "string" && ID.test(body.id) ? body.id : undefined;
  if (!id) return Response.json({ error: "bad id" }, { status: 400 });
  return json(await presence(id));
}
