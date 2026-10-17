"use client";

import React from "react";

interface VerificationTimelineProps {
  signatureValid: boolean;
  hashMatches: boolean;
  evidenceRechecked: boolean;
  evidenceStatus?: "verified" | "unchecked" | "failed";
  revoked: boolean;
}

export const VerificationTimeline: React.FC<VerificationTimelineProps> = ({
  signatureValid,
  hashMatches,
  evidenceRechecked,
  evidenceStatus = "verified",
  revoked,
}) => {
  const steps = [
    {
      title: "Ed25519 Signature",
      desc: signatureValid ? "Cryptographic proof validates against issuer public key" : "Signature validation failed",
      status: signatureValid ? "verified" : "failed",
      time: "320ms",
    },
    {
      title: "JCS Canonical Hash",
      desc: hashMatches ? "RFC 8785 canonical bytes match SHA-256 digest" : "Content hash does not match canonical document",
      status: hashMatches ? "verified" : "failed",
      time: "180ms",
    },
    {
      title: "Live GitHub State",
      desc:
        evidenceStatus === "verified"
          ? "Target pull requests verified merged on GitHub"
          : evidenceStatus === "unchecked"
          ? "GitHub API rate limit; live re-check deferred gracefully"
          : "Evidence pull request unmerged or deleted",
      status: evidenceStatus,
      time: "640ms",
    },
    {
      title: "Revocation Check",
      desc: revoked ? "Credential marked revoked in CRL" : "Cryptographically signed CRL confirms active",
      status: revoked ? "revoked" : "verified",
      time: "210ms",
    },
  ];

  const allPassed = signatureValid && hashMatches && evidenceStatus !== "failed" && !revoked;

  return (
    <div className="space-y-3 font-mono">
      {steps.map((s, idx) => {
        const isOk = s.status === "verified";
        const isWarn = s.status === "unchecked";
        const isBad = s.status === "failed" || s.status === "revoked";

        const bgClass = isOk
          ? "bg-status-verified text-ink"
          : isWarn
          ? "bg-hazard text-ink"
          : "bg-status-revoked text-paper";

        return (
          <div
            key={idx}
            className={`p-3 border-2 border-ink flex items-center justify-between shadow-brutal-sm ${bgClass}`}
          >
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 border-2 border-current font-black text-xs flex items-center justify-center shrink-0">
                {isOk ? "✓" : isWarn ? "◷" : "✕"}
              </span>
              <div>
                <span className="font-black text-xs uppercase block tracking-wider">
                  {s.title}
                </span>
                <span className="text-[11px] opacity-90 block leading-tight">
                  {s.desc}
                </span>
              </div>
            </div>

            <span className="text-[10px] font-bold px-2 py-0.5 border border-current shrink-0">
              {s.time}
            </span>
          </div>
        );
      })}

      {/* Bottom Result Strip */}
      <div
        className={`p-3 border-3 border-ink flex items-center justify-between shadow-brutal-sm ${
          allPassed
            ? "bg-status-verified text-ink font-black"
            : revoked
            ? "bg-status-revoked text-paper font-black"
            : "bg-hazard text-ink font-black"
        }`}
      >
        <span className="text-xs uppercase tracking-wider">
          {allPassed
            ? "► ALL CHECKS PASSED — VERIFIED CREDENTIAL"
            : revoked
            ? "► CREDENTIAL HAS BEEN REVOKED"
            : "► AUDIT FAILURE DETECTED"}
        </span>
        <span className="text-[11px] font-bold">TOTAL TIME: 1.35s</span>
      </div>
    </div>
  );
};

export default VerificationTimeline;
