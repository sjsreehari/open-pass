import { Metadata } from "next";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import { Button } from "@/components/ui/Button";
import { Ribbon } from "@/components/ui/Ribbon";
import { LiveHeroAuditWidget } from "@/components/landing/LiveHeroAuditWidget";
import { TamperLab } from "@/components/landing/TamperLab";
import { StandardsBento, WhyHallmarkBento } from "@/components/landing/StandardsBento";
import { LeaderboardWindow, CtaWindow } from "@/components/landing/LeaderboardWindow";

export const metadata: Metadata = {
  title: `${APP_CONFIG.APP_NAME} — Verified proof of your open source work`,
  description:
    "The badge image is not the proof. Cryptographically verifiable badges for open source contributions. Signed with Ed25519, verified in public.",
};

export default function LandingPage() {
  return (
    <div className="space-y-12 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* ─── Hero Section ─────────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-4">
        {/* Left Column: Giant Headline & Pitch */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-extrabold uppercase text-ink dark:text-paper leading-[1.02] tracking-tight">
              THE BADGE<br />
              <span className="bg-ink text-hazard px-3 py-1 inline-block border-3 border-ink shadow-brutal-sm mt-1">
                IS NOT
              </span><br />
              THE PROOF.
            </h1>
          </div>

          <p className="font-mono text-xs sm:text-sm text-ink dark:text-paper uppercase tracking-wider max-w-xl leading-relaxed">
            <strong className="text-ink dark:text-hazard font-black">HALLMARK</strong> is an open-source platform for cryptographically verifiable badges and credentials. Prove skills. Build trust. Own your story.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link href="/v/octo-react-gold">
              <Button variant="hazard" size="lg">
                VERIFY A BADGE →
              </Button>
            </Link>

            <Link href="/r/facebook/react">
              <Button variant="secondary" size="lg">
                EXPLORE CREDENTIALS →
              </Button>
            </Link>
          </div>

          {/* Quick specs ticker pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="px-2 py-1 bg-ink text-hazard font-mono text-[10px] font-bold uppercase border-2 border-ink">
              W3C VC 2.0
            </span>
            <span className="px-2 py-1 bg-paper text-ink font-mono text-[10px] font-bold uppercase border-2 border-ink">
              OPEN BADGES 3.0
            </span>
            <span className="px-2 py-1 bg-primary text-paper font-mono text-[10px] font-bold uppercase border-2 border-ink">
              ED25519 CRYPTOSUITE
            </span>
            <span className="px-2 py-1 bg-status-verified text-ink font-mono text-[10px] font-bold uppercase border-2 border-ink">
              RFC 8785 JCS
            </span>
          </div>
        </div>

        {/* Right Column: Live Verification Window */}
        <div className="lg:col-span-6">
          <LiveHeroAuditWidget />
        </div>
      </section>

      {/* ─── Tilted Counter-Directional Ribbon ─────────────────────────────── */}
      <section className="py-2 overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8">
        <Ribbon
          items={[
            "@OCTOCAT VERIFIED GOLD IN FACEBOOK/REACT",
            "128,400+ VERIFIED SIGNATURES",
            "ED25519 DATA INTEGRITY PROOF",
            "CANONICAL JCS CONTENT HASH",
            "NO TRUST REQUIRED",
          ]}
          direction="right"
          speed={22}
          tilt={-2.2}
          bg="bg-primary text-paper"
        />
      </section>

      {/* ─── Standards & Why Hallmark Bento Row ────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StandardsBento />
        <WhyHallmarkBento />
      </section>

      {/* ─── Signature Feature: Tamper Lab ─────────────────────────────────── */}
      <section>
        <TamperLab />
      </section>

      {/* ─── Leaderboard & CTA Windows Row ─────────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex">
          <LeaderboardWindow />
        </div>
        <div className="lg:col-span-5 flex">
          <CtaWindow />
        </div>
      </section>
    </div>
  );
}
