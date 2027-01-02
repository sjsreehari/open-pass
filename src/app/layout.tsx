import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { appUrl, BRAND, DARK_KEY } from "@/lib/config";
import { SITE_PICTURE } from "@/lib/seo";
import "./globals.css";

// The files live in the repo, so the site looks the same even when a build
// can't reach a font service.
// GitHub's own typefaces, both open source: Mona Sans for words, Monaspace for anything you'd type
const sans = localFont({ variable: "--font-text", src: "./fonts/mona.woff2", weight: "200 900", declarations: [{ prop: "font-stretch", value: "75% 125%" }] });
const mono = localFont({ variable: "--font-mrz", src: "./fonts/monaspace-500.woff2", weight: "500" });

// accented letters outside western Europe, only fetched when a name needs them
const sansExt = localFont({
  variable: "--font-text-ext",
  src: "./fonts/mona-ext.woff2",
  weight: "200 900",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "75% 125%" },
    { prop: "unicode-range", value: "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C4,U+2C60-2C7F,U+A720-A7FF" },
  ],
});

// the holder's name, in the face stamped on the cover
const foil = localFont({ variable: "--font-foil", src: "./fonts/garamond.woff2", weight: "400 800", adjustFontFallback: "Times New Roman" });

// the typeface printed on stamps and visas
const print = localFont({
  variable: "--font-print-face",
  src: [
    { path: "./fonts/barlow-700.woff2", weight: "700" },
    { path: "./fonts/barlow-800.woff2", weight: "800" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: `Open source passport and GitHub README badges | ${BRAND}`, template: `%s | ${BRAND}` },
  description: "Turn the pull requests other projects merged into GitHub README badges, stamps and an open source passport. Free, no sign-in, for any GitHub username.",
  applicationName: BRAND,
  openGraph: { siteName: BRAND, type: "website", images: [SITE_PICTURE] },
  twitter: { card: "summary_large_image", images: [SITE_PICTURE] },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

export const viewport: Viewport = {
  themeColor: "#f6f8fa",
};

// runs before the page is drawn, so a dark page never flashes light
const DARK = `try { if (localStorage.getItem("${DARK_KEY}") === "yes") document.documentElement.dataset.dark = "" } catch {}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${sansExt.variable} ${mono.variable} ${foil.variable} ${print.variable}`}>
      <body className="min-h-dvh">
        <script dangerouslySetInnerHTML={{ __html: DARK }} />
        {children}
        {/* page views, without cookies. Only Vercel serves the script, so copies running elsewhere leave it out */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
