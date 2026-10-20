import { Metadata } from "next";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import { Button } from "@/components/ui/Button";
import { HeroIllustration } from "@/components/landing/HeroIllustration";
import {
  GitProofIllustration,
  CryptographicSigningIllustration,
  UniversalProofIllustration,
} from "@/components/landing/FeatureIllustrations";

export const metadata: Metadata = {
  title: `${APP_CONFIG.APP_NAME} — Verified proof of your open source work`,
  description:
    "The badge image is not the proof. Cryptographically verifiable badges for open source contributions. Signed with Ed25519, verified in public.",
};

export default function LandingPage() {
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

      {/* ─── Call to Action Banner ─────────────────────────────────────────── */}
      <section className="border-3 border-ink bg-paper p-8 sm:p-12 shadow-brutal-xl relative overflow-hidden">
        <div className="max-w-3xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-hazard border-2 border-ink text-ink font-mono text-xs font-black uppercase shadow-brutal-sm">
            <span>❖</span>
            <span>VERIFIABLE DEVELOPER REPUTATION</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-black uppercase text-ink tracking-tight leading-tight">
            PROVE SKILLS. BUILD TRUST.<br />OWN YOUR WORK.
          </h2>

          <p className="font-mono text-xs sm:text-sm text-ink/80 uppercase max-w-xl mx-auto leading-relaxed">
            Open verifiable credentials for developers who ship real code. No vendor lock-in. No central database reliance.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
            <Link href="/dashboard">
              <Button variant="hazard" size="lg" className="shadow-brutal">
                CONNECT GITHUB →
              </Button>
            </Link>

            <Link href="/v/octo-react-gold">
              <Button variant="secondary" size="lg">
                AUDIT A BADGE
              </Button>
            </Link>
          </div>

          {/* Guarantee Markers */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-6 border-t-2 border-ink/20 font-mono text-[11px] text-ink/70 uppercase font-bold">
            <span>✓ 100% Client-Side Verifiable</span>
            <span>✓ RFC 8785 Canonical JSON</span>
            <span>✓ Open Source (MIT)</span>
          </div>
        </div>
      </section>
    </div>
  );
}
