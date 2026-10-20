import { Metadata } from "next";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import { Button } from "@/components/ui/Button";
import { Window } from "@/components/ui/Window";
import { HeroIllustration } from "@/components/landing/HeroIllustration";
import {
  GitProofIllustration,
  CryptographicSigningIllustration,
  UniversalProofIllustration,
} from "@/components/landing/FeatureIllustrations";
import { StreamlinedProofLab } from "@/components/landing/StreamlinedProofLab";

export const metadata: Metadata = {
  title: `${APP_CONFIG.APP_NAME} — Verified proof of your open source work`,
  description:
    "The badge image is not the proof. Cryptographically verifiable badges for open source contributions. Signed with Ed25519, verified in public.",
};

export default function LandingPage() {
  const verifiedRepos = [
    { name: "facebook/react", role: "Contributor & Maintainer Badges", count: "14.2K", path: "/r/facebook/react" },
    { name: "vercel/next.js", role: "Core & Community Badges", count: "11.8K", path: "/r/facebook/react" },
    { name: "tailwindlabs/tailwindcss", role: "Verified Stylist Badges", count: "8.4K", path: "/r/facebook/react" },
    { name: "prisma/prisma", role: "Database Engineering Badges", count: "5.6K", path: "/r/facebook/react" },
  ];

  return (
    <div className="space-y-16 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* ─── Hero Section ─────────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
        {/* Left Column: Bold Headline & Clean Pitch */}
        <div className="lg:col-span-6 border-3 border-ink bg-paper p-6 sm:p-8 shadow-brutal-xl relative">
          <div
            className="absolute top-4 right-4 text-ink font-mono text-2xl select-none opacity-40"
            aria-hidden="true"
          >
            ⌖
          </div>

          <div className="inline-block px-2.5 py-1 mb-4 bg-ink text-hazard font-mono text-[10px] font-black uppercase tracking-widest border border-ink">
            ❖ OPEN VERIFIABLE CREDENTIALS
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-extrabold uppercase text-ink leading-[1.0] tracking-tight">
              THE BADGE<br />
              <span className="bg-hazard text-ink px-3 py-1 inline-block border-3 border-ink shadow-brutal-sm my-1.5">
                IS NOT
              </span><br />
              THE PROOF.
            </h1>
          </div>

          <p className="mt-5 font-mono text-xs sm:text-sm text-ink/85 uppercase tracking-wide max-w-xl leading-relaxed">
            Turn your merged PRs and open-source contributions into cryptographically signed credentials. Tamper-proof, portable, and verified anywhere without trust.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 mt-6">
            <Link href="/v/octo-react-gold">
              <Button variant="hazard" size="lg">
                VERIFY A BADGE →
              </Button>
            </Link>

            <Link href="/r/facebook/react">
              <Button variant="secondary" size="lg">
                EXPLORE CREDENTIALS
              </Button>
            </Link>
          </div>

          {/* Clean Specs Strip */}
          <div className="flex flex-wrap items-center gap-2 mt-8 pt-4 border-t-2 border-ink">
            <span className="px-2.5 py-1 bg-white text-ink font-mono text-[11px] font-black uppercase border border-ink shadow-brutal-sm">
              ✓ ED25519 SIGNED
            </span>
            <span className="px-2.5 py-1 bg-white text-ink font-mono text-[11px] font-black uppercase border border-ink shadow-brutal-sm">
              ✓ W3C VC 2.0
            </span>
            <span className="px-2.5 py-1 bg-white text-ink font-mono text-[11px] font-black uppercase border border-ink shadow-brutal-sm">
              ✓ OPEN BADGES 3.0
            </span>
          </div>
        </div>

        {/* Right Column: Hero Interactive Illustration */}
        <div className="lg:col-span-6">
          <HeroIllustration />
        </div>
      </section>

      {/* ─── How It Works (3-Step Visual Architecture with Custom Illustrations) ─── */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-2 border-b-3 border-ink pb-3">
          <div>
            <span className="font-mono text-xs font-black uppercase text-paper bg-ink px-2 py-0.5 tracking-wider">
              HOW IT WORKS
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold uppercase text-ink mt-2">
              FROM COMMITS TO CRYPTOGRAPHIC PROOF
            </h2>
          </div>
          <span className="font-mono text-xs text-ink/75 uppercase font-bold">
            3-STEP VERIFICATION PIPELINE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Step 1 */}
          <div className="border-3 border-ink bg-paper p-5 shadow-brutal-lg flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs font-black">
                <span className="bg-hazard text-ink px-2 py-0.5 border border-ink">
                  STEP 01
                </span>
                <span className="text-ink/60">SOURCE CODE</span>
              </div>
              <h3 className="font-display text-xl font-bold uppercase text-ink">
                CONTRIBUTE & MERGE
              </h3>
              <p className="font-mono text-xs text-ink/80 leading-relaxed uppercase">
                Submit pull requests and reviews to open source repositories on GitHub. Verified merges are captured automatically.
              </p>
            </div>
            <GitProofIllustration />
          </div>

          {/* Step 2 */}
          <div className="border-3 border-ink bg-paper p-5 shadow-brutal-lg flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs font-black">
                <span className="bg-primary text-paper px-2 py-0.5 border border-ink">
                  STEP 02
                </span>
                <span className="text-ink/60">CRYPTOGRAPHY</span>
              </div>
              <h3 className="font-display text-xl font-bold uppercase text-ink">
                ED25519 SIGNING
              </h3>
              <p className="font-mono text-xs text-ink/80 leading-relaxed uppercase">
                Hallmark canonicalizes the claims with RFC 8785 JCS and issues an immutable W3C Verifiable Credential signed with Ed25519.
              </p>
            </div>
            <CryptographicSigningIllustration />
          </div>

          {/* Step 3 */}
          <div className="border-3 border-ink bg-paper p-5 shadow-brutal-lg flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs font-black">
                <span className="bg-status-verified text-ink px-2 py-0.5 border border-ink">
                  STEP 03
                </span>
                <span className="text-ink/60">SOVEREIGN PROOF</span>
              </div>
              <h3 className="font-display text-xl font-bold uppercase text-ink">
                VERIFY ANYWHERE
              </h3>
              <p className="font-mono text-xs text-ink/80 leading-relaxed uppercase">
                Embed your badge into READMEs, resumes, and wallets. Anyone can verify the mathematics offline in milliseconds.
              </p>
            </div>
            <UniversalProofIllustration />
          </div>
        </div>
      </section>

      {/* ─── Signature Feature: Streamlined Proof Lab ──────────────────────── */}
      <section>
        <StreamlinedProofLab />
      </section>

      {/* ─── Ecosystem & Verified Repositories ────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Verified Repositories Window */}
        <div className="lg:col-span-7 flex">
          <Window
            title="VERIFIED OPEN SOURCE ECOSYSTEM"
            id="ecosystem-window"
            className="w-full bg-paper text-ink shadow-brutal-lg"
            bodyBg="bg-paper"
            headerBg="bg-paper text-ink"
            headerActions={
              <span className="font-mono text-[10px] font-bold text-ink uppercase">
                TOP REPOSITORIES ▾
              </span>
            }
          >
            <div className="space-y-2.5">
              {verifiedRepos.map((repo) => (
                <div
                  key={repo.name}
                  className="flex items-center justify-between p-3 border-2 border-ink bg-white shadow-brutal-sm font-mono text-xs hover:bg-hazard/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 bg-ink text-hazard font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      ❖
                    </div>
                    <div>
                      <div className="font-black text-ink">{repo.name}</div>
                      <div className="text-[10px] text-ink/60">{repo.role}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-black text-ink text-xs bg-paper px-2 py-1 border border-ink">
                      {repo.count} BADGES
                    </span>
                    <Link
                      href={repo.path}
                      className="px-2.5 py-1 bg-ink text-paper hover:bg-primary font-mono text-[10px] font-bold uppercase transition-colors"
                    >
                      EXPLORE →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Window>
        </div>

        {/* Right: Uncluttered CTA Window */}
        <div className="lg:col-span-5 flex">
          <Window
            title="JOIN THE HALLMARK NETWORK"
            id="cta-window"
            className="w-full bg-primary text-paper shadow-brutal-xl border-3 border-ink"
            bodyBg="bg-primary text-paper"
            headerBg="bg-ink text-paper"
          >
            <div className="p-5 sm:p-7 text-center space-y-4 flex flex-col items-center justify-center min-h-[220px]">
              <div className="w-12 h-12 bg-hazard text-ink border-2 border-ink flex items-center justify-center font-display text-2xl font-black shadow-brutal-sm">
                ❖
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-paper tracking-wide leading-tight">
                PROVE SKILLS. BUILD TRUST.
              </h3>
              <p className="font-mono text-xs sm:text-sm text-paper/90 max-w-sm uppercase tracking-wider leading-relaxed">
                Connect your GitHub account to claim cryptographic verifiable badges for your merged contributions.
              </p>
              <Link href="/dashboard" className="pt-2">
                <Button variant="hazard" size="lg" className="shadow-brutal">
                  CONNECT GITHUB →
                </Button>
              </Link>
            </div>
          </Window>
        </div>
      </section>
    </div>
  );
}
