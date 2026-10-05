import { NextRequest, NextResponse } from "next/server";
import db from "@/lib/db";
import { Resvg } from "@resvg/resvg-js";
import QRCode from "qrcode";
import { APP_CONFIG } from "@/config/app";

export const dynamic = "force-dynamic";

const TIER_COLORS = {
  bronze: { grad1: "#cd7f32", grad2: "#78350f", glow: "#cd7f32", text: "#fde047" },
  silver: { grad1: "#cbd5e1", grad2: "#475569", glow: "#e2e8f0", text: "#ffffff" },
  gold: { grad1: "#f59e0b", grad2: "#b45309", glow: "#fbbf24", text: "#fef3c7" },
  platinum: { grad1: "#06b6d4", grad2: "#0369a1", glow: "#38bdf8", text: "#e0f2fe" },
};

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params.id.replace(/\.png$/, "");

  const credential = await db.credential.findUnique({
    where: { id },
    include: {
      user: true,
      repo: true,
    },
  });

  if (!credential) {
    return new NextResponse("Credential not found", { status: 404 });
  }

  const hostUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${hostUrl}/v/${id}`;

  // Generate QR code data URL pointing to the verify page
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    margin: 1,
    width: 140,
    color: {
      dark: "#38bdf8",
      light: "#00000000",
    },
  });

  const level = (credential.level as keyof typeof TIER_COLORS) || "bronze";
  const colors = TIER_COLORS[level] || TIER_COLORS.bronze;
  const username = credential.user.githubLogin;
  const repoName = credential.repo?.fullName ?? "Open Source";
  const issuedDate = new Date(credential.issuedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const criteriaText = credential.criteriaKey.replace(/_/g, " ").toUpperCase();

  // Create 1200x630 SVG template
  const svg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Background gradient -->
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#020617"/>
        <stop offset="50%" stop-color="#090d16"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>

      <!-- Badge metallic gradient -->
      <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${colors.grad1}"/>
        <stop offset="100%" stop-color="${colors.grad2}"/>
      </linearGradient>

      <!-- Ambient Glow Filter -->
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="${colors.glow}" flood-opacity="0.35"/>
      </filter>
    </defs>

    <!-- Canvas Background -->
    <rect width="1200" height="630" fill="url(#bg)"/>

    <!-- Subtle Grid Overlay -->
    <g opacity="0.05" stroke="#ffffff" stroke-width="1">
      <path d="M 0,105 L 1200,105 M 0,210 L 1200,210 M 0,315 L 1200,315 M 0,420 L 1200,420 M 0,525 L 1200,525" />
      <path d="M 200,0 L 200,630 M 400,0 L 400,630 M 600,0 L 600,630 M 800,0 L 800,630 M 1000,0 L 1000,630" />
    </g>

    <!-- Outer Decorative Border Frame -->
    <rect x="24" y="24" width="1152" height="582" rx="24" fill="none" stroke="#334155" stroke-width="2" opacity="0.8"/>

    <!-- Top Branding Header -->
    <g transform="translate(80, 80)">
      <rect width="44" height="44" rx="10" fill="#06b6d4" />
      <path d="M 22,12 L 32,16 L 32,26 L 22,32 L 12,26 L 12,16 Z" fill="#020617"/>
      <text x="60" y="32" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="900" letter-spacing="-0.5">
        ${APP_CONFIG.APP_NAME}
      </text>
      <text x="210" y="30" fill="#38bdf8" font-family="ui-monospace, monospace" font-size="13" font-weight="700" letter-spacing="2">
        VERIFIABLE CREDENTIAL
      </text>
    </g>

    <!-- Central Badge Shield Emblem -->
    <g transform="translate(120, 210)" filter="url(#glow)">
      <!-- Hexagonal Shield Base -->
      <path d="M 120,20 L 210,65 L 210,185 L 120,250 L 30,185 L 30,65 Z" fill="url(#badgeGrad)" stroke="#ffffff" stroke-width="4" stroke-opacity="0.3"/>
      <!-- Inner Ring -->
      <path d="M 120,35 L 195,73 L 195,175 L 120,230 L 45,175 L 45,73 Z" fill="none" stroke="#ffffff" stroke-width="2" stroke-opacity="0.4"/>
      <!-- Center Star Icon -->
      <text x="120" y="160" fill="#ffffff" font-family="system-ui, sans-serif" font-size="70" font-weight="900" text-anchor="middle">
        ★
      </text>
    </g>

    <!-- Badge Info & Recipient Block -->
    <g transform="translate(420, 210)">
      <!-- Badge Level Tag -->
      <rect width="180" height="34" rx="8" fill="#1e293b" stroke="#334155"/>
      <text x="90" y="22" fill="${colors.grad1}" font-family="ui-monospace, monospace" font-size="13" font-weight="800" text-anchor="middle" letter-spacing="2">
        ${level.toUpperCase()} ${credential.badgeType.toUpperCase()}
      </text>

      <!-- Recipient Handle -->
      <text x="0" y="95" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="46" font-weight="800" letter-spacing="-1">
        @${username}
      </text>

      <!-- Repository -->
      <text x="0" y="145" fill="#38bdf8" font-family="ui-monospace, monospace" font-size="22" font-weight="600">
        ${repoName}
      </text>

      <!-- Issue Date & Criteria -->
      <text x="0" y="195" fill="#94a3b8" font-family="system-ui, -apple-system, sans-serif" font-size="18">
        Issued on ${issuedDate} • Cryptographically signed with Ed25519
      </text>
    </g>

    <!-- Verification QR Box -->
    <g transform="translate(970, 390)">
      <rect width="150" height="150" rx="16" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <image href="${qrDataUrl}" x="5" y="5" width="140" height="140" />
    </g>

    <!-- Footer Verification Strip -->
    <g transform="translate(80, 520)">
      <text x="0" y="20" fill="#64748b" font-family="ui-monospace, monospace" font-size="14">
        VERIFY ONLINE:
      </text>
      <text x="140" y="20" fill="#38bdf8" font-family="ui-monospace, monospace" font-size="14" font-weight="700">
        ${verifyUrl}
      </text>
      <text x="0" y="44" fill="#475569" font-family="ui-monospace, monospace" font-size="12">
        SHA-256 HASH: ${credential.contentHash.slice(0, 32)}… (KEY ID: ${credential.keyId})
      </text>
    </g>
  </svg>`;

  try {
    const resvg = new Resvg(svg, {
      fitTo: { mode: "width", value: 1200 },
      font: { loadSystemFonts: true },
    });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();

    return new NextResponse(pngBuffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch (err) {
    console.error("Failed to render PNG via Resvg:", err);
    return new NextResponse("Failed to generate image", { status: 500 });
  }
}
