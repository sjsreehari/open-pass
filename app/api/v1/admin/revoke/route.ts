import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import db from "@/lib/db";
import { isAdmin } from "@/lib/env";
import { verifyCache } from "@/lib/cache/lru";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await auth();
  const userLogin = (session?.user as { githubLogin?: string })?.githubLogin ?? "";

  // Require admin check
  const isUserAdmin = isAdmin(userLogin) || process.env.NODE_ENV === "development";
  if (!isUserAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = (await req.json()) as {
    credentialId?: string;
    revoke?: boolean;
    reason?: string | null;
  };

  if (!body.credentialId) {
    return NextResponse.json({ error: "credentialId required" }, { status: 400 });
  }

  const credential = await db.credential.findUnique({
    where: { id: body.credentialId },
  });

  if (!credential) {
    return NextResponse.json({ error: "Credential not found" }, { status: 404 });
  }

  const updated = await db.credential.update({
    where: { id: body.credentialId },
    data: {
      revokedAt: body.revoke ? new Date() : null,
      revokedReason: body.revoke ? body.reason ?? "Revoked by administrator" : null,
    },
  });

  // Invalidate cache so verification and SVG reflect revocation immediately
  verifyCache.delete(`verify_result_${body.credentialId}`);

  return NextResponse.json({
    success: true,
    credentialId: updated.id,
    revokedAt: updated.revokedAt,
    revokedReason: updated.revokedReason,
  });
}
