import { Metadata } from "next";
import Link from "next/link";
import { Window } from "@/components/ui/Window";

export const metadata: Metadata = {
  title: "Architecture — Hallmark Docs",
  description: "Internal subsystem breakdown, cryptographic boundaries, and caching architecture.",
};

export default function ArchitectureDocsPage() {
  const subsystems = [
    {
      title: "Cryptographic Engine",
      code: "lib/crypto",
      desc: "Implements Ed25519 signing using @noble/ed25519 and RFC 8785 JSON Canonicalization Scheme for reproducible content hashing. Zero external key-management dependencies required for offline verification.",
      tag: "ED25519 + JCS",
      tagColor: "bg-primary text-paper",
    },
    {
      title: "Rules Engine",
      code: "lib/rules",
      desc: "Data-driven evaluation of pull requests, reviews, and contributor tenures. Implements strict anti-farming filters (>3 changed lines, >10s merge window, automated bot PR exclusion).",
      tag: "EVALUATION",
      tagColor: "bg-hazard text-ink",
    },
    {
      title: "SVG & PNG Rendering Pipeline",
      code: "lib/svg",
      desc: "High-throughput dynamic vector badges rendered via customized templates and 1200x630 share card PNG rendering powered by @resvg/resvg-js with embedded QR codes.",
      tag: "VECTOR + RASTER",
      tagColor: "bg-status-verified text-ink",
    },
    {
      title: "Token Security & Privacy",
      code: "lib/crypto/ip-hash.ts",
      desc: "AES-256-GCM authenticated encryption for tokens at rest and rotating salted SHA-256 IP hashing for audit logs to maintain GDPR and privacy compliance.",
      tag: "AES-256-GCM",
      tagColor: "bg-ink text-paper",
    },
  ];

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Header Window */}
      <Window
        title="SYSTEM ARCHITECTURE SPECIFICATION"
        id="arch-header"
        className="bg-paper text-ink shadow-brutal-xl"
        headerBg="bg-ink text-paper"
      >
        <div className="p-4 sm:p-6 space-y-3 font-mono">
          <div className="flex items-center gap-2">
            <Link
              href="/docs"
              className="text-xs font-bold uppercase underline hover:text-primary"
            >
              ← Back to Docs
            </Link>
            <span className="text-ink/40">/</span>
            <span className="text-xs text-ink/70 uppercase">System Architecture</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold uppercase text-ink">
            Architecture &amp; Data Pipeline
          </h1>
          <p className="text-xs sm:text-sm text-ink/80 uppercase max-w-2xl leading-relaxed">
            Internal subsystem breakdown, cryptographic trust boundaries, and caching architecture.
          </p>
        </div>
      </Window>

      {/* Architecture Subsystem Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {subsystems.map((sub, i) => (
          <Window
            key={i}
            title={sub.title.toUpperCase()}
            id={`sub-${i}`}
            className="bg-paper text-ink shadow-brutal-lg"
          >
            <div className="p-4 sm:p-6 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span
                  className={`px-2 py-0.5 border-2 border-ink font-black text-[10px] uppercase ${sub.tagColor}`}
                >
                  {sub.tag}
                </span>
                <code className="px-1.5 py-0.5 bg-white border border-ink text-[11px] font-bold text-ink">
                  {sub.code}
                </code>
              </div>
              <h3 className="font-display font-black text-lg uppercase text-ink">
                {sub.title}
              </h3>
              <p className="text-xs text-ink/80 leading-relaxed">
                {sub.desc}
              </p>
            </div>
          </Window>
        ))}
      </div>
    </div>
  );
}
