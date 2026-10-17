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
 * Strict Single Source of Truth for rendering all badge visuals.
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
  const [hasError, setHasError] = useState(false);

  // Normalize ID; if not provided, fallback to demo/preview ID
  const effectiveId = id || `preview-${tier}`;
  const badgeSrc = `/badge/${effectiveId}.svg?style=${style}&theme=${theme}`;
  const computedSize = typeof size === "number" ? `${size}px` : size;

  if (hasError) {
    // Fallback pixelated badge representation if route 404s
    const tierColors: Record<string, { bg: string; border: string; text: string }> = {
      bronze: { bg: "#cd7f32", border: "#7c471b", text: "#0C0C10" },
      silver: { bg: "#c0c0c0", border: "#6b7280", text: "#0C0C10" },
      gold: { bg: "#FFD600", border: "#0C0C10", text: "#0C0C10" },
      platinum: { bg: "#06b6d4", border: "#0C0C10", text: "#0C0C10" },
    };
    const c = tierColors[tier.toLowerCase()] || tierColors.bronze;

    return (
      <div
        className={`inline-flex flex-col items-center justify-center border-3 border-ink font-mono text-center select-none shadow-brutal-sm ${className}`}
        style={{
          width: computedSize,
          height: computedSize,
          backgroundColor: c?.bg,
          color: c?.text,
        }}
        role="img"
        aria-label={alt || `${tier} verifiable badge`}
      >
        <span className="text-xl font-bold font-display leading-none">❖</span>
        <span className="text-[10px] uppercase font-bold tracking-wider mt-1">
          {tier}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={badgeSrc}
      alt={alt || `${tier} badge (${effectiveId})`}
      width={typeof size === "number" ? size : undefined}
      height={typeof size === "number" ? size : undefined}
      className={`select-none inline-block ${className}`}
      style={{
        maxWidth: "100%",
        width: typeof size === "string" ? size : undefined,
        height: typeof size === "string" ? size : undefined,
      }}
      onError={() => setHasError(true)}
      loading="lazy"
    />
  );
};

export default BadgeImage;
