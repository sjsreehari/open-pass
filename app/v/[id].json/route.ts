import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  // Extract id (stripping any .json suffix if matched via dynamic catchall)
  const id = params.id.replace(/\.json$/, "");

  const credential = await db.credential.findUnique({
    where: { id },
  });

  if (!credential) {
    return NextResponse.json(
      { error: "Credential not found" },
      { status: 404 }
    );
  }

  // Return the W3C OpenBadges 3.0 signed Verifiable Credential document
  return NextResponse.json(credential.json, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Content-Hash": credential.contentHash,
      "X-Key-Id": credential.keyId,
    },
  });
}
