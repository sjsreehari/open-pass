import { Metadata } from "next";
import Link from "next/link";
import { Window } from "@/components/ui/Window";
import { CodeBlock } from "@/components/ui/CodeBlock";

export const metadata: Metadata = {
  title: "Verification Specification — Hallmark Docs",
  description: "Cryptographic standards, RFC 8785 canonicalization, Ed25519 signing flow, and offline verification rules.",
};

export default function VerificationSpecPage() {
  const steps = [
    {
      num: "01",
      title: "Construct Canonical Document",
      desc: "Assemble the standard JSON payload according to W3C VC 2.0 and Open Badges 3.0, omitting the proof block.",
    },
    {
      num: "02",
      title: "Canonicalize via RFC 8785 (JCS)",
      desc: "Sort all object keys lexicographically by Unicode code point, format numbers per ECMAScript specification, and eliminate all extraneous whitespace.",
    },
    {
      num: "03",
      title: "Compute SHA-256 Digest",
      desc: "Compute the 256-bit hash over the canonical UTF-8 bytes to establish the permanent contentHash.",
    },
    {
      num: "04",
      title: "Ed25519 Signature",
      desc: "Sign the exact canonical byte stream with the issuer's private Ed25519 key seed via @noble/ed25519.",
    },
    {
      num: "05",
      title: "Attach Cryptographic Proof",
      desc: "Append either a DataIntegrityProof (eddsa-jcs-2022) or Ed25519Signature2020 proof block containing the verificationMethod and signature bytes.",
    },
  ];

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Header Window */}
      <Window
        title="VERIFICATION SPECIFICATION V1.0"
        id="spec-header"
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
            <span className="text-xs text-ink/70 uppercase">Protocol Specification</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold uppercase text-ink">
            Hallmark Verification Specification
          </h1>
          <p className="text-xs sm:text-sm text-ink/80 uppercase max-w-2xl leading-relaxed">
            Cryptographic standards, RFC 8785 canonicalization, Ed25519 signing flow, and offline independent verification rules.
          </p>
        </div>
      </Window>

      {/* 5-Step Signing Procedure */}
      <Window
        title="THE 5-STEP SIGNING &amp; AUDIT PROCEDURE"
        id="procedure-window"
        className="bg-paper text-ink shadow-brutal-lg"
      >
        <div className="p-4 sm:p-6 space-y-4 font-mono text-xs">
          <div className="space-y-3">
            {steps.map((s) => (
              <div
                key={s.num}
                className="p-4 border-2 border-ink bg-white shadow-brutal-sm flex items-start gap-4"
              >
                <span className="w-8 h-8 bg-hazard text-ink border-2 border-ink font-display font-black text-sm flex items-center justify-center shrink-0">
                  {s.num}
                </span>
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-ink uppercase">
                    {s.title}
                  </h3>
                  <p className="text-xs text-ink/80 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Window>

      {/* Offline Verification */}
      <Window
        title="OFFLINE INDEPENDENT VERIFICATION (CLI)"
        id="offline-verify-window"
        className="bg-paper text-ink shadow-brutal-lg"
      >
        <div className="p-4 sm:p-6 space-y-4 font-mono text-xs">
          <p className="text-ink/80 leading-relaxed">
            Any party can verify a Hallmark credential without trusting our servers or database. The CLI downloads the credential, queries the issuer public keys from <code>/.well-known/keys.json</code>, validates RFC 8785 canonical hash integrity, and executes the Ed25519 signature algorithm locally on your machine:
          </p>
          <CodeBlock
            code="npx hallmark-verify https://hallmark.dev/v/octo-react-gold"
            language="bash"
            maxHeight="80px"
          />
        </div>
      </Window>
    </div>
  );
}
