import { Metadata } from "next";
import Link from "next/link";
import { Window } from "@/components/ui/Window";
import { CodeBlock } from "@/components/ui/CodeBlock";

export const metadata: Metadata = {
  title: "API Reference — Hallmark Docs",
  description: "REST API v1 documentation for Hallmark credentials, verification, and dynamic badges.",
};

export default function ApiDocsPage() {
  const endpoints = [
    {
      method: "GET",
      path: "/api/v1/verify/:id",
      badgeColor: "bg-status-verified text-ink",
      desc: "Full verification of a credential including Ed25519 cryptographic signature, RFC 8785 content hash match, and live GitHub PR re-checks.",
      example: 'curl -s https://hallmark.dev/api/v1/verify/octo-react-gold | jq .',
    },
    {
      method: "GET",
      path: "/v/:id.json",
      badgeColor: "bg-primary text-paper",
      desc: "Returns the raw W3C OpenBadge 3.0 signed Verifiable Credential document.",
      example: 'curl -s https://hallmark.dev/v/octo-react-gold.json',
    },
    {
      method: "GET",
      path: "/api/v1/users/:login/credentials",
      badgeColor: "bg-hazard text-ink",
      desc: "Lists all public credentials earned by a specific GitHub contributor.",
      example: 'curl -s https://hallmark.dev/api/v1/users/octocat/credentials',
    },
    {
      method: "GET",
      path: "/.well-known/keys.json",
      badgeColor: "bg-ink text-paper",
      desc: "Returns the issuer's public keys in standard JWK Set (RFC 8037) format for Ed25519 signature checks.",
      example: 'curl -s https://hallmark.dev/.well-known/keys.json',
    },
    {
      method: "GET",
      path: "/badge/:id.svg",
      badgeColor: "bg-status-verified text-ink",
      desc: "Dynamic auto-updating vector badge for repository and profile READMEs (supports ?style=card&theme=dark|light).",
      example: '<img src="https://hallmark.dev/badge/octo-react-gold.svg" alt="Hallmark" />',
    },
    {
      method: "GET",
      path: "/card/:id.png",
      badgeColor: "bg-primary text-paper",
      desc: "1200x630 high-resolution share card PNG with QR code pointing to the verification page.",
      example: 'curl -O https://hallmark.dev/card/octo-react-gold.png',
    },
  ];

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Header Window */}
      <Window
        title="REST API V1 SPECIFICATION"
        id="api-docs-header"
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
            <span className="text-xs text-ink/70 uppercase">API Reference</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold uppercase text-ink">
            Public API Reference
          </h1>
          <p className="text-xs sm:text-sm text-ink/80 uppercase max-w-2xl leading-relaxed">
            CORS-enabled public endpoints for programmatic credential queries, offline verification, and dynamic badges.
          </p>
        </div>
      </Window>

      {/* Endpoints List */}
      <div className="space-y-6">
        {endpoints.map((ep, i) => (
          <Window
            key={i}
            title={`${ep.method} ${ep.path}`}
            id={`ep-${i}`}
            className="bg-paper text-ink shadow-brutal-lg"
          >
            <div className="p-4 sm:p-6 space-y-4 font-mono text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`px-2.5 py-1 border-2 border-ink font-black text-xs uppercase ${ep.badgeColor}`}
                >
                  {ep.method}
                </span>
                <code className="text-sm font-bold text-ink bg-white px-2 py-0.5 border border-ink">
                  {ep.path}
                </code>
              </div>

              <p className="text-xs text-ink/80 leading-relaxed max-w-3xl">
                {ep.desc}
              </p>

              <div className="space-y-1.5 pt-2 border-t-2 border-ink/20">
                <span className="text-[10px] font-bold uppercase text-ink/60 block">
                  Example Request:
                </span>
                <CodeBlock code={ep.example} language="bash" maxHeight="80px" />
              </div>
            </div>
          </Window>
        ))}
      </div>
    </div>
  );
}
