import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  const body = (await req.json()) as { isPublic?: boolean };

  if (typeof body.isPublic !== "boolean") {
    return NextResponse.json({ error: "Invalid isPublic boolean" }, { status: 400 });
  }

  const credential = await db.credential.findUnique({
    where: { id: params.id },
  });

  if (!credential) {
    return NextResponse.json({ error: "Credential not found" }, { status: 404 });
  }

  // Update visibility
  const updated = await db.credential.update({
    where: { id: params.id },
    data: { isPublic: body.isPublic },
  });

  return NextResponse.json({ success: true, isPublic: updated.isPublic });
}
