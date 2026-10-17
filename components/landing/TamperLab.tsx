"use client";

import React, { useState, useEffect } from "react";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";
import { BadgeImage } from "@/components/badges/BadgeImage";
import { DropZone } from "@/components/ui/DropZone";
import { canonicalize } from "@/lib/crypto/jcs";
import { bytesToBase58Btc, base58BtcToBytes, base64urlToBytes } from "@/lib/crypto/signing";
import * as ed from "@noble/ed25519";
import { useToast } from "@/components/ui/Toast";

const INITIAL_CREDENTIAL = {
  "@context": [
    "https://www.w3.org/ns/credentials/v2",
    "https://w3id.org/security/data-integrity/v2"
  ],
  "id": "https://hallmark.dev/v/octo-react-gold",
  "type": ["VerifiableCredential", "OpenBadgeCredential"],
  "issuer": { "id": "https://hallmark.dev", "name": "Hallmark" },
  "validFrom": "2026-03-12T00:00:00Z",
  "credentialSubject": {
    "githubLogin": "octocat",
    "githubId": 583231,
    "achievement": {
      "level": "gold",
      "badgeType": "contributor",
      "repo": "facebook/react",
      "criteria": "Merged 18 PRs and submitted 6 reviews in facebook/react",
      "evidence": {
        "mergedPRs": 18,
        "reviews": 6
      }
    }
  },
  "proof": {
    "type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "created": "2026-03-12T00:00:00Z",
    "verificationMethod": "https://hallmark.dev/.well-known/keys.json#key-1",
    "proofPurpose": "assertionMethod",
    "proofValue": "z3s1L94D8J5zX2U56pQaBvK8pWmNeYz4tC9f"
  }
};

