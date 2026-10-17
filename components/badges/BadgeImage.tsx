"use client";

import React, { useState } from "react";

export interface BadgeImageProps {
  id?: string;
  tier?: "bronze" | "silver" | "gold" | "platinum" | string;
  size?: number | string;
  theme?: "light" | "dark";
  style?: "card" | "compact";
  alt?: string;
  className?: string;
}

/**
 * Hallmark — BadgeImage Wrapper
 * ─────────────────────────────────────────────────────────────────────────────
 * The strict Single Source of Truth for rendering all badge visuals.
 * Points to the existing /badge/<id>.svg endpoint.
 * When new artwork is introduced, modifying this file updates the whole system.
 */
export const BadgeImage: React.FC<BadgeImageProps> = ({
  id,
  tier = "bronze",
  size = 120,
  theme = "dark",
  style = "compact",
  alt,
  className = "",
}) => {
  const [useFallback, setUseFallback] = useState(false);

  const effectiveId = id || `preview-${tier}`;
  const badgeSrc = `/badge/${effectiveId}.svg?style=${style}&theme=${theme}`;
  const numSize = typeof size === "number" ? size : parseInt(String(size), 10) || 120;

  // Fallback pixelated badge matching reference screenshot if SVG route is unavailable or loading
  if (useFallback || !id) {
    const tierColors: Record<
      string,
      { outer: string; inner: string; border: string; accent: string }
    > = {
      bronze: { outer: "#cd7f32", inner: "#1e140d", border: "#fde047", accent: "#cd7f32" },
      silver: { outer: "#94a3b8", inner: "#0f172a", border: "#f8fafc", accent: "#cbd5e1" },
      gold: { outer: "#FFD600", inner: "#111424", border: "#FFD600", accent: "#FFD600" },
      platinum: { outer: "#06b6d4", inner: "#081b29", border: "#67e8f9", accent: "#38bdf8" },
    };
    const c = tierColors[tier.toLowerCase()] || tierColors.bronze;

    return (
      <svg
        width={numSize}
        height={numSize}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`select-none inline-block ${className}`}
        role="img"
        aria-label={alt || `${tier} verifiable badge`}
      >
        {/* Hexagonal Outer Frame */}
        <polygon
          points="60,6 110,32 110,88 60,114 10,88 10,32"
          fill={c?.inner}
          stroke={c?.border}
          strokeWidth="6"
          strokeLinejoin="miter"
        />
        {/* Inner Stepped Contour */}
        <polygon
          points="60,18 98,39 98,81 60,102 22,81 22,39"
          fill={c?.inner}
          stroke={c?.outer}
          strokeWidth="2"
          strokeDasharray="4 2"
        />
        {/* Center Pixel Icon (Code Symbol </>) */}
        <text
          x="60"
          y="68"
          fill="#ffffff"
          fontSize="28"
          fontWeight="900"
          fontFamily="monospace"
          textAnchor="middle"
        >
          {tier.toLowerCase() === "platinum" ? "★" : "</>"}
        </text>
        {/* Small Bottom Star Accent */}
        <polygon
          points="60,82 63,88 70,88 64,92 66,98 60,94 54,98 56,92 50,88 57,88"
          fill={c?.accent}
        />
      </svg>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={badgeSrc}
      alt={alt || `${tier} badge (${effectiveId})`}
      width={numSize}
      height={numSize}
      className={`select-none inline-block ${className}`}
      style={{
        maxWidth: "100%",
        width: typeof size === "string" ? size : undefined,
        height: typeof size === "string" ? size : undefined,
      }}
      onError={() => setUseFallback(true)}
      loading="lazy"
    />
  );
};

export default BadgeImage;
