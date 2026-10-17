import type { Metadata } from "next";
import { Pixelify_Sans, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import { APP_CONFIG } from "@/config/app";
import Link from "next/link";
import { ThemeProvider, ThemeToggle } from "@/components/ui/ThemeProvider";
import { WindowProvider } from "@/components/ui/WindowContext";
import { ToastProvider } from "@/components/ui/Toast";
import { DockBar } from "@/components/ui/DockBar";
import { Ribbon } from "@/components/ui/Ribbon";
import { KeyboardShortcutsModal } from "@/components/ui/KeyboardShortcutsModal";

const pixelify = Pixelify_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${APP_CONFIG.APP_NAME} — ${APP_CONFIG.TAGLINE}`,
    template: `%s | ${APP_CONFIG.APP_NAME}`,
  },
  description:
    "The badge image is not the proof. Cryptographically verifiable badges for open source contributions. Signed with Ed25519, verified in public.",
  keywords: [
    "open source",
    "verifiable badges",
    "github credentials",
    "ed25519",
    "w3c verifiable credentials",
    "open badges 3.0",
    "neo-brutalism",
  ],
  authors: [{ name: "Hallmark Team" }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${pixelify.variable} ${spaceGrotesk.variable} ${spaceMono.variable}`}
    >
      <body className="min-h-screen flex flex-col font-sans selection:bg-ink selection:text-hazard">
        <ThemeProvider>
          <WindowProvider>
            <ToastProvider>
              {/* ─── Top Nav Bar ────────────────────────────────────────── */}
              <header className="sticky top-0 z-40 bg-ink text-paper border-b-3 border-ink select-none">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                  {/* Brand Logo */}
                  <Link href="/" className="flex items-center gap-3 group shrink-0">
                    <div className="w-8 h-8 bg-paper flex items-center justify-center border-2 border-paper group-hover:bg-hazard transition-colors">
                      <span className="font-display font-black text-ink text-xl leading-none">
                        ❖
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-display text-xl sm:text-2xl font-black tracking-widest text-paper uppercase leading-none">
                        HALLMARK
                      </span>
                      <span className="text-[9px] font-mono tracking-widest text-hazard uppercase leading-none mt-1">
                        OPEN VERIFIABLE CREDENTIALS
                      </span>
                    </div>
                  </Link>

                  {/* Segmented Box Nav (Desktop) */}
                  <nav className="hidden md:flex items-center border-2 border-paper bg-ink p-1">
                    <Link
                      href="/"
                      className="px-3.5 py-1 text-xs font-mono uppercase font-bold tracking-wider text-paper hover:bg-hazard hover:text-ink transition-colors flex items-center gap-1.5"
                    >
                      <span className="w-2 h-2 bg-hazard inline-block" />
                      <span>Overview</span>
                    </Link>
                    <Link
                      href="/v/octo-react-gold"
                      className="px-3.5 py-1 text-xs font-mono uppercase font-bold tracking-wider text-paper hover:bg-hazard hover:text-ink transition-colors flex items-center gap-1.5"
                    >
                      <span>Verify</span>
                    </Link>
                    <Link
                      href="/r/facebook/react"
                      className="px-3.5 py-1 text-xs font-mono uppercase font-bold tracking-wider text-paper hover:bg-hazard hover:text-ink transition-colors flex items-center gap-1.5"
                    >
                      <span className="w-2 h-2 rounded-full border border-current inline-block" />
                      <span>Explore</span>
                    </Link>
                    <Link
                      href="/docs"
                      className="px-3.5 py-1 text-xs font-mono uppercase font-bold tracking-wider text-paper hover:bg-hazard hover:text-ink transition-colors flex items-center gap-1.5"
                    >
                      <span className="w-2 h-2 border border-current inline-block" />
                      <span>Docs</span>
                    </Link>
                    <Link
                      href="/design"
                      className="px-3.5 py-1 text-xs font-mono uppercase font-bold tracking-wider text-hazard bg-ink hover:bg-hazard hover:text-ink border-l border-paper/40 transition-colors"
                    >
                      ⚡ Design System
                    </Link>
                  </nav>

                  {/* Right Header Actions */}
                  <div className="flex items-center gap-3">
                    <ThemeToggle />

                    <Link
                      href="/dashboard"
                      className="px-4 py-2 bg-hazard text-ink border-2 border-ink font-mono text-xs font-black uppercase tracking-wider shadow-brutal-btn flex items-center gap-1.5"
                    >
                      <span>CONNECT GITHUB</span>
                      <span>→</span>
                    </Link>
                  </div>
                </div>
              </header>

              {/* ─── Top Permanent Ribbon ─────────────────────────────────── */}
              <Ribbon
                items={[
                  "LIVE VERIFICATION",
                  "ED25519",
                  "OPEN BADGES 3.0",
                  "NO TRUST REQUIRED",
                  "RFC 8785 JCS",
                  "THE BADGE IMAGE IS NOT THE PROOF",
                ]}
                direction="left"
                speed={26}
                bg="bg-hazard text-ink"
                border={true}
              />

              {/* ─── Main Content Shell ──────────────────────────────────── */}
              <main className="flex-1 w-full">{children}</main>

              {/* ─── Heavy Brutalist Footer ──────────────────────────────── */}
              <footer className="border-t-3 border-ink bg-ink text-paper py-14 select-none">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
                    {/* Brand Column */}
                    <div className="md:col-span-2 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-paper flex items-center justify-center border-2 border-paper">
                          <span className="font-display font-black text-ink text-xl">❖</span>
                        </div>
                        <span className="font-display text-2xl font-black tracking-widest uppercase">
                          HALLMARK
                        </span>
                      </div>
                      <p className="font-mono text-xs text-paper/75 uppercase tracking-wide max-w-sm">
                        Open-source verifiable credentials for open source contributors. Signed with Ed25519. Verified without trust.
                      </p>
                      <div className="inline-block p-2 border-2 border-dashed border-paper/40 font-mono text-[10px] text-hazard uppercase">
                        &quot;The badge image is not the proof.&quot;
                      </div>
                    </div>

                    {/* Product Links */}
                    <div className="space-y-3 font-mono text-xs">
                      <h4 className="font-bold text-hazard uppercase tracking-wider">Product</h4>
                      <ul className="space-y-2 text-paper/80">
                        <li><Link href="/" className="hover:text-hazard">Overview</Link></li>
                        <li><Link href="/v/octo-react-gold" className="hover:text-hazard">Live Verification</Link></li>
                        <li><Link href="/r/facebook/react" className="hover:text-hazard">Leaderboards</Link></li>
                        <li><Link href="/dashboard" className="hover:text-hazard">Dashboard</Link></li>
                        <li><Link href="/design" className="hover:text-hazard">Design System</Link></li>
                      </ul>
                    </div>

                    {/* Developer Links */}
                    <div className="space-y-3 font-mono text-xs">
                      <h4 className="font-bold text-hazard uppercase tracking-wider">Developers</h4>
                      <ul className="space-y-2 text-paper/80">
                        <li><Link href="/docs" className="hover:text-hazard">Documentation</Link></li>
                        <li><Link href="/docs/api" className="hover:text-hazard">API Reference</Link></li>
                        <li><Link href="/docs/verification-spec" className="hover:text-hazard">VC Specification</Link></li>
                        <li><Link href="/.well-known/keys.json" className="hover:text-hazard">Public Keys JWKS</Link></li>
                        <li><Link href="/.well-known/revocations.json" className="hover:text-hazard">Revocation List</Link></li>
                      </ul>
                    </div>

                    {/* Newsletter / Stay Updated */}
                    <div className="space-y-3 font-mono text-xs">
                      <h4 className="font-bold text-hazard uppercase tracking-wider">Stay Updated</h4>
                      <div className="flex border-2 border-paper">
                        <input
                          type="email"
                          placeholder="Enter your email"
                          className="bg-ink text-paper px-3 py-2 text-xs font-mono outline-none w-full"
                          aria-label="Email for updates"
                        />
                        <button
                          type="button"
                          className="px-3 bg-primary text-paper hover:bg-primary-hover font-bold"
                          aria-label="Submit newsletter subscription"
                        >
                          →
                        </button>
                      </div>
                      <p className="text-[10px] text-paper/60 uppercase">
                        Press ? anywhere for keyboard shortcuts.
                      </p>
                    </div>
                  </div>

                  {/* Bottom Strip */}
                  <div className="pt-8 border-t border-paper/20 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-paper/70">
                    <div>
                      © 2026 HALLMARK. Open source (MIT). Built for a more verifiable internet.
                    </div>
                    <div className="flex items-center gap-6">
                      <Link href="/docs" className="hover:text-hazard">Privacy Policy</Link>
                      <Link href="/docs" className="hover:text-hazard">Terms of Service</Link>
                      <a
                        href="https://github.com/your-org/hallmark"
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-hazard"
                      >
                        GitHub ↗
                      </a>
                    </div>
                  </div>
                </div>
              </footer>

              {/* Floating Bottom Dock for Minimized Windows */}
              <DockBar />

              {/* Global Keyboard Shortcuts Modal */}
              <KeyboardShortcutsModal />
            </ToastProvider>
          </WindowProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