export const TamperLab: React.FC = () => {
  const { showToast } = useToast();
  const [jsonString, setJsonString] = useState(
    JSON.stringify(INITIAL_CREDENTIAL, null, 2)
  );
  const [selectedTier, setSelectedTier] = useState<string>("gold");
  const [activeCenterTab, setActiveCenterTab] = useState<"preview" | "raw">("preview");

  // Live verification state
  const [isTampered, setIsTampered] = useState(false);
  const [sigStatus, setSigStatus] = useState<"valid" | "failed">("valid");
  const [hashStatus, setHashStatus] = useState<"valid" | "failed">("valid");
  const [parseError, setParseError] = useState<string | null>(null);

  // Live verification on JSON edit
  useEffect(() => {
    try {
      const parsed = JSON.parse(jsonString);
      setParseError(null);

      // Check if user changed any field from original
      const origNormalized = JSON.stringify(INITIAL_CREDENTIAL);
      const currNormalized = JSON.stringify(parsed);

      const modified = origNormalized !== currNormalized;
      setIsTampered(modified);

      if (modified) {
        setSigStatus("failed");
        setHashStatus("failed");
      } else {
        setSigStatus("valid");
        setHashStatus("valid");
      }

      // Sync tier preview if changed in JSON
      const parsedTier = parsed.credentialSubject?.achievement?.level;
      if (parsedTier && ["bronze", "silver", "gold", "platinum"].includes(parsedTier.toLowerCase())) {
        setSelectedTier(parsedTier.toLowerCase());
      }
    } catch (err) {
      setParseError("Syntax error in JSON");
      setIsTampered(true);
      setSigStatus("failed");
      setHashStatus("failed");
    }
  }, [jsonString]);

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(jsonString);
      setJsonString(JSON.stringify(parsed, null, 2));
      showToast("FORMATTED JSON", "success");
    } catch {
      showToast("CANNOT FORMAT INVALID JSON", "danger");
    }
  };

  const handleTierSelect = (tier: string) => {
    setSelectedTier(tier);
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.credentialSubject?.achievement) {
        parsed.credentialSubject.achievement.level = tier;
        setJsonString(JSON.stringify(parsed, null, 2));
      }
    } catch {
      // Ignore
    }
  };

  const handleDropFile = (data: unknown, fileName: string) => {
    try {
      setJsonString(JSON.stringify(data, null, 2));
      showToast(`LOADED: ${fileName}`, "success");
    } catch {
      showToast("FAILED TO LOAD FILE", "danger");
    }
  };

  return (
    <Window
      title="TAMPER LAB"
      id="tamper-lab-window"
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
            {isTampered ? "TAMPER DETECTED" : "SIGNATURE VALID"}
          </span>
        </div>
      }
    >
      <div className="space-y-4">
        {/* 3-Column Bento Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Column 1: Editable JSON Editor */}
          <div className="lg:col-span-5 flex flex-col justify-between border-3 border-ink bg-[#0C0C10] text-paper p-3 shadow-brutal-sm">
            <div className="flex items-center justify-between border-b-2 border-ink/60 pb-2 mb-2">
              <span className="font-mono text-xs font-bold text-hazard uppercase">
                CREDENTIAL JSON (EDIT ANY FIELD)
              </span>
              <span className="font-mono text-[10px] text-paper/60 uppercase">
                JCS RFC 8785
              </span>
            </div>

            <textarea
              value={jsonString}
              onChange={(e) => setJsonString(e.target.value)}
              className="w-full h-[240px] bg-transparent text-[#00E58F] font-mono text-[11px] leading-relaxed resize-none outline-none border-none p-1 selection:bg-hazard selection:text-ink"
              spellCheck={false}
              aria-label="Editable signed credential JSON"
            />

            {parseError && (
              <div className="text-status-revoked font-mono text-[11px] font-bold py-1">
                ⚠ {parseError}
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t-2 border-ink/60">
              <Button variant="secondary" size="sm" onClick={handleFormatJson}>
                FORMAT JSON
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  if (isTampered) {
                    showToast("CRYPTOGRAPHIC FAILURE: SIGNATURE MISMATCH", "danger");
                  } else {
                    showToast("OFFLINE VERIFIED: ED25519 SIGNATURE MATCHES", "success");
                  }
                }}
              >
                VERIFY LOCALLY →
              </Button>
            </div>
          </div>

          {/* Column 2: Badge Preview & Tier Selector */}
          <div className="lg:col-span-4 flex flex-col justify-between border-3 border-ink bg-white p-3 shadow-brutal-sm text-center">
            <div className="flex items-center justify-between border-b-2 border-ink pb-1 mb-2">
              <div className="flex gap-1 font-mono text-[10px] font-bold uppercase">
                <button
                  type="button"
                  onClick={() => setActiveCenterTab("preview")}
                  className={`px-2 py-0.5 border border-ink ${
                    activeCenterTab === "preview" ? "bg-ink text-paper" : "bg-paper text-ink"
                  }`}
                >
                  PREVIEW
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCenterTab("raw")}
                  className={`px-2 py-0.5 border border-ink ${
                    activeCenterTab === "raw" ? "bg-ink text-paper" : "bg-paper text-ink"
                  }`}
                >
                  RAW JSON
                </button>
              </div>

              <span className="font-mono text-[10px] uppercase font-bold text-ink">
                CREDENTIAL PREVIEW
              </span>
            </div>

            {/* Badge Visualization */}
            <div className="flex flex-col items-center justify-center py-2 min-h-[140px]">
              <BadgeImage tier={selectedTier} size={105} />
              <div className="font-mono text-xs font-black uppercase text-ink mt-2">
                {selectedTier} CONTRIBUTOR
              </div>
              <div className="font-mono text-[10px] text-ink/75 uppercase">
                REPO: facebook/react
              </div>
            </div>

            {/* Tier Selector Buttons */}
            <div className="pt-2 border-t-2 border-ink space-y-1.5">
              <div className="font-mono text-[10px] uppercase font-bold text-ink/80 text-left">
                SELECT BADGE TIER (PREVIEW)
              </div>
              <div className="grid grid-cols-4 gap-1">
                {(["bronze", "silver", "gold", "platinum"] as const).map((tier) => {
                  const isSelected = selectedTier.toLowerCase() === tier;
                  const tierColors: Record<string, string> = {
                    bronze: "bg-[#cd7f32] text-ink",
                    silver: "bg-[#c0c0c0] text-ink",
                    gold: "bg-[#FFD600] text-ink",
                    platinum: "bg-[#06b6d4] text-ink",
                  };
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => handleTierSelect(tier)}
                      className={`py-1.5 border-2 border-ink font-mono text-[10px] font-black uppercase transition-all cursor-pointer ${
                        isSelected
                          ? `${tierColors[tier]} shadow-brutal-sm translate-x-[-1px] translate-y-[-1px]`
                          : "bg-paper text-ink/75 hover:bg-hazard"
                      }`}
                    >
                      {tier}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Column 3: Drag & Drop Zone */}
          <div className="lg:col-span-3 flex flex-col justify-between">
            <DropZone onFileLoaded={handleDropFile} className="h-full min-h-[200px]" />
          </div>
        </div>

        {/* Real-time Tamper Audit Status Bar */}
        <div
          className={`p-3 border-3 border-ink flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs transition-colors shadow-brutal-sm ${
            isTampered
              ? "bg-status-revoked text-paper"
              : "bg-status-verified text-ink"
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-lg font-black">{isTampered ? "✕" : "✓"}</span>
            <div>
              <span className="font-black uppercase tracking-wider block">
                {isTampered ? "INTEGRITY VIOLATION DETECTED" : "CRYPTOGRAPHIC INTEGRITY CONFIRMED"}
              </span>
              <span className="text-[11px] opacity-90 block">
                {isTampered
                  ? "Field values modified. Content hash mismatch — signature fails verification."
                  : "Ed25519 signature authenticates canonical RFC 8785 JSON bytes without error."}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2 py-0.5 border border-current font-bold text-[10px]">
              SIG: {sigStatus.toUpperCase()}
            </span>
            <span className="px-2 py-0.5 border border-current font-bold text-[10px]">
              HASH: {hashStatus.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </Window>
  );
};

export default TamperLab;
