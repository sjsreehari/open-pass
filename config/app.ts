/**
 * Hallmark Application Configuration
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for all rename-able strings and constants.
 * To rename the product, change APP_NAME and APP_SLUG here.
 */

export const APP_CONFIG = {
  /** The public-facing product name. */
  APP_NAME: "Hallmark",

  /** Lowercase slug used in URLs, package names, and CLI commands. */
  APP_SLUG: "hallmark",

  /** One-line pitch shown on the landing page and OG images. */
  TAGLINE: "Verified proof of your open source work.",

  /** GitHub repository for the project itself. */
  GITHUB_REPO: "your-org/hallmark",

  /** MIT License year. */
  LICENSE_YEAR: 2026,

  /** Issuer name embedded in every Verifiable Credential. */
  ISSUER_NAME: "Hallmark",

  /** Key rotation: current active key ID */
  ACTIVE_KEY_ID: "key-1",

  /** Credential ID length (nanoid). */
  CREDENTIAL_ID_LENGTH: 12,

  /** Credential cache TTL for verification (seconds). */
  VERIFY_CACHE_TTL_SECONDS: 3600,

  /** Badge SVG cache header value. */
  BADGE_CACHE_CONTROL: "public, s-maxage=3600, stale-while-revalidate=86400",

  /** OG image dimensions for share cards. */
  OG_WIDTH: 1200,
  OG_HEIGHT: 630,

  /** Badge emblem variants (used in SVG/PNG generation). */
  BADGE_TYPES: ["contributor", "maintainer", "repo", "event"] as const,

  /** Badge level order. */
  BADGE_LEVELS: ["bronze", "silver", "gold", "platinum"] as const,

  /** Minimum changed lines for a PR to count (anti-gaming). */
  MIN_PR_CHANGED_LINES: 3,

  /** Minimum repo stars for gold/platinum contributor badges. */
  MIN_STARS_FOR_GOLD: 10,
  MIN_STARS_FOR_PLATINUM: 50,

  /** Minimum unique contributors a repo must have for platinum badges. */
  MIN_CONTRIBUTORS_FOR_PLATINUM: 5,

  /** Rate limiting defaults. */
  RATE_LIMIT: {
    SCAN_REQUESTS_PER_HOUR: 5,
    VERIFY_REQUESTS_PER_MINUTE: 30,
    BADGE_SVG_REQUESTS_PER_MINUTE: 120,
    API_REQUESTS_PER_MINUTE: 60,
  },

  /** GitHub OAuth scopes requested. */
  GITHUB_SCOPES: ["read:user", "user:email"],
} as const;

export type BadgeType = (typeof APP_CONFIG.BADGE_TYPES)[number];
export type BadgeLevel = (typeof APP_CONFIG.BADGE_LEVELS)[number];
