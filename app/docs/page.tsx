import { Metadata } from "next";
import Link from "next/link";
import { APP_CONFIG } from "@/config/app";
import {
  BookOpen,
  ShieldCheck,
  Terminal,
  Cpu,
  Server,
  FileCode2,
  ExternalLink,
  ArrowRight,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Documentation — Hallmark",
  description:
    "Comprehensive guides, verification specifications, API references, and self-hosting documentation for Hallmark.",
};

export default function DocsPage() {
  const docs = [
    {
      title: "Verification Specification",
      desc: "W3C Verifiable Credentials 2.0 and Open Badges 3.0 document schemas, RFC 8785 JCS canonicalization, and Ed25519 signing flow.",
      href: "/docs/verification-spec",
      icon: ShieldCheck,
      tag: "Spec",
    },
    {
      title: "Public API Reference",
      desc: "OpenAPI-style documentation for /api/v1/verify, credentials, user lookups, and dynamic SVG badge endpoints.",
      href: "/docs/api",
      icon: Terminal,
      tag: "REST API",
    },
    {
      title: "System Architecture",
      desc: "Detailed architectural diagram, data flow, key rotation strategy, anti-gaming engine, and caching layers.",
      href: "/docs/architecture",
      icon: Cpu,
      tag: "Architecture",
    },
    {
      title: "Self-Hosting Guide",
      desc: "Run your own independent Hallmark instance with Docker Compose, PostgreSQL, and custom GitHub OAuth credentials.",
      href: "/docs/self-hosting",
      icon: Server,
      tag: "DevOps",
    },
    {
      title: "Security & Threat Model",
      desc: "Analysis of image forgery mitigations, tamper resistance, live GitHub re-check audits, and IP anonymization.",
      href: "https://github.com/your-org/hallmark/blob/main/SECURITY.md",
      icon: FileCode2,
      tag: "Security",
    },
    {
      title: "GitHub Action Integration",
      desc: "Automatically congratulate contributors on merged pull requests and provide direct links to claim verified badges.",
      href: "https://github.com/your-org/hallmark/tree/main/action",
      icon: BookOpen,
      tag: "CI/CD",
    },
  ];

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Documentation Portal
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-outfit text-white">
            Hallmark Documentation
          </h1>
          <p className="text-slate-300 text-sm max-w-2xl">
            Explore the cryptographic specifications, public REST endpoints, architecture diagrams, and guides for embedding verifiable badges across open source projects.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {docs.map((doc, i) => {
            const Icon = doc.icon;
            const isExternal = doc.href.startsWith("http");
            return (
              <a
                key={i}
                href={doc.href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="glass-panel rounded-3xl p-6 sm:p-8 hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-6 group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300">
                      {doc.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold font-outfit text-white group-hover:text-cyan-400 transition-colors flex items-center gap-2">
                      {doc.title}
                      {isExternal && <ExternalLink className="w-4 h-4 opacity-50" />}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                      {doc.desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 group-hover:translate-x-1 transition-transform">
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
