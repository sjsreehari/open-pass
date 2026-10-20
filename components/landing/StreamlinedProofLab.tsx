"use client";

import React, { useState } from "react";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";
import { BadgeImage } from "@/components/badges/BadgeImage";
import { useToast } from "@/components/ui/Toast";

interface Scenario {
  id: string;
  label: string;
  badgeType: "authentic" | "tampered";
  claimant: string;
  repo: string;
  prs: number;
  reviews: number;
  tier: "gold" | "silver" | "bronze" | "platinum";
  tamperReason?: string;
}

const PRESET_SCENARIOS: Scenario[] = [
  {
    id: "authentic",
    label: "✓ 1. AUTHENTIC GOLD CREDENTIAL",
    badgeType: "authentic",
    claimant: "octocat",
    repo: "facebook/react",
    prs: 18,
    reviews: 6,
    tier: "gold",
  },
  {
    id: "tamper-count",
    label: "⚠ 2. FORGED PR COUNT (18 ➔ 9,999)",
    badgeType: "tampered",
    claimant: "octocat",
    repo: "facebook/react",
    prs: 9999,
    reviews: 6,
    tier: "platinum",
    tamperReason: "PR count inflated from 18 to 9,999. Canonical JCS hash broke the Ed25519 cryptographic signature.",
  },
  {
    id: "tamper-author",
    label: "⚠ 3. SPOOFED AUTHOR IDENTITY",
    badgeType: "tampered",
    claimant: "impostor-developer",
    repo: "facebook/react",
    prs: 18,
    reviews: 6,
    tier: "gold",
    tamperReason: "Claimant identity swapped to 'impostor-developer'. DID subject mismatch rejected by issuer key.",
  },
];

