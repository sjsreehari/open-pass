/**
 * Hallmark — Environment Variable Validation
 * ─────────────────────────────────────────────────────────────────────────────
 * Validates all required environment variables at startup using Zod.
 * Server-only: never import this in client-side code.
 *
 * Usage:
 *   import { env } from "@/lib/env";
 *   const url = env.NEXT_PUBLIC_APP_URL;
 */

import { z } from "zod";

// ─── Schema ───────────────────────────────────────────────────────────────────

const serverEnvSchema = z.object({
  // App
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url()
    .default("http://localhost:3000"),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  // Database
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required"),

  // Auth
  AUTH_SECRET: z
    .string()
    .min(32, "AUTH_SECRET must be at least 32 characters"),

  // GitHub OAuth
  GITHUB_CLIENT_ID: z
    .string()
    .min(1, "GITHUB_CLIENT_ID is required"),

  GITHUB_CLIENT_SECRET: z
    .string()
    .min(1, "GITHUB_CLIENT_SECRET is required"),

  // Signing keys
  SIGNING_PRIVATE_KEY: z
    .string()
    .min(1, "SIGNING_PRIVATE_KEY is required. Run: pnpm keygen"),

  SIGNING_PUBLIC_KEY: z
    .string()
    .min(1, "SIGNING_PUBLIC_KEY is required. Run: pnpm keygen"),

  SIGNING_KEY_ID: z
    .string()
    .default("key-1"),

  // Token encryption
  TOKEN_ENCRYPTION_KEY: z
    .string()
    .min(64, "TOKEN_ENCRYPTION_KEY must be 32 bytes hex (64 hex chars)"),

  // Rate limiting (optional — falls back to in-memory)
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),

  // Admin
  ADMIN_GITHUB_LOGINS: z
    .string()
    .default("")
    .transform((s) =>
      s
        .split(",")
        .map((l) => l.trim().toLowerCase())
        .filter(Boolean)
    ),

  // IP anonymization
  IP_HASH_SALT: z
    .string()
    .min(16, "IP_HASH_SALT must be at least 16 chars"),

  // Feature flags
  ENABLE_MAINTAINER_BADGES: z
    .string()
    .default("false")
    .transform((v) => v === "true"),

  ENABLE_EVENT_BADGES: z
    .string()
    .default("false")
    .transform((v) => v === "true"),

  ENABLE_REPO_BADGES: z
    .string()
    .default("false")
    .transform((v) => v === "true"),
});

// Public env (safe to use in client-side code)
const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z
    .string()
    .url()
    .default("http://localhost:3000"),
});

// ─── Validation ───────────────────────────────────────────────────────────────

function validateEnv() {
  const result = serverEnvSchema.safeParse(process.env);

  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `  ✗ ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(
      `\n\n🔴 Hallmark: Invalid environment variables:\n${formatted}\n\n` +
        `  → Copy .env.example to .env.local and fill in the required values.\n`
    );
  }

  return result.data;
}

/**
 * Validated server environment variables.
 * Throws on startup if any required variable is missing or invalid.
 */
export const env = validateEnv();

/**
 * Validated public environment variables (safe for client bundles).
 */
export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_APP_URL: process.env["NEXT_PUBLIC_APP_URL"],
});

/**
 * Checks whether the current request is from an admin user.
 */
export function isAdmin(githubLogin: string): boolean {
  return env.ADMIN_GITHUB_LOGINS.includes(githubLogin.toLowerCase());
}
