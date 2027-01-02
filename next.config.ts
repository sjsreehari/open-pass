import type { NextConfig } from "next";
import { LANG_LIST } from "./src/lib/lang";

const dev = process.env.NODE_ENV === "development";

// Pages may only load code, styles and data from this site, and pictures from GitHub.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://github.com https://avatars.githubusercontent.com",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

// Pages live in app/[lang]. English ones are asked for without the /en, and people by their @name.
const OTHERS = `/:lang(${LANG_LIST.filter((l) => l !== "en").join("|")})`;
const PAGES = ["", "/readme-badges", "/travel-back", "/how-it-works", "/studio", "/verify", "/github-profile-readme", "/docs", "/docs/:slug", "/v/:owner/:repo/:pr"];
const PEOPLE = ["", "/badges", "/travel-back", "/embed", "/:owner/:repo", "/:owner/:repo/:kind"];

const nextConfig: NextConfig = {
  poweredByHeader: false,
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
      { source: "/@:login/readme.md", destination: "/api/readme/:login" },
      // before the pages, which would take "badges.md" for a name
      { source: "/docs/:slug([a-z-]+).md", destination: "/api/docs/:slug" },
      { source: "/.well-known/agent-skills/index.json", destination: "/api/skills" },
      { source: "/.well-known/agent-skills/:name/SKILL.md", destination: "/api/skills/:name" },
      ...PAGES.map((page) => ({ source: page || "/", destination: `/en${page}` })),
      { source: "/u/:path*", destination: "/en/u/:path*" },
      ...PEOPLE.flatMap((page) => [
        { source: `/@:login${page}`, destination: `/en/u/:login${page}` },
        { source: `${OTHERS}/@:login${page}`, destination: `/:lang/u/:login${page}` },
      ]),
      { source: "/.well-known/open-pass-keys.json", destination: "/api/keys" },
      // the name before Open Pass, written into credentials people already downloaded
      { source: "/.well-known/upstream-keys.json", destination: "/api/keys" },
    ];
  },
  async redirects() {
    return [{ source: "/en/:path*", destination: "/:path*", permanent: false }];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // The big pictures and films of our own pages. Browsers keep them for a month, so a new version needs a new file name.
      { source: "/art/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      // Headers set here replace a route's own. Drawings bring a stricter policy
      // (no scripts at all), so everything that serves one is left out.
      {
        source: "/((?!badge/|cover/|passport/|stamp/|visa/|press/|share/|og/|souvenir/|travel-back/).*)",
        headers: [{ key: "Content-Security-Policy", value: csp }],
      },
    ];
  },
};

export default nextConfig;
