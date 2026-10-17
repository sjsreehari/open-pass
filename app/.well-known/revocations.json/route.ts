import { NextResponse } from "next/server";
import db from "@/lib/db";
import { signCredential, UnsignedCredential } from "@/lib/crypto/signing";
import { APP_CONFIG } from "@/config/app";

export const dynamic = "force-dynamic";

export async function GET() {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const privateKey = process.env.SIGNING_PRIVATE_KEY;
  const keyId = process.env.SIGNING_KEY_ID || APP_CONFIG.ACTIVE_KEY_ID;

  if (!privateKey) {
    return NextResponse.json(
      { error: "Signing key not configured on server" },
      { status: 500 }
    );
  }

  // Fetch all revoked credentials from database
  const revokedRecords = await db.credential.findMany({
    where: {
      revokedAt: { not: null },
    },
    select: {
      id: true,
      revokedAt: true,
      revokedReason: true,
    },
    orderBy: { revokedAt: "desc" },
  });

  const revokedCredentials = revokedRecords.map((r) => ({
    id: `${appUrl}/v/${r.id}`,
    credentialId: r.id,
    revokedAt: r.revokedAt!.toISOString(),
    reason: r.revokedReason ?? "Revoked by issuer",
  }));

  const unsignedList: UnsignedCredential = {
    "@context": [
      "https://www.w3.org/ns/credentials/v2",
      "https://w3id.org/security/data-integrity/v2",
    ],
    id: `${appUrl}/.well-known/revocations.json`,
    type: ["RevocationList", "VerifiableCredential"],
    issuer: {
      id: appUrl,
      name: APP_CONFIG.ISSUER_NAME,
    },
    validFrom: new Date().toISOString(),
    credentialSubject: {
      id: `${appUrl}/.well-known/revocations.json#list`,
      githubLogin: "system",
      githubId: 0,
      achievement: {
        badgeType: "repo",
        level: "bronze",
        repo: null,
        criteria: "Hallmark Credential Revocation List",
        evidence: {
          revokedCount: revokedCredentials.length,
          revokedCredentials,
        },
      },
    },
  };

  const { signed } = await signCredential(unsignedList, privateKey, keyId, appUrl);

  return NextResponse.json(signed, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
