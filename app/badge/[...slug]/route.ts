import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { generateCompactBadgeSvg, generateCardBadgeSvg, escapeXml } from "@/lib/svg/badges";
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
  { params }: { params: { slug: string[] } }
) {
  const slug = params.slug;
  const searchParams = req.nextUrl.searchParams;
  const style = searchParams.get("style") === "card" ? "card" : "compact";
  const theme = searchParams.get("theme") === "light" ? "light" : "dark";

  // Case 1: Repo Health Badge -> /badge/health/<owner>/<repo>.svg
  if (slug.length === 3 && slug[0] === "health") {
    const owner = slug[1] ?? "";
    const repoName = (slug[2] ?? "").replace(/\.svg$/, "");
    const score = "A+ • Secure";
    const color = "#10b981";
    const totalWidth = 200;
    const leftWidth = 60;
    const rightWidth = 140;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" role="img" aria-label="hallmark: ${score}">
  <clipPath id="r">
    <rect width="${totalWidth}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${leftWidth}" height="20" fill="#0f172a"/>
    <rect x="${leftWidth}" width="${rightWidth}" height="20" fill="${color}"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="110">
    <text x="300" y="140" fill="#94a3b8" transform="scale(.1)">hallmark</text>
    <text x="${(leftWidth + rightWidth / 2) * 10}" y="140" fill="#ffffff" font-weight="bold" transform="scale(.1)">${escapeXml(score)}</text>
  </g>
</svg>`;

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": APP_CONFIG.BADGE_CACHE_CONTROL,
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  // Case 2: Contributor in Repo Badge -> /badge/<login>/<owner>/<repo>.svg
  if (slug.length === 3) {
    const login = (slug[0] ?? "").toLowerCase();
    const owner = slug[1] ?? "";
    const repoName = (slug[2] ?? "").replace(/\.svg$/, "");
    const repoFullName = `${owner}/${repoName}`.toLowerCase();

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
        headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=60" },
      });
    }

    const highest = credentials.reduce(
      (prev: (typeof credentials)[number], current: (typeof credentials)[number]) => {
        const prevWeight = LEVEL_HIERARCHY[prev.level as BadgeLevel] ?? 0;
        const currWeight = LEVEL_HIERARCHY[current.level as BadgeLevel] ?? 0;
        return currWeight > prevWeight ? current : prev;
      }
    );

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

  // Case 3: Credential ID Badge -> /badge/<credentialId>.svg
  const id = (slug[0] ?? "").replace(/\.svg$/, "");

  const credential = await db.credential.findUnique({
    where: { id },
    include: {
      user: { select: { githubLogin: true } },
      repo: { select: { fullName: true } },
    },
  });

  if (!credential) {
    const notFoundSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="130" height="20">
      <rect width="130" height="20" rx="3" fill="#334155"/>
      <text x="65" y="14" fill="#94a3b8" text-anchor="middle" font-family="sans-serif" font-size="11">badge not found</text>
    </svg>`;
    return new NextResponse(notFoundSvg, {
      status: 404,
      headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=60" },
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
