import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const credential = await db.credential.findUnique({
    where: { id: params.id },
    include: {
      user: {
        select: {
          githubLogin: true,
          githubId: true,
          avatarUrl: true,
          name: true,
        },
      },
      repo: {
        select: {
          fullName: true,
          stars: true,
          ownerLogin: true,
        },
      },
    },
  });

  if (!credential) {
    return NextResponse.json(
      { error: "Credential not found" },
      { status: 404, headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }

  return NextResponse.json(credential, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
