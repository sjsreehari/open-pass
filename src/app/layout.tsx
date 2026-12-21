import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";
import { appUrl, BRAND, TAGLINE } from "@/lib/config";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["wdth", "opsz"],
});

const mrz = IBM_Plex_Mono({
  variable: "--font-mrz",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: `${BRAND}: ${TAGLINE}`, template: `%s · ${BRAND}` },
  description:
    "Every open source project that merged your code becomes a signed stamp in your passport. Get your 2026 Wrapped and share it.",
  openGraph: { siteName: BRAND, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#14204a",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${mrz.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
