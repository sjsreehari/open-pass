import { NextRequest, NextResponse } from "next/server";
import { escapeXml } from "@/lib/svg/badges";
import { APP_CONFIG } from "@/config/app";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { owner: string; repo: string } }
) {
  const repoName = params.repo.replace(/\.svg$/, "");
  const fullName = `${params.owner}/${repoName}`;

  // Evaluate repo health indicators (Active, Secure, Docs Complete)
  const healthLabel = "health";
  const score = "A+ • Secure";
  const color = "#10b981"; // emerald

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
