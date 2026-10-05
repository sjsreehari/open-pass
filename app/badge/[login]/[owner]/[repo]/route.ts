import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { generateCompactBadgeSvg, generateCardBadgeSvg } from "@/lib/svg/badges";
import { APP_CONFIG, BadgeLevel, BadgeType } from "@/config/app";

export const dynamic = "force-dynamic";

const LEVEL_HIERARCHY: Record<BadgeLevel, number> = {
  bronze: 1,
  silver: 2,
  gold: 3,
  platinum: 4,
};

export async function GET(
  req: NextRequest,
  { params }: { params: { login: string; owner: string; repo: string } }
) {
  const login = params.login.toLowerCase();
  const repoName = params.repo.replace(/\.svg$/, "");
  const repoFullName = `${params.owner}/${repoName}`.toLowerCase();

  const searchParams = req.nextUrl.searchParams;
  const style = searchParams.get("style") === "card" ? "card" : "compact";
  const theme = searchParams.get("theme") === "light" ? "light" : "dark";

  // Find user and matching credentials
  const credentials = await db.credential.findMany({
    where: {
      user: { githubLogin: { equals: login, mode: "insensitive" } },
      repo: { fullName: { equals: repoFullName, mode: "insensitive" } },
      revokedAt: null,
    },
    include: {
      user: { select: { githubLogin: true } },
      repo: { select: { fullName: true } },
    },
  });

  if (!credentials || credentials.length === 0) {
    const notFoundSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="20">
      <rect width="140" height="20" rx="3" fill="#334155"/>
      <text x="70" y="14" fill="#94a3b8" text-anchor="middle" font-family="sans-serif" font-size="11">no badge earned</text>
    </svg>`;
    return new NextResponse(notFoundSvg, {
      status: 404,
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=60",
      },
    });
  }

  // Pick highest earned tier
  const highest = credentials.reduce((prev: (typeof credentials)[number], current: (typeof credentials)[number]) => {
    const prevWeight = LEVEL_HIERARCHY[prev.level as BadgeLevel] ?? 0;
    const currWeight = LEVEL_HIERARCHY[current.level as BadgeLevel] ?? 0;
    return currWeight > prevWeight ? current : prev;
  });

  const svg =
    style === "card"
      ? generateCardBadgeSvg({
          level: highest.level as BadgeLevel,
          type: highest.badgeType as BadgeType,
          username: highest.user.githubLogin,
          repo: highest.repo?.fullName,
          theme,
        })
      : generateCompactBadgeSvg({
          level: highest.level as BadgeLevel,
          type: highest.badgeType as BadgeType,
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
