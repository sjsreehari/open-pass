import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/config/app";

export const dynamic = "force-dynamic";

export async function GET() {
  const publicKey = process.env.SIGNING_PUBLIC_KEY;
  const keyId = process.env.SIGNING_KEY_ID ?? APP_CONFIG.ACTIVE_KEY_ID;

  if (!publicKey) {
    return NextResponse.json(
      { error: "Public key not configured on server" },
      { status: 500 }
    );
  }

  // JWK Set format for Ed25519 (RFC 8037)
  const jwks = {
    keys: [
      {
        kid: keyId,
        kty: "OKP",
        crv: "Ed25519",
        x: publicKey,
        use: "sig",
        alg: "EdDSA",
      },
    ],
  };

  return NextResponse.json(jwks, {
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
