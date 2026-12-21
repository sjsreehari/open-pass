import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";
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

// the typeface printed on stamps and visas
const print = Barlow_Condensed({ variable: "--font-print-face", subsets: ["latin"], weight: ["700", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: `${BRAND}: ${TAGLINE}`, template: `%s · ${BRAND}` },
  description:
    "Every project that merges your code issues you a visa and stamps it. Show your passport, embed the stamps in your README, and let anyone check they are real.",
  openGraph: { siteName: BRAND, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f2f3f9",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${mrz.variable} ${print.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
