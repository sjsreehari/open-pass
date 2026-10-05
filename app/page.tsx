import { Metadata } from "next";
import Link from "next/link";
import { APP_CONFIG, BadgeLevel, BadgeType } from "@/config/app";
import { Emblem } from "@/components/badges/Emblem";
import { LiveDemoWidget } from "@/components/landing/LiveDemoWidget";
import {
  ShieldCheck,
  Key,
  Terminal,
  ArrowRight,
  GitPullRequest,
  CheckCircle2,
  Sparkles,
  Lock,
  FileCode2,
  Github,
  Award,
} from "lucide-react";

export const metadata: Metadata = {
  title: `${APP_CONFIG.APP_NAME} — ${APP_CONFIG.TAGLINE}`,
  description:
    "Cryptographically verifiable badges for open source contributions. Signed with Ed25519, backed by W3C Verifiable Credentials.",
};

export default function LandingPage() {
  const sampleTiers: Array<{ level: BadgeLevel; type: BadgeType; name: string; desc: string }> = [
    {
      level: "bronze",
      type: "contributor",
      name: "Bronze Contributor",
      desc: "First merged PR in an open source project.",
    },
    {
      level: "silver",
      type: "contributor",
      name: "Silver Contributor",
      desc: "5+ merged PRs with non-trivial contributions.",
    },
    {
      level: "gold",
      type: "contributor",
      name: "Gold Contributor",
      desc: "15+ merged PRs + 5 code reviews in starred repositories.",
    },
    {
      level: "platinum",
      type: "contributor",
      name: "Platinum Contributor",
      desc: "30+ merged PRs, 20+ reviews, and 6+ months sustained commitment.",
    },
  ];

  return (
    <div className="space-y-24 py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* ─── Hero Section ─────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto text-center space-y-8 relative">
        {/* Ambient background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-cyan-500/15 via-blue-600/10 to-transparent blur-[120px] pointer-events-none rounded-full" />

        {/* Announcement pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/40 text-cyan-300 text-xs font-mono backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>Open Source • W3C Verifiable Credentials • Ed25519</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold font-outfit tracking-tight text-white leading-[1.1]">
          Verified proof of your{" "}
          <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 bg-clip-text text-transparent">
            open source work.
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p className="max-w-2xl mx-auto text-slate-300 text-base sm:text-lg leading-relaxed">
          The badge image is not the proof. The proof is an{" "}
          <strong className="text-white font-semibold">Ed25519-signed cryptographic credential</strong>{" "}
          behind a public verification URL. Embed in GitHub READMEs, share on LinkedIn, and verify anywhere.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold font-outfit text-sm shadow-xl shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 group"
          >
            <span>Claim Your Badges</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="#how-it-works"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-semibold text-sm transition-all"
          >
            How Verification Works
          </Link>
        </div>

        {/* Live Demo Search Box */}
        <div className="pt-8">
          <LiveDemoWidget />
        </div>
      </section>

      {/* ─── How It Works (3 Steps) ────────────────────────────────────────── */}
      <section id="how-it-works" className="max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-bold">
            Trust &amp; Cryptography
          </h2>
          <h3 className="text-3xl sm:text-4xl font-bold font-outfit text-white">
            How Hallmark Verification Works
          </h3>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Traditional badges can be faked in Photoshop. Hallmark badges are backed by mathematical signatures and live GitHub audits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="glass-panel rounded-3xl p-8 space-y-4 relative group hover:border-cyan-500/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <GitPullRequest className="w-6 h-6" />
            </div>
            <div className="text-xs font-mono text-cyan-400 font-semibold uppercase">
              Step 01
            </div>
            <h4 className="text-lg font-bold text-white">Connect GitHub &amp; Audit</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              We query your public pull requests and reviews using the GitHub GraphQL API. Anti-gaming heuristics ignore self-merges, bot commits, and trivial edits under 3 lines.
            </p>
          </div>

          {/* Step 2 */}
          <div className="glass-panel rounded-3xl p-8 space-y-4 relative group hover:border-cyan-500/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Key className="w-6 h-6" />
            </div>
            <div className="text-xs font-mono text-amber-400 font-semibold uppercase">
              Step 02
            </div>
            <h4 className="text-lg font-bold text-white">Ed25519 Signing (RFC 8785)</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              We compile a W3C OpenBadge 3.0 document, serialize it canonically using RFC 8785 (JCS), compute the SHA-256 hash, and sign it with an Ed25519 private key.
            </p>
          </div>

          {/* Step 3 */}
          <div className="glass-panel rounded-3xl p-8 space-y-4 relative group hover:border-cyan-500/40 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Terminal className="w-6 h-6" />
            </div>
            <div className="text-xs font-mono text-blue-400 font-semibold uppercase">
              Step 03
            </div>
            <h4 className="text-lg font-bold text-white">Universal Verification</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Anyone can verify the credential at <code className="text-cyan-300">/v/[id]</code>, query the raw JSON, or run our offline CLI with zero dependency on our servers.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Badge Gallery ─────────────────────────────────────────────────── */}
      <section id="gallery" className="max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-bold">
            Four Levels of Mastery
          </h2>
          <h3 className="text-3xl sm:text-4xl font-bold font-outfit text-white">
            Structured Contributor Tiers
          </h3>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Clear, data-driven milestones that celebrate genuine open source impact from your first merged PR to sustained multi-month commitment.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sampleTiers.map((tier) => (
            <div
              key={tier.level}
              className="glass-panel rounded-3xl p-6 text-center space-y-4 flex flex-col items-center justify-between hover:border-slate-700 transition-all"
            >
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-inner">
                <Emblem level={tier.level} type={tier.type} size={80} />
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-mono uppercase font-bold text-cyan-400">
                  {tier.level}
                </div>
                <h4 className="text-base font-bold text-white">{tier.name}</h4>
                <p className="text-xs text-slate-400 leading-relaxed pt-1">{tier.desc}</p>
              </div>

              <div className="pt-2 w-full">
                <div className="text-[10px] font-mono text-slate-500 border-t border-slate-800/80 pt-3">
                  W3C VC Verified
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FAQ Section ──────────────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <h3 className="text-3xl font-bold font-outfit text-white">
            Frequently Asked Questions
          </h3>
          <p className="text-sm text-slate-400">
            Everything you need to know about Hallmark and verifiable credentials.
          </p>
        </div>

        <div className="space-y-4">
          <div className="glass-panel rounded-2xl p-6 space-y-2">
            <h4 className="text-base font-bold text-white">
              Why not just use regular Shields.io badges?
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Anyone can write Markdown linking a Shields.io image claiming to be a maintainer. The image itself provides zero proof. Hallmark credentials are signed by our Ed25519 private key, stored in JCS canonical JSON, and backed by live GitHub verification. Tampering with any field makes mathematical verification fail.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-6 space-y-2">
            <h4 className="text-base font-bold text-white">
              How does the offline CLI verifier work?
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              You can run <code className="text-cyan-300">npx hallmark-verify &lt;url&gt;</code>. It fetches our public keys from <code className="text-cyan-300">/.well-known/keys.json</code> and validates the Ed25519 signature directly on your machine. You do not need to trust our web UI.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-6 space-y-2">
            <h4 className="text-base font-bold text-white">
              How do you prevent gaming and badge farming?
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Our rules engine enforces: (1) ignoring PRs under 3 changed lines, (2) ignoring PRs opened and merged within 10 seconds, (3) excluding repos owned by the contributor for contributor badges, and (4) star and contributor thresholds for high tiers.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Ready to Claim Banner ────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto glass-panel rounded-3xl p-8 sm:p-12 text-center space-y-6 border-cyan-500/30 shadow-2xl shadow-cyan-950/50">
        <h3 className="text-2xl sm:text-3xl font-bold font-outfit text-white">
          Ready to showcase your verified contributions?
        </h3>
        <p className="text-sm text-slate-300 max-w-lg mx-auto">
          Sign in with GitHub, scan your merged pull requests, and embed your verified badge into your repo README in under 60 seconds.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold font-outfit text-sm shadow-xl shadow-cyan-500/25 transition-all"
        >
          <span>Get Started with GitHub</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
