import React from "react";
import { BadgeLevel, BadgeType } from "@/config/app";

interface EmblemProps {
  level: BadgeLevel;
  type: BadgeType;
  size?: number;
  className?: string;
  showGlow?: boolean;
}

const TIER_COLORS = {
  bronze: {
    start: "#cd7f32",
    end: "#8b4513",
    border: "#d99b66",
    glow: "rgba(205, 127, 50, 0.4)",
    text: "#fde047",
  },
  silver: {
    start: "#e2e8f0",
    end: "#64748b",
    border: "#f8fafc",
    glow: "rgba(226, 232, 240, 0.4)",
    text: "#ffffff",
  },
  gold: {
    start: "#fbbf24",
    end: "#b45309",
    border: "#fde68a",
    glow: "rgba(251, 191, 36, 0.5)",
    text: "#fef3c7",
  },
  platinum: {
    start: "#38bdf8",
    end: "#0369a1",
    border: "#bae6fd",
    glow: "rgba(56, 189, 248, 0.5)",
    text: "#e0f2fe",
  },
};

export const Emblem: React.FC<EmblemProps> = ({
  level,
  type,
  size = 64,
  className = "",
  showGlow = true,
}) => {
  const colors = TIER_COLORS[level] || TIER_COLORS.bronze;
  const gradientId = `emblem-grad-${level}-${type}`;
  const filterId = `emblem-glow-${level}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`${level} ${type} badge emblem`}
    >
      <defs>
        <linearGradient id={gradientId} x1="20" y1="10" x2="80" y2="90" gradientUnits="userSpaceOnUse">
          <stop stopColor={colors.start} />
          <stop offset="1" stopColor={colors.end} />
        </linearGradient>

        <linearGradient id={`${gradientId}-shine`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
        </linearGradient>

        {showGlow && (
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor={colors.glow} />
          </filter>
        )}
      </defs>

      {/* Hexagonal Shield Geometry */}
      <path
        d="M 50,6 L 86,24 L 86,66 L 50,94 L 14,66 L 14,24 Z"
        fill={`url(#${gradientId})`}
        stroke={colors.border}
        strokeWidth="3"
        strokeLinejoin="round"
        filter={showGlow ? `url(#${filterId})` : undefined}
      />

      {/* Inner Metallic Highlight Contour */}
      <path
        d="M 50,11 L 81,27 L 81,63 L 50,88 L 19,63 L 19,27 Z"
        fill={`url(#${gradientId}-shine)`}
        opacity="0.6"
      />

      {/* Emblem Inner Icon by BadgeType */}
      {type === "contributor" && (
        // Git Pull Request / Contributor Icon
        <g stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="38" cy="35" r="5" fill="#ffffff" />
          <circle cx="38" cy="65" r="5" fill="#ffffff" />
          <circle cx="62" cy="45" r="5" fill="#ffffff" />
          <path d="M 38,40 L 38,60" />
          <path d="M 62,50 C 62,60 38,55 38,60" />
        </g>
      )}

      {type === "maintainer" && (
        // Crown / Maintainer Icon
        <g fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round">
          <path d="M 30,62 L 70,62 L 75,40 L 60,52 L 50,32 L 40,52 L 25,40 Z" />
          <circle cx="50" cy="68" r="2" />
        </g>
      )}

      {type === "repo" && (
        // Verified Shield / Security Check Icon
        <g stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 34,50 L 44,60 L 66,38" />
        </g>
      )}

      {type === "event" && (
        // Star / Event Trophy Icon
        <path
          d="M 50,30 L 55,42 L 68,43 L 58,52 L 61,65 L 50,58 L 39,65 L 42,52 L 32,43 L 45,42 Z"
          fill="#ffffff"
        />
      )}

      {/* Tier Indicator Stars at bottom */}
      <g fill={colors.border} opacity="0.9">
        {level === "bronze" && <circle cx="50" cy="78" r="2.5" />}
        {level === "silver" && (
          <>
            <circle cx="45" cy="78" r="2.5" />
            <circle cx="55" cy="78" r="2.5" />
          </>
        )}
        {level === "gold" && (
          <>
            <circle cx="40" cy="78" r="2.5" />
            <circle cx="50" cy="78" r="2.5" />
            <circle cx="60" cy="78" r="2.5" />
          </>
        )}
        {level === "platinum" && (
          <>
            <circle cx="35" cy="78" r="2.5" />
            <circle cx="45" cy="78" r="2.5" />
            <circle cx="55" cy="78" r="2.5" />
            <circle cx="65" cy="78" r="2.5" />
          </>
        )}
      </g>
    </svg>
  );
};
