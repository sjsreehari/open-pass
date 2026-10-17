import { Metadata } from "next";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import { Window } from "@/components/ui/Window";
import { CodeBlock } from "@/components/ui/CodeBlock";

export const metadata: Metadata = {
  title: "Documentation — Hallmark",
  description:
    "Comprehensive guides, verification specifications, API references, and self-hosting documentation for Hallmark.",
};

export default function DocsPage() {
  const docSections = [
    {
      title: "Verification Specification",
      desc: "W3C Verifiable Credentials 2.0, Open Badges 3.0 data models, RFC 8785 JCS canonicalization, and Ed25519 signing.",
      href: "/docs/verification-spec",
      tag: "W3C SPEC",
    },
    {
      title: "Public API Reference",
      desc: "OpenAPI-compliant endpoints for /api/v1/verify, credentials, user lookups, and dynamic SVG badges.",
      href: "/docs/api",
      tag: "REST API",
    },
    {
      title: "System Architecture",
      desc: "Subsystem breakdowns, cryptographic boundaries, key rotation runbook, and caching mechanics.",
      href: "/docs/architecture",
      tag: "ARCH",
    },
    {
      title: "Self-Hosting Guide",
      desc: "Deploy your own independent Hallmark instance with Docker Compose, PostgreSQL, and custom OAuth.",
      href: "/docs/self-hosting",
      tag: "DEVOPS",
    },
  ];

  return (
    <div className="space-y-10 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Header Window */}
      <Window
        title="DOCUMENTATION &amp; PROTOCOL SPECS"
        id="docs-header-win"
        className="bg-paper text-ink shadow-brutal-xl"
        headerBg="bg-ink text-paper"
      >
        <div className="p-4 space-y-2 font-mono">
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold uppercase text-ink">
            Hallmark Protocol Docs
          </h1>
          <p className="text-xs text-ink/75 uppercase max-w-2xl leading-relaxed">
            Technical documentation for developers, verifiers, and open-source maintainers integrating cryptographically verifiable badges.
          </p>
        </div>
      </Window>

      {/* 2-Column Documentation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Sidebar Nav Window */}
        <div className="lg:col-span-4 space-y-4">
          <Window title="NAVIGATION" id="docs-nav-win" className="bg-paper text-ink shadow-brutal-lg">
            <nav className="space-y-2 font-mono text-xs">
              <Link
                href="/docs"
                className="block p-2 border-2 border-ink bg-hazard text-ink font-bold uppercase shadow-brutal-sm"
              >
                ▸ Overview &amp; Guides
              </Link>
              <Link
                href="/docs/verification-spec"
                className="block p-2 border-2 border-ink bg-white text-ink font-bold uppercase hover:bg-paper transition-colors"
              >
                W3C Verification Spec
              </Link>
              <Link
                href="/docs/api"
                className="block p-2 border-2 border-ink bg-white text-ink font-bold uppercase hover:bg-paper transition-colors"
              >
                Public API Reference
              </Link>
              <Link
                href="/docs/architecture"
                className="block p-2 border-2 border-ink bg-white text-ink font-bold uppercase hover:bg-paper transition-colors"
              >
                System Architecture
              </Link>
              <Link
                href="/docs/self-hosting"
                className="block p-2 border-2 border-ink bg-white text-ink font-bold uppercase hover:bg-paper transition-colors"
              >
                Self-Hosting Guide
              </Link>
              <Link
                href="/design"
                className="block p-2 border-2 border-ink bg-ink text-hazard font-bold uppercase hover:bg-black transition-colors"
              >
                ⚡ Design System Catalog
              </Link>
            </nav>
          </Window>

          {/* Quick CLI Window */}
          <Window title="QUICK VERIFY CLI" className="bg-paper text-ink shadow-brutal-md">
            <div className="space-y-2 font-mono text-xs">
              <span className="text-[10px] text-ink/70 font-bold uppercase">Run offline:</span>
              <CodeBlock code="npx hallmark-verify https://hallmark.dev/v/octo-react-gold" maxHeight="100px" />
            </div>
          </Window>
        </div>

        {/* Right Column: Readable Prose Area */}
        <div className="lg:col-span-8 space-y-6">
          <Window title="CORE PROTOCOL MANUAL" className="bg-paper text-ink shadow-brutal-lg">
            <div className="p-4 sm:p-6 space-y-6 font-mono text-xs leading-relaxed">
              <div className="space-y-2">
                <span className="px-2 py-0.5 border border-ink bg-hazard font-black text-[10px] uppercase">
                  PHILOSOPHY
                </span>
                <h2 className="text-xl font-display font-black uppercase text-ink">
                  &quot;The Badge Image is Not the Proof&quot;
                </h2>
                <p className="text-ink/80">
                  Hallmark treats visual SVG and PNG badges strictly as cosmetic presentations.
                  The cryptographic proof resides in an RFC 8785 canonical JSON document signed with an Ed25519 private key seed, verified against issuer public keys hosted at <code>/.well-known/keys.json</code>.
                </p>
              </div>

              {/* Documentation Topic Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {docSections.map((doc) => (
                  <Link
                    key={doc.href}
                    href={doc.href}
                    className="p-4 border-2 border-ink bg-white hover:bg-hazard/15 shadow-brutal-sm space-y-2 transition-all block group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-1.5 py-0.5 border border-ink bg-ink text-paper text-[10px] font-black uppercase">
                        {doc.tag}
                      </span>
                      <span className="font-black group-hover:translate-x-1 transition-transform">
                        →
                      </span>
                    </div>
                    <div className="font-bold text-sm text-ink uppercase">
                      {doc.title}
                    </div>
                    <p className="text-[11px] text-ink/75 leading-tight">
                      {doc.desc}
                    </p>
                  </Link>
                ))}
              </div>

              {/* Sample Document JSON */}
              <div className="space-y-2 pt-4 border-t-2 border-ink">
                <h3 className="font-black text-sm uppercase text-ink">
                  Sample W3C Verifiable Credential Structure
                </h3>
                <CodeBlock
                  code={`{
  "@context": [
    "https://www.w3.org/ns/credentials/v2",
    "https://w3id.org/security/data-integrity/v2"
  ],
  "id": "https://hallmark.dev/v/octo-react-gold",
  "type": ["VerifiableCredential", "OpenBadgeCredential"],
  "issuer": { "id": "https://hallmark.dev", "name": "Hallmark" },
  "proof": {
    "type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "verificationMethod": "https://hallmark.dev/.well-known/keys.json#key-1"
  }
}`}
                  language="json"
                  maxHeight="220px"
                />
              </div>
            </div>
          </Window>
        </div>
      </div>
    </div>
  );
}
