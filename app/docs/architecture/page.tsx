import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Cpu, Database, Shield, Lock } from "lucide-react";

export const metadata: Metadata = {
  title: "Architecture — Hallmark Docs",
};

export default function ArchitectureDocsPage() {
  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          href="/docs"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Documentation
        </Link>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            System Design
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-outfit text-white">
            Architecture &amp; Data Pipeline
          </h1>
          <p className="text-sm text-slate-300">
            Internal subsystem breakdown, cryptographic boundaries, and caching architecture.
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 text-sm text-slate-300 leading-relaxed font-sans">
          <h2 className="text-xl font-bold font-outfit text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            Core Subsystems
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="font-bold text-white text-base">Cryptographic Engine</div>
              <p className="text-xs text-slate-400">
                Implements Ed25519 signing using <code className="text-cyan-300">@noble/ed25519</code> and RFC 8785 JSON Canonicalization Scheme for reproducible content hashing.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="font-bold text-white text-base">Rules Engine</div>
              <p className="text-xs text-slate-400">
                Data-driven evaluation of pull requests, reviews, and contributor tenures with strict anti-farming filters (&gt;3 changed lines, &gt;10s merge window).
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="font-bold text-white text-base">SVG &amp; PNG Rendering</div>
              <p className="text-xs text-slate-400">
                High-throughput dynamic vector badges via customized templates and 1200x630 share card PNG rendering powered by <code className="text-cyan-300">@resvg/resvg-js</code>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="font-bold text-white text-base">Token Security &amp; Privacy</div>
              <p className="text-xs text-slate-400">
                AES-256-GCM authenticated encryption for tokens at rest and rotating salted SHA-256 IP hashing for audit logs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