export const StreamlinedProofLab: React.FC = () => {
  const { showToast } = useToast();
  const [selectedScenario, setSelectedScenario] = useState<Scenario>(PRESET_SCENARIOS[0]!);
  const [showJsonDrawer, setShowJsonDrawer] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string>("gold");

  const isTampered = selectedScenario.badgeType === "tampered";

  const handleScenarioSelect = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setSelectedTier(scenario.tier);
    if (scenario.badgeType === "tampered") {
      showToast("FORGERY SIMULATED: SIGNATURE BROKEN", "danger");
    } else {
      showToast("AUTHENTIC CREDENTIAL VERIFIED", "success");
    }
  };

  const sampleJson = {
    "@context": [
      "https://www.w3.org/ns/credentials/v2",
      "https://w3id.org/security/data-integrity/v2"
    ],
    id: `https://hallmark.dev/v/react-${selectedScenario.tier}`,
    type: ["VerifiableCredential", "OpenBadgeCredential"],
    issuer: { id: "https://hallmark.dev", name: "Hallmark" },
    credentialSubject: {
      githubLogin: selectedScenario.claimant,
      achievement: {
        level: selectedTier,
        repo: selectedScenario.repo,
        evidence: {
          mergedPRs: selectedScenario.prs,
          reviews: selectedScenario.reviews
        }
      }
    },
    proof: {
      type: "DataIntegrityProof",
      cryptosuite: "eddsa-jcs-2022",
      proofValue: isTampered ? "INVALID_TAMPERED_SIG_z3s1L94..." : "z3s1L94D8J5zX2U56pQaBvK8pWmNeYz4tC9f"
    }
  };

  return (
    <Window
      title="INTERACTIVE PROOF LAB"
      id="streamlined-tamper-lab"
      className="w-full bg-paper text-ink shadow-brutal-xl"
      bodyBg="bg-paper"
      headerBg="bg-paper text-ink"
      headerActions={
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 border-2 border-ink text-[10px] font-mono font-black uppercase tracking-wider ${
              isTampered ? "bg-status-revoked text-paper" : "bg-status-verified text-ink"
            }`}
          >
            {isTampered ? "INTEGRITY FAILED" : "CRYPTOGRAPHICALLY AUTHENTIC"}
          </span>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Intro Banner */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b-2 border-ink pb-4">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-black uppercase text-ink">
              TEST HOW ED25519 PREVENTS FORGERIES
            </h3>
            <p className="font-mono text-xs text-ink/75 uppercase tracking-wide mt-1">
              Select a scenario below to test how mathematical verification reacts to data tampering.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowJsonDrawer(!showJsonDrawer)}
              className="px-3 py-1.5 border-2 border-ink bg-white hover:bg-hazard font-mono text-xs font-black uppercase tracking-wider shadow-brutal-sm transition-all"
            >
              {showJsonDrawer ? "HIDE RAW JSON ▲" : "INSPECT RAW JSON ▼"}
            </button>
          </div>
        </div>

        {/* 1-Click Scenario Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PRESET_SCENARIOS.map((scenario) => {
            const isSelected = selectedScenario.id === scenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleScenarioSelect(scenario)}
                className={`p-3 border-3 border-ink text-left font-mono transition-all cursor-pointer ${
                  isSelected
                    ? scenario.badgeType === "tampered"
                      ? "bg-status-revoked text-paper shadow-brutal-sm translate-x-[-1px] translate-y-[-1px]"
                      : "bg-status-verified text-ink shadow-brutal-sm translate-x-[-1px] translate-y-[-1px]"
                    : "bg-white text-ink hover:bg-hazard"
                }`}
              >
                <div className="text-xs font-black tracking-wider uppercase mb-1">
                  {scenario.label}
                </div>
                <div className={`text-[10px] ${isSelected && scenario.badgeType === "tampered" ? "text-paper/90" : "text-ink/70"}`}>
                  Claimant: @{scenario.claimant} • {scenario.prs} Merged PRs
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Lab Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Column 1: Credential Card (Left) */}
          <div className="lg:col-span-5 bg-white border-3 border-ink p-4 shadow-brutal-sm flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b-2 border-ink pb-2 font-mono text-[10px] font-bold uppercase">
                <span className="text-ink/60">CREDENTIAL PAYLOAD</span>
                <span className="bg-ink text-hazard px-1.5 py-0.5">W3C VC 2.0</span>
              </div>

              <div className="space-y-2 font-mono text-xs">
                <div className="flex justify-between py-1 border-b border-ink/20">
                  <span className="text-ink/60">CONTRIBUTOR:</span>
                  <span className="font-black text-ink">@{selectedScenario.claimant}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-ink/20">
                  <span className="text-ink/60">REPOSITORY:</span>
                  <span className="font-bold text-ink">{selectedScenario.repo}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-ink/20">
                  <span className="text-ink/60">MERGED PRS:</span>
                  <span className={`font-black ${isTampered ? "text-status-revoked" : "text-ink"}`}>
                    {selectedScenario.prs} {isTampered && "(FORGED)"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-ink/20">
                  <span className="text-ink/60">CODE REVIEWS:</span>
                  <span className="font-bold text-ink">{selectedScenario.reviews}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-ink/60">ISSUER DID:</span>
                  <span className="font-bold text-ink truncate max-w-[160px]">did:web:hallmark.dev</span>
                </div>
              </div>
            </div>

            {/* Quick Tier Select */}
            <div className="pt-3 border-t-2 border-ink">
              <div className="font-mono text-[10px] font-bold uppercase text-ink/70 mb-1.5">
                BADGE TIER:
              </div>
              <div className="grid grid-cols-4 gap-1">
                {(["bronze", "silver", "gold", "platinum"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedTier(tier)}
                    className={`py-1 border border-ink font-mono text-[9px] font-black uppercase cursor-pointer ${
                      selectedTier === tier ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-hazard"
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: Badge Visual Display (Center) */}
          <div className="lg:col-span-3 bg-white border-3 border-ink p-4 shadow-brutal-sm flex flex-col items-center justify-center text-center">
            <div className="font-mono text-[10px] font-bold uppercase text-ink/60 mb-2">
              BADGE IMAGE PREVIEW
            </div>

            <div className="relative py-2">
              <BadgeImage tier={selectedTier} size={110} />
              {isTampered && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="font-mono font-black text-status-revoked text-4xl select-none opacity-80">
                    ✕
                  </span>
                </div>
              )}
            </div>

            <div className="font-mono text-xs font-black uppercase text-ink mt-2">
              {selectedTier} CONTRIBUTOR
            </div>
            <div className="font-mono text-[10px] text-ink/65 uppercase">
              {isTampered ? "IMAGE CANNOT BE TRUSTED" : "MATHEMATICALLY SIGNED"}
            </div>
          </div>

          {/* Column 3: Cryptographic Audit Results (Right) */}
          <div className="lg:col-span-4 bg-white border-3 border-ink p-4 shadow-brutal-sm flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b-2 border-ink pb-2 font-mono text-[10px] font-bold uppercase">
                <span className="text-ink/60">AUDIT VERDICT</span>
                <span
                  className={`px-2 py-0.5 border border-ink font-black ${
                    isTampered ? "bg-status-revoked text-paper" : "bg-status-verified text-ink"
                  }`}
                >
                  {isTampered ? "TAMPERED" : "PASS"}
                </span>
              </div>

              {/* Status Checks */}
              <div className="space-y-2 font-mono text-xs">
                <div
                  className={`p-2 border border-ink flex items-center justify-between ${
                    isTampered ? "bg-red-50 text-status-revoked" : "bg-green-50 text-ink"
                  }`}
                >
                  <span className="font-bold">ED25519 SIGNATURE:</span>
                  <span className="font-black">{isTampered ? "FAILED ✕" : "VALID ✓"}</span>
                </div>

                <div
                  className={`p-2 border border-ink flex items-center justify-between ${
                    isTampered ? "bg-red-50 text-status-revoked" : "bg-green-50 text-ink"
                  }`}
                >
                  <span className="font-bold">CANONICAL JCS HASH:</span>
                  <span className="font-black">{isTampered ? "MISMATCH ✕" : "MATCHED ✓"}</span>
                </div>
              </div>

              {/* Verdict Explanation */}
              <p className="font-mono text-[11px] leading-relaxed text-ink/80 pt-1">
                {isTampered
                  ? selectedScenario.tamperReason
                  : "The payload strictly authenticates against the cryptographic signature issued by Hallmark's Ed25519 key. No data was modified."}
              </p>
            </div>

            <div className="pt-3 border-t-2 border-ink">
              <Button
                variant={isTampered ? "hazard" : "primary"}
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  if (isTampered) {
                    showToast("CRYPTOGRAPHIC SIGNATURE REJECTS THIS CLAIM", "danger");
                  } else {
                    showToast("100% CRYPTOGRAPHIC INTEGRITY VERIFIED", "success");
                  }
                }}
              >
                {isTampered ? "RE-AUDIT CHECKSUM" : "VERIFY OFFLINE →"}
              </Button>
            </div>
          </div>
        </div>

        {/* Collapsible Developer JSON Inspector */}
        {showJsonDrawer && (
          <div className="border-3 border-ink bg-[#0C0C10] text-paper p-4 shadow-brutal-sm">
            <div className="flex items-center justify-between border-b border-paper/20 pb-2 mb-3">
              <span className="font-mono text-xs font-bold text-hazard uppercase">
                SIGNED CREDENTIAL JSON (W3C DATA INTEGRITY)
              </span>
              <span className="font-mono text-[10px] text-paper/60 uppercase">
                RFC 8785 JCS CANONICAL
              </span>
            </div>
            <pre className="text-[#00E58F] font-mono text-xs overflow-x-auto p-2 bg-black/40 leading-relaxed max-h-[220px]">
              {JSON.stringify(sampleJson, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </Window>
  );
};

export default StreamlinedProofLab;
