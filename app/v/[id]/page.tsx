import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { verifyCredentialById } from "@/lib/credentials/verifier";
import { Emblem } from "@/components/badges/Emblem";
import { APP_CONFIG, BadgeLevel, BadgeType } from "@/config/app";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ExternalLink,
  Copy,
  Terminal,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Share2,
} from "lucide-react";
import { TechnicalPanel } from "@/components/verification/TechnicalPanel";
import { VerificationActions } from "@/components/verification/VerificationActions";

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const result = await verifyCredentialById(params.id);
  if (!result) {
    return { title: "Badge Not Found" };
  }

  const { achievement, holder } = result.details;
  const statusPrefix = result.status === "verified" ? "✅ Verified" : "⚠️ " + result.status.toUpperCase();
  const title = `${statusPrefix}: ${holder.githubLogin} — ${achievement.level.toUpperCase()} ${achievement.badgeType} badge`;
  const description = `${achievement.criteria} in ${achievement.repo ?? "open source"}. Cryptographically verified by Hallmark.`;
  const ogImageUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/card/${params.id}.png`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function VerificationPage({ params }: PageProps) {
  const result = await verifyCredentialById(params.id);

  if (!result) {
    notFound();
  }

  const { holder, achievement, issuedAt, contentHash, keyId, publicKey } = result.details;
  const isVerified = result.status === "verified";
  const isRevoked = result.status === "revoked";
  const isTampered = result.status === "tampered";

  const hostUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const verifyUrl = `${hostUrl}/v/${params.id}`;
  const rawJsonUrl = `${hostUrl}/v/${params.id}.json`;

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Verification Status Banner */}
        <div
          className={`rounded-2xl p-6 border transition-all ${
            isVerified
              ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300 shadow-xl shadow-emerald-950/50"
              : isRevoked
              ? "bg-rose-950/40 border-rose-500/40 text-rose-300 shadow-xl shadow-rose-950/50"
              : "bg-amber-950/40 border-amber-500/40 text-amber-300 shadow-xl shadow-amber-950/50"
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                  isVerified
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : isRevoked
                    ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                    : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                }`}
              >
                {isVerified ? (
                  <ShieldCheck className="w-8 h-8" />
                ) : isRevoked ? (
                  <ShieldAlert className="w-8 h-8" />
                ) : (
                  <AlertTriangle className="w-8 h-8" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase tracking-wider font-mono px-2 py-0.5 rounded-full bg-black/40 border border-current">
                    {result.status}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">ID: {params.id}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold font-outfit text-white mt-1">
                  {isVerified
                    ? "Cryptographically Verified Credential"
                    : isRevoked
                    ? "Credential Has Been Revoked"
                    : "Credential Tampering Detected"}
                </h1>
                {isRevoked && result.revokedReason && (
                  <p className="text-sm text-rose-300/90 mt-1">
                    Revocation reason: {result.revokedReason}
                  </p>
                )}
              </div>
            </div>

            <VerificationActions
              credentialId={params.id}
              holder={holder.githubLogin}
              badgeName={`${achievement.level} ${achievement.badgeType}`}
              verifyUrl={verifyUrl}
            />
          </div>
        </div>

        {/* Badge Card & Subject Overview */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Badge Emblem Display */}
            <div className="flex flex-col items-center gap-3">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-inner flex items-center justify-center">
                <Emblem
                  level={achievement.level as BadgeLevel}
                  type={achievement.badgeType as BadgeType}
                  size={120}
                  showGlow={isVerified}
                />
              </div>
              <span className="text-xs uppercase font-mono tracking-widest text-slate-400 font-semibold">
                {achievement.level} tier
              </span>
            </div>

            {/* Achievement details */}
            <div className="flex-1 space-y-4 text-center md:text-left">
              <div>
                <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                  Awarded To
                </div>
                <div className="flex items-center justify-center md:justify-start gap-3 mt-1">
                  <a
                    href={`https://github.com/${holder.githubLogin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-2xl font-bold text-white hover:text-cyan-400 transition-colors flex items-center gap-2 group"
                  >
                    @{holder.githubLogin}
                    <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
                  </a>
                  <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">
                    GitHub #{holder.githubId}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Achievement
                </div>
                <h2 className="text-xl font-bold text-slate-100 capitalize">
                  {achievement.level} {achievement.badgeType}
                  {achievement.repo && (
                    <span className="text-slate-400 font-normal">
                      {" "}
                      in{" "}
                      <a
                        href={`https://github.com/${achievement.repo}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:underline font-mono"
                      >
                        {achievement.repo}
                      </a>
                    </span>
                  )}
                </h2>
                <p className="text-slate-300 text-sm mt-1">{achievement.criteria}</p>
              </div>

              {/* Evidence Details */}
              <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-4 text-xs font-mono text-slate-400 justify-center md:justify-start">
                <div>
                  Issued: <span className="text-slate-200">{new Date(issuedAt).toLocaleDateString()}</span>
                </div>
                {Boolean(achievement.evidence["mergedPRs"]) && (
                  <div>
                    Merged PRs: <span className="text-emerald-400">{String(achievement.evidence["mergedPRs"])}</span>
                  </div>
                )}
                {Boolean(achievement.evidence["reviews"]) && (
                  <div>
                    Reviews: <span className="text-blue-400">{String(achievement.evidence["reviews"])}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Evidence Links (PRs) */}
          {Array.isArray(achievement.evidence["prUrls"]) && achievement.evidence["prUrls"].length > 0 && (
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <div className="text-xs font-mono uppercase text-slate-400">
                Verified Pull Request Evidence
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(achievement.evidence["prUrls"] as string[]).slice(0, 6).map((url, i) => (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 text-xs font-mono text-slate-300 hover:text-cyan-400 transition-colors group"
                  >
                    <span className="truncate max-w-[280px]">
                      {url.replace("https://github.com/", "")}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 flex-shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Live 3-Check Verification Audit Matrix */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-4">
          <h3 className="text-lg font-bold font-outfit text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-cyan-400" />
            Live Verification Pipeline
          </h3>
          <p className="text-xs text-slate-400">
            Every view executes 3 independent verification checks against cryptographic signatures and live GitHub state.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {/* Check A */}
            <div
              className={`p-4 rounded-xl border ${
                result.checks.signatureValid
                  ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-200"
                  : "bg-rose-950/20 border-rose-500/30 text-rose-200"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono uppercase tracking-wider">Check A</span>
                {result.checks.signatureValid ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
              </div>
              <div className="font-semibold text-sm text-white">Ed25519 Signature</div>
              <div className="text-xs text-slate-400 mt-1">
                {result.checks.signatureValid
                  ? "Authentic signature matching issuer public key."
                  : "Invalid signature or tampering detected."}
              </div>
            </div>

            {/* Check B */}
            <div
              className={`p-4 rounded-xl border ${
                result.checks.hashMatches
                  ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-200"
                  : "bg-rose-950/20 border-rose-500/30 text-rose-200"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono uppercase tracking-wider">Check B</span>
                {result.checks.hashMatches ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
              </div>
              <div className="font-semibold text-sm text-white">JCS Canonical Hash</div>
              <div className="text-xs text-slate-400 mt-1">
                {result.checks.hashMatches
                  ? "SHA-256 hash matches canonical RFC 8785 bytes."
                  : "Content hash mismatch; credential payload changed."}
              </div>
            </div>

            {/* Check C */}
            <div
              className={`p-4 rounded-xl border ${
                result.checks.evidenceRechecked
                  ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-200"
                  : "bg-amber-950/20 border-amber-500/30 text-amber-200"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono uppercase tracking-wider">Check C</span>
                {result.checks.evidenceRechecked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                )}
              </div>
              <div className="font-semibold text-sm text-white">Live GitHub State</div>
              <div className="text-xs text-slate-400 mt-1">
                {result.checks.evidenceRecheckNote ?? "Evidence verified against GitHub records."}
              </div>
            </div>
          </div>
        </div>

        {/* Technical Cryptographic Inspection Panel */}
        <TechnicalPanel
          credentialId={params.id}
          contentHash={contentHash}
          keyId={keyId}
          publicKey={publicKey}
          rawJsonUrl={rawJsonUrl}
          verifyUrl={verifyUrl}
        />
      </div>
    </div>
  );
}
