import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { APP_CONFIG, BadgeLevel } from "@/config/app";
import { escapeXml } from "@/lib/svg/badges";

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
      },
    },
  });

  const count = user?.credentials.length ?? 0;
  const username = escapeXml(params.login);

  // Find highest tier
  let highestTier: BadgeLevel = "bronze";
  if (user?.credentials.some((c: { level: string }) => c.level === "platinum")) highestTier = "platinum";
  else if (user?.credentials.some((c: { level: string }) => c.level === "gold")) highestTier = "gold";
  else if (user?.credentials.some((c: { level: string }) => c.level === "silver")) highestTier = "silver";

  const tierColors = {
    bronze: "#cd7f32",
    silver: "#94a3b8",
    gold: "#f59e0b",
    platinum: "#06b6d4",
  };

  const badgeColor = tierColors[highestTier];
  const summaryText = count === 0 ? "no badges" : `${count} verified badge${count === 1 ? "" : "s"}`;
  const totalWidth = 260;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="28" role="img" aria-label="Hallmark: @${username} (${summaryText})">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#020617"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <rect width="${totalWidth}" height="28" rx="6" fill="url(#g)" stroke="#334155" stroke-width="1"/>
  
  <!-- Left Shield Emblem -->
  <g transform="translate(8, 5)">
    <path d="M 9,1 L 16,5 L 16,13 L 9,17 L 2,13 L 2,5 Z" fill="${badgeColor}" stroke="#ffffff" stroke-width="0.8"/>
  </g>

  <!-- Product & Handle -->
  <text x="32" y="18" fill="#ffffff" font-family="system-ui, sans-serif" font-size="11" font-weight="700">
    ${APP_CONFIG.APP_NAME}
  </text>
  <text x="88" y="18" fill="#64748b" font-family="ui-monospace, monospace" font-size="11">
    /@${username}
  </text>

  <!-- Count Pill -->
  <rect x="175" y="4" width="77" height="20" rx="4" fill="${badgeColor}" fill-opacity="0.2"/>
  <text x="213.5" y="18" fill="${badgeColor}" font-family="ui-monospace, monospace" font-size="10" font-weight="700" text-anchor="middle">
    ${count} verified
  </text>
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
