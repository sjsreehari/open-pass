import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "avatars.githubusercontent.com" }],
  },
  async rewrites() {
    return [
      { source: "/@:login", destination: "/u/:login" },
      { source: "/@:login/badges", destination: "/u/:login/badges" },
      { source: "/@:login/travel-back", destination: "/u/:login/travel-back" },
      { source: "/@:login/embed", destination: "/u/:login/embed" },
      { source: "/@:login/:owner/:repo", destination: "/u/:login/:owner/:repo" },
      { source: "/@:login/:owner/:repo/:kind", destination: "/u/:login/:owner/:repo/:kind" },
      { source: "/.well-known/upstream-keys.json", destination: "/api/keys" },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // README badges and stamps are embedded on github.com via camo
        source: "/badge/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400" }],
      },
    ];
  },
};

export default nextConfig;
