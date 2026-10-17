import { NextResponse } from "next/server";
import { defaultKeyRegistry } from "@/lib/crypto/signer";

export const dynamic = "force-dynamic";

export async function GET() {
  const keys = await defaultKeyRegistry.getAllPublicKeys();

  if (keys.length === 0) {
    return NextResponse.json(
      { error: "No public keys configured on server" },
      { status: 500 }
    );
  }

  // JWK Set format for Ed25519 (RFC 8037)
  const jwks = { keys };

  return NextResponse.json(jwks, {
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
