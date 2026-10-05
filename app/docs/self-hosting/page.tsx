import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Server, Terminal, Check } from "lucide-react";

export const metadata: Metadata = {
  title: "Self-Hosting Guide — Hallmark Docs",
};

export default function SelfHostingDocsPage() {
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
            DevOps &amp; Infrastructure
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-outfit text-white">
            Self-Hosting Hallmark
          </h1>
          <p className="text-sm text-slate-300">
            One-command local setup, Docker Compose deployment, and production hardening checklist.
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 text-sm text-slate-300 leading-relaxed font-sans">
          <h2 className="text-xl font-bold font-outfit text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-cyan-400" />
            1. Quick Start with Docker Compose
          </h2>
          <div className="p-4 rounded-xl bg-black/70 border border-slate-800 font-mono text-xs text-cyan-300 space-y-2 overflow-x-auto">
            <div># 1. Clone repository</div>
            <div>git clone https://github.com/your-org/hallmark.git &amp;&amp; cd hallmark</div>
            <div className="pt-2"># 2. Launch PostgreSQL container</div>
            <div>docker compose up -d</div>
            <div className="pt-2"># 3. Install packages &amp; approve build scripts</div>
            <div>pnpm install &amp;&amp; pnpm approve-builds --all</div>
            <div className="pt-2"># 4. Generate Ed25519 signing keys &amp; seed demo data</div>
            <div>pnpm keygen &amp;&amp; pnpm db:push &amp;&amp; pnpm db:seed</div>
            <div className="pt-2"># 5. Start dev server</div>
            <div>pnpm dev</div>
          </div>

          <h2 className="text-xl font-bold font-outfit text-white flex items-center gap-2 pt-4 border-t border-slate-800">
            <Check className="w-5 h-5 text-emerald-400" />
            2. Production Environment Checklist
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-xs text-slate-300">
            <li>Ensure <code className="text-cyan-300">NEXT_PUBLIC_APP_URL</code> is set to your production HTTPS domain.</li>
            <li>Store <code className="text-cyan-300">SIGNING_PRIVATE_KEY</code> in a secure key vault or secret manager.</li>
            <li>Configure <code className="text-cyan-300">ADMIN_GITHUB_LOGINS</code> with authorized GitHub handles for the admin interface.</li>
            <li>Point your reverse proxy (Nginx, Traefik, Caddy, or Cloudflare) to port 3000.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
