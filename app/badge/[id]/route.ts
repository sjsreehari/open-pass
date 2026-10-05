import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { generateCompactBadgeSvg, generateCardBadgeSvg } from "@/lib/svg/badges";
import { APP_CONFIG, BadgeLevel, BadgeType } from "@/config/app";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  // Strip any trailing .svg extension
  const id = params.id.replace(/\.svg$/, "");

  const searchParams = req.nextUrl.searchParams;
  const style = searchParams.get("style") === "card" ? "card" : "compact";
  const theme = searchParams.get("theme") === "light" ? "light" : "dark";

  const credential = await db.credential.findUnique({
    where: { id },
    include: {
      user: { select: { githubLogin: true } },
      repo: { select: { fullName: true } },
    },
  });

  if (!credential) {
    // Return a sleek "not found" SVG
    const notFoundSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="130" height="20">
      <rect width="130" height="20" rx="3" fill="#334155"/>
      <text x="65" y="14" fill="#94a3b8" text-anchor="middle" font-family="sans-serif" font-size="11">badge not found</text>
    </svg>`;
    return new NextResponse(notFoundSvg, {
      status: 404,
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=60",
      },
    });
  }

  const isRevoked = Boolean(credential.revokedAt);

  const svg =
    style === "card"
      ? generateCardBadgeSvg({
          level: credential.level as BadgeLevel,
          type: credential.badgeType as BadgeType,
          username: credential.user.githubLogin,
          repo: credential.repo?.fullName,
          isRevoked,
          theme,
        })
      : generateCompactBadgeSvg({
          level: credential.level as BadgeLevel,
          type: credential.badgeType as BadgeType,
          isRevoked,
          theme,
        });

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": APP_CONFIG.BADGE_CACHE_CONTROL,
      "Access-Control-Allow-Origin": "*",
    },
  });
}
