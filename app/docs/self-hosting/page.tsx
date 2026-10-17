import { Metadata } from "next";
import Link from "next/link";
import { Window } from "@/components/ui/Window";
import { CodeBlock } from "@/components/ui/CodeBlock";

export const metadata: Metadata = {
  title: "Self-Hosting Guide — Hallmark Docs",
  description: "One-command local setup, Docker Compose deployment, and production hardening checklist.",
};

export default function SelfHostingDocsPage() {
  const quickStartSteps = `# 1. Clone repository
git clone https://github.com/your-org/hallmark.git && cd hallmark

# 2. Launch PostgreSQL container
docker compose up -d

# 3. Install packages & approve build scripts
pnpm install && pnpm approve-builds --all

# 4. Generate Ed25519 signing keys & seed demo data
pnpm keygen && pnpm db:push && pnpm db:seed

# 5. Start dev server
pnpm dev`;

  const checklist = [
    { label: "NEXT_PUBLIC_APP_URL", desc: "Set to your canonical HTTPS domain (no trailing slash)." },
    { label: "SIGNING_PRIVATE_KEY", desc: "Base64url-encoded Ed25519 seed stored in your secure vault (e.g. AWS Secrets Manager, GitHub Secrets)." },
    { label: "ADMIN_GITHUB_LOGINS", desc: "Comma-separated GitHub handles permitted to view the /admin dashboard." },
    { label: "DATABASE_URL", desc: "PostgreSQL 16 connection string with SSL enabled for production." },
    { label: "REVERSE PROXY", desc: "Point Cloudflare, Nginx, or Caddy to port 3000 with gzip/brotli enabled." },
  ];

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Header Window */}
      <Window
        title="DEVOPS &amp; DEPLOYMENT MANUAL"
        id="self-hosting-header"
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
            <span className="text-xs text-ink/70 uppercase">Self-Hosting</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold uppercase text-ink">
            Self-Hosting Hallmark
          </h1>
          <p className="text-xs sm:text-sm text-ink/80 uppercase max-w-2xl leading-relaxed">
            One-command local setup, Docker Compose deployment, and production hardening checklist.
          </p>
        </div>
      </Window>

      {/* Step 1: Docker Compose */}
      <Window
        title="1. QUICK START (DOCKER COMPOSE)"
        id="docker-step"
        className="bg-paper text-ink shadow-brutal-lg"
      >
        <div className="p-4 sm:p-6 space-y-4 font-mono text-xs">
          <p className="text-ink/80">
            Run the following commands in order to get a fully functioning local Hallmark node with signed credentials:
          </p>
          <CodeBlock code={quickStartSteps} language="bash" maxHeight="200px" />
        </div>
      </Window>

      {/* Step 2: Production Checklist */}
      <Window
        title="2. PRODUCTION HARDENING CHECKLIST"
        id="prod-checklist"
        className="bg-paper text-ink shadow-brutal-lg"
      >
        <div className="p-4 sm:p-6 space-y-4 font-mono text-xs">
          <p className="text-ink/80">
            Before exposing your Hallmark instance to the public internet, ensure all production environment variables are properly provisioned:
          </p>
          <div className="space-y-3">
            {checklist.map((item, i) => (
              <div
                key={i}
                className="p-3 border-2 border-ink bg-white shadow-brutal-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2"
              >
                <div className="space-y-1">
                  <code className="px-2 py-0.5 bg-hazard text-ink border border-ink font-black text-xs">
                    {item.label}
                  </code>
                  <p className="text-[11px] text-ink/75 pt-1 sm:pt-0">
                    {item.desc}
                  </p>
                </div>
                <span className="text-[10px] font-black uppercase text-status-verified border border-ink bg-paper px-2 py-0.5 shrink-0">
                  REQUIRED
                </span>
              </div>
            ))}
          </div>
        </div>
      </Window>
    </div>
  );
}
