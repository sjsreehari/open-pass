/**
 * Hallmark — Dynamic SVG Badge Generator
 * ─────────────────────────────────────────────────────────────────────────────
 * Generates sanitized SVG badges for GitHub READMEs.
 * Styles:
 *   - "compact" (Shields.io style pill badge)
 *   - "card" (Detailed rich card with emblem, tier, and metrics)
 * Themes:
 *   - "dark" | "light"
 * Revoked credentials render a desaturated grey "revoked" state.
 */

import { APP_CONFIG, BadgeLevel, BadgeType } from "@/config/app";

export interface BadgeSvgOptions {
  level: BadgeLevel;
  type: BadgeType;
  label?: string;
  repo?: string | null;
  username?: string;
  isRevoked?: boolean;
  style?: "compact" | "card";
  theme?: "dark" | "light";
}

/**
 * Escapes characters to prevent SVG/XML injection.
 */
export function escapeXml(unsafe: string | null | undefined): string {
  if (!unsafe) return "";
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const TIER_COLORS = {
  bronze: { bg: "#cd7f32", text: "#ffffff", border: "#a0522d" },
  silver: { bg: "#94a3b8", text: "#0f172a", border: "#cbd5e1" },
  gold: { bg: "#f59e0b", text: "#78350f", border: "#fbbf24" },
  platinum: { bg: "#06b6d4", text: "#083344", border: "#38bdf8" },
};

const REVOKED_COLORS = { bg: "#475569", text: "#94a3b8", border: "#334155" };

/**
 * Generates compact shields.io-style badge SVG.
 */
export function generateCompactBadgeSvg(options: BadgeSvgOptions): string {
  const isRevoked = options.isRevoked;
  const colors = isRevoked ? REVOKED_COLORS : TIER_COLORS[options.level] || TIER_COLORS.bronze;

  const leftLabel = escapeXml(APP_CONFIG.APP_NAME);
  const tierText = isRevoked ? "revoked" : `${options.level} ${options.type}`;
  const rightLabel = escapeXml(tierText);

  // Width calculations based on character count
  const leftWidth = 64;
  const rightWidth = Math.max(70, rightLabel.length * 7.5 + 16);
  const totalWidth = leftWidth + rightWidth;

  const leftBg = options.theme === "light" ? "#f1f5f9" : "#0f172a";
  const leftText = options.theme === "light" ? "#334155" : "#e2e8f0";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" role="img" aria-label="${leftLabel}: ${rightLabel}">
  <title>${leftLabel}: ${rightLabel}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${totalWidth}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${leftWidth}" height="20" fill="${leftBg}"/>
    <rect x="${leftWidth}" width="${rightWidth}" height="20" fill="${colors.bg}"/>
    <rect width="${totalWidth}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" text-rendering="geometricPrecision" font-size="110">
    <!-- Hallmark shield icon -->
    <path d="M12,4 L19,7 L19,13 L12,17 L5,13 L5,7 Z" fill="none" stroke="${colors.border}" stroke-width="1.2"/>
    <text aria-hidden="true" x="390" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)">${leftLabel}</text>
    <text x="390" y="140" fill="${leftText}" transform="scale(.1)">${leftLabel}</text>
    <text aria-hidden="true" x="${(leftWidth + rightWidth / 2) * 10}" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)">${rightLabel}</text>
    <text x="${(leftWidth + rightWidth / 2) * 10}" y="140" fill="${colors.text}" transform="scale(.1)" font-weight="bold">${rightLabel}</text>
  </g>
</svg>`;
}

/**
 * Generates large "card" style badge SVG for READMEs.
 */
export function generateCardBadgeSvg(options: BadgeSvgOptions): string {
  const isRevoked = options.isRevoked;
  const colors = isRevoked ? REVOKED_COLORS : TIER_COLORS[options.level] || TIER_COLORS.bronze;

  const username = escapeXml(options.username || "developer");
  const repo = escapeXml(options.repo || "");
  const tier = isRevoked ? "REVOKED" : escapeXml(options.level.toUpperCase());
  const type = escapeXml(options.type.toUpperCase());

  const bg = options.theme === "light" ? "#ffffff" : "#090d16";
  const border = isRevoked ? "#334155" : options.theme === "light" ? "#e2e8f0" : "#1e293b";
  const textColor = options.theme === "light" ? "#0f172a" : "#f8fafc";
  const subTextColor = options.theme === "light" ? "#64748b" : "#94a3b8";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="110" viewBox="0 0 380 110" fill="none">
  <defs>
    <linearGradient id="cardGrad" x1="0" y1="0" x2="380" y2="110" gradientUnits="userSpaceOnUse">
      <stop stop-color="${bg}"/>
      <stop offset="1" stop-color="${options.theme === "light" ? "#f8fafc" : "#0f172a"}"/>
    </linearGradient>
    <linearGradient id="tierGrad" x1="0" y1="0" x2="60" y2="60" gradientUnits="userSpaceOnUse">
      <stop stop-color="${colors.border}"/>
      <stop offset="1" stop-color="${colors.bg}"/>
    </linearGradient>
  </defs>

  <!-- Card Background -->
  <rect x="1" y="1" width="378" height="108" rx="12" fill="url(#cardGrad)" stroke="${border}" stroke-width="2"/>

  <!-- Left Emblem Shield -->
  <g transform="translate(18, 18)">
    <path d="M 37,4 L 64,18 L 64,50 L 37,70 L 10,50 L 10,18 Z" fill="url(#tierGrad)" stroke="${colors.border}" stroke-width="2"/>
    <text x="37" y="44" fill="${colors.text}" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="16" text-anchor="middle">★</text>
  </g>

  <!-- Badge Details -->
  <g transform="translate(100, 26)">
    <!-- Header -->
    <text x="0" y="14" fill="${colors.border}" font-family="ui-monospace, monospace" font-size="10" font-weight="700" letter-spacing="1.5">
      ${tier} ${type}
    </text>

    <!-- Recipient & Repo -->
    <text x="0" y="36" fill="${textColor}" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700">
      @${username}
    </text>
    ${
      repo
        ? `<text x="0" y="54" fill="${subTextColor}" font-family="ui-monospace, monospace" font-size="11">
      ${repo}
    </text>`
        : ""
    }

    <!-- Verified by Hallmark stamp -->
    <text x="260" y="54" fill="#38bdf8" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="600" text-anchor="end">
      ✔ Hallmark Verified
    </text>
  </g>
</svg>`;
}
