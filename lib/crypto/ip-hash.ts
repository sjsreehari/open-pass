/**
 * Hallmark — Privacy-Safe IP Anonymization
 * ─────────────────────────────────────────────────────────────────────────────
 * Hashes client IP addresses with a server-side salt using SHA-256 before logging.
 * Raw IP addresses are NEVER stored in the database.
 */

import { createHash } from "crypto";

export function hashIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const salt = process.env.IP_HASH_SALT || "hallmark_default_ip_salt_rotate_regularly";
  // Clean IPv6 brackets or mapped IPv4 prefixes
  const normalizedIp = ip.replace(/^::ffff:/, "").trim();
  return createHash("sha256").update(`${normalizedIp}:${salt}`).digest("hex");
}
