// One place to rename the product.
export const BRAND = "Open Pass";
export const TAGLINE = "Your open source passport";

export function appUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return url.replace(/\/$/, "");
}

export const LOGIN_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
export const REPO_PART_RE = /^[a-zA-Z0-9._-]{1,100}$/;

export function isValidLogin(s: string): boolean {
  return LOGIN_RE.test(s);
}

/** Browsers keep a drawing for an hour. Raise this when a drawing changes, and our own pages show the new one at once. */
export const ART = "v=8";

/** Where a browser remembers that someone switched the site to dark. */
export const DARK_KEY = "open-pass-dark";
