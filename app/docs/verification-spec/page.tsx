import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Key, Terminal } from "lucide-react";

export const metadata: Metadata = {
  title: "Verification Specification — Hallmark Docs",
};

export default function VerificationSpecPage() {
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
            Standard Specification v1.0
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-outfit text-white">
            Hallmark Verification Specification
          </h1>
          <p className="text-sm text-slate-300">
            Cryptographic standards, RFC 8785 canonicalization, Ed25519 signing flow, and offline verification rules.
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 text-sm text-slate-300 leading-relaxed font-sans">
          <h2 className="text-xl font-bold font-outfit text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            1. Standards Conformity
          </h2>
          <p>
            Hallmark Verifiable Credentials strictly adhere to the <strong>W3C Verifiable Credentials Data Model v2.0</strong> and <strong>1EdTech Open Badges 3.0</strong> specifications.
          </p>

          <h2 className="text-xl font-bold font-outfit text-white flex items-center gap-2 pt-4 border-t border-slate-800">
            <Key className="w-5 h-5 text-amber-400" />
            2. The 5-Step Signing Procedure
          </h2>
          <ol className="list-decimal pl-5 space-y-3">
            <li>
              <strong>Construct Document</strong>: Build the JSON payload omitting the <code className="text-cyan-300">proof</code> block.
            </li>
            <li>
              <strong>Canonicalize via RFC 8785 (JCS)</strong>: Sort all object keys lexicographically by Unicode code point, format floats per ES6, and eliminate arbitrary whitespace.
            </li>
            <li>
              <strong>Compute SHA-256 Digest</strong>: Calculate the 256-bit hash over the canonical UTF-8 bytes to establish the permanent <code className="text-cyan-300">contentHash</code>.
            </li>
            <li>
              <strong>Ed25519 Signature</strong>: Sign the exact canonical byte stream with the issuer&apos;s private Ed25519 key seed.
            </li>
            <li>
              <strong>Attach Proof</strong>: Bundle the <code className="text-cyan-300">Ed25519Signature2020</code> proof object containing verificationMethod and base64url signature.
            </li>
          </ol>

          <h2 className="text-xl font-bold font-outfit text-white flex items-center gap-2 pt-4 border-t border-slate-800">
            <Terminal className="w-5 h-5 text-blue-400" />
            3. Offline Independent Verification
          </h2>
          <p>
            Any party can verify a Hallmark credential without trusting our servers:
          </p>
          <div className="p-3 rounded-xl bg-black/70 border border-slate-800 font-mono text-xs text-cyan-400 overflow-x-auto">
            <code>npx hallmark-verify https://hallmark.dev/v/octo-react-gold</code>
          </div>
          <p className="text-xs text-slate-400">
            The CLI downloads the credential, queries the issuer&apos;s public keys from <code className="text-cyan-300">/.well-known/keys.json</code>, checks canonical hash integrity, and executes the Ed25519 signature algorithm locally on your device.
          </p>
        </div>
      </div>
    </div>
  );
}
