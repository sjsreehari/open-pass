import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { APP_CONFIG } from "@/config/app";
import Link from "next/link";
import { ShieldCheck, Github, ExternalLink } from "lucide-react";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: {
    default: `${APP_CONFIG.APP_NAME} — ${APP_CONFIG.TAGLINE}`,
    template: `%s | ${APP_CONFIG.APP_NAME}`,
  },
  description:
    "Cryptographically verifiable badges for open source contributions. Signed with Ed25519, verified in public.",
  keywords: [
    "open source",
    "verifiable badges",
    "github credentials",
    "ed25519",
    "w3c verifiable credentials",
    "open badges",
  ],
  authors: [{ name: "Hallmark Team" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    title: `${APP_CONFIG.APP_NAME} — ${APP_CONFIG.TAGLINE}`,
    description:
      "Cryptographically verifiable badges for open source contributions. Signed with Ed25519, verified in public.",
    siteName: APP_CONFIG.APP_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_CONFIG.APP_NAME} — ${APP_CONFIG.TAGLINE}`,
    description: "Verifiable credentials for open source developers.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${outfit.variable}`}>
      <body className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/20 selection:text-cyan-200">
        {/* Top subtle glow bar */}
        <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-amber-400 to-indigo-500" />

        {/* Header Navigation */}
        <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5 text-slate-950 stroke-[2.5]" />
              </div>
              <div className="flex flex-col">
                <span className="font-outfit font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  {APP_CONFIG.APP_NAME}
                </span>
                <span className="text-[10px] uppercase font-mono tracking-widest text-cyan-400 -mt-1">
                  Verifiable Proof
                </span>
              </div>
            </Link>

            <nav className="flex items-center gap-6 text-sm font-medium text-slate-300">
              <Link href="/#how-it-works" className="hover:text-white transition-colors hidden md:inline">
                How It Works
              </Link>
              <Link href="/#gallery" className="hover:text-white transition-colors hidden sm:inline">
                Badges
              </Link>
              <Link href="/docs" className="hover:text-white transition-colors">
                Docs
              </Link>
              <Link
                href="/.well-known/keys.json"
                target="_blank"
                className="hover:text-white transition-colors text-xs font-mono text-slate-400 hover:text-cyan-400 hidden lg:inline"
              >
                keys.json
              </Link>

              <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
                <a
                  href={`https://github.com/${APP_CONFIG.GITHUB_REPO}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full border border-slate-700 bg-slate-900/60 hover:border-slate-500 hover:bg-slate-800 transition-all"
                  aria-label="Star on GitHub"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span className="font-medium">Star</span>
                </a>

                <Link
                  href="/dashboard"
                  className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-outfit shadow-sm shadow-cyan-500/20 transition-all hover:shadow-cyan-500/40"
                >
                  Dashboard
                </Link>
              </div>
            </nav>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1">{children}</main>

        {/* Global Footer */}
        <footer className="border-t border-slate-800/80 bg-slate-950 py-12 text-sm text-slate-400">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
              <span>
                {APP_CONFIG.APP_NAME} &copy; {APP_CONFIG.LICENSE_YEAR}. MIT License.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
              <Link href="/.well-known/keys.json" className="hover:text-cyan-400 transition-colors">
                Public Keys (.well-known)
              </Link>
              <Link href="/docs/verification-spec" className="hover:text-cyan-400 transition-colors">
                Verification Spec
              </Link>
              <Link href="/docs/api" className="hover:text-cyan-400 transition-colors">
                Public API
              </Link>
              <a
                href={`https://github.com/${APP_CONFIG.GITHUB_REPO}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-cyan-400 transition-colors inline-flex items-center gap-1"
              >
                GitHub <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
