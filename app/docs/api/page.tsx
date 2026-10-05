import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Terminal, Code, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "API Reference — Hallmark Docs",
};

export default function ApiDocsPage() {
  const endpoints = [
    {
      method: "GET",
      path: "/api/v1/verify/:id",
      desc: "Full verification of a credential including cryptographic signature, hash match, and live GitHub PR re-checks.",
    },
    {
      method: "GET",
      path: "/v/:id.json",
      desc: "Returns the raw W3C OpenBadge 3.0 signed Verifiable Credential document.",
    },
    {
      method: "GET",
      path: "/api/v1/users/:login/credentials",
      desc: "Lists all public credentials earned by a specific GitHub contributor.",
    },
    {
      method: "GET",
      path: "/.well-known/keys.json",
      desc: "Returns the issuer's public keys in standard JWK Set (RFC 8037) format for Ed25519 signature checks.",
    },
    {
      method: "GET",
      path: "/badge/:id.svg",
      desc: "Dynamic auto-updating vector badge for repository and profile READMEs (supports ?style=card&theme=dark|light).",
    },
    {
      method: "GET",
      path: "/card/:id.png",
      desc: "1200x630 high-resolution share card PNG with QR code pointing to the verification page.",
    },
  ];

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
            REST API v1
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-outfit text-white">
            Hallmark API Reference
          </h1>
          <p className="text-sm text-slate-300">
            CORS-enabled public endpoints for programmatic credential queries, verification, and dynamic badges.
          </p>
        </div>

        <div className="space-y-4">
          {endpoints.map((ep, i) => (
            <div key={i} className="glass-panel rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/40 text-cyan-400 font-mono text-xs font-bold">
                  {ep.method}
                </span>
                <code className="text-sm font-mono text-white">{ep.path}</code>
              </div>
              <p className="text-xs text-slate-400">{ep.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
