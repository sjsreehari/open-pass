import { NextRequest, NextResponse } from "next/server";
import { verifyCredentialById } from "@/lib/credentials/verifier";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const ip = req.headers.get("x-forwarded-for") ?? req.ip ?? "127.0.0.1";
  const userAgent = req.headers.get("user-agent") ?? "unknown";

  const result = await verifyCredentialById(params.id, ip, userAgent);

  if (!result) {
    return NextResponse.json(
      { error: "Credential not found", valid: false },
      {
        status: 404,
        headers: { "Access-Control-Allow-Origin": "*" },
      }
    );
  }

  return NextResponse.json(result, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
