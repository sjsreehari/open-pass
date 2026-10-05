import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { login: string } }
) {
  const login = params.login.toLowerCase();

  const user = await db.user.findFirst({
    where: { githubLogin: { equals: login, mode: "insensitive" } },
    include: {
      credentials: {
        where: { isPublic: true, revokedAt: null },
        include: { repo: true },
        orderBy: { issuedAt: "desc" },
      },
    },
  });

  if (!user) {
    return NextResponse.json([], {
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  }

  return NextResponse.json(user.credentials, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    },
  });
}
