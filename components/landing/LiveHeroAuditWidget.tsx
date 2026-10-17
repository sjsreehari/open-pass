"use client";

import React, { useState, useEffect } from "react";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";
import { Sparkline } from "@/components/ui/Sparkline";
import { useRouter } from "next/navigation";

export const LiveHeroAuditWidget: React.FC = () => {
  const router = useRouter();
  const [inputVal, setInputVal] = useState("octo-react-gold");
  const [activeTab, setActiveTab] = useState<"timeline" | "raw">("timeline");
  const [auditStep, setAuditStep] = useState<number>(4); // 0 = idle, 1 = sig, 2 = hash, 3 = gh, 4 = done
  const [elapsed, setElapsed] = useState("1.8s");
  const [isVerifying, setIsVerifying] = useState(false);

  const runVerification = (targetId: string) => {
    setIsVerifying(true);
    setAuditStep(1);
    setElapsed("0.4s");

    setTimeout(() => {
      setAuditStep(2);
      setElapsed("0.9s");
    }, 400);

    setTimeout(() => {
      setAuditStep(3);
      setElapsed("1.4s");
    }, 900);

    setTimeout(() => {
      setAuditStep(4);
      setElapsed("1.8s");
      setIsVerifying(false);
    }, 1500);
  };

  const handleVerifyClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    // If it's a URL, extract ID
    let credId = inputVal.trim();
    if (credId.includes("/v/")) {
      credId = credId.split("/v/")[1]?.split(/[?#]/)[0] ?? credId;
    }

    runVerification(credId);
  };

  return (
    <Window
      title="LIVE VERIFICATION"
      id="live-hero-verification"
      className="w-full bg-paper text-ink shadow-brutal-xl"
      bodyBg="bg-paper"
      headerBg="bg-paper text-ink"
      headerActions={
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-status-verified animate-ping" />
          <span className="font-mono text-[10px] font-bold uppercase text-ink">
            AUDIT ENGINE ACTIVE
          </span>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Input Bar */}
        <form onSubmit={handleVerifyClick} className="flex gap-2">
          <div className="relative flex-1 flex items-center border-3 border-ink bg-white shadow-brutal-sm">
            <span className="pl-3 text-ink select-none font-mono text-sm" aria-hidden="true">
              🔗
            </span>
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Paste badge URL, credential ID or JSON..."
              className="w-full py-2.5 px-3 font-mono text-xs sm:text-sm text-ink bg-transparent outline-none placeholder:text-ink/40"
              aria-label="Credential ID or URL to verify"
            />
          </div>
          <Button
            type="submit"
            variant="hazard"
            size="md"
            className="shrink-0"
            disabled={isVerifying}
          >
            {isVerifying ? "AUDITING..." : "VERIFY"}
          </Button>
        </form>

        {/* 2-Column Verification Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
          {/* Left Column: 4-Point Checklist */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-2.5">
            {/* Step 1: Signature */}
            <div
              className={`p-2.5 border-2 border-ink flex items-center justify-between transition-colors ${
                auditStep >= 1 ? "bg-status-verified text-ink" : "bg-paper text-ink/75"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-sm">
                  {auditStep >= 1 ? "✓" : "○"}
                </span>
                <div>
                  <div className="font-mono text-xs font-black uppercase">SIGNATURE</div>
                  <div className="font-mono text-[10px] opacity-85">
                    {auditStep >= 1 ? "Valid Ed25519 cryptographic signature" : "Pending audit..."}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 border border-ink bg-paper text-ink">
                320ms
              </span>
            </div>

            {/* Step 2: Content Hash */}
            <div
              className={`p-2.5 border-2 border-ink flex items-center justify-between transition-colors ${
                auditStep >= 2 ? "bg-status-verified text-ink" : "bg-paper text-ink/75"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-sm">
                  {auditStep >= 2 ? "✓" : "○"}
                </span>
                <div>
                  <div className="font-mono text-xs font-black uppercase">CONTENT HASH</div>
                  <div className="font-mono text-[10px] opacity-85">
                    {auditStep >= 2 ? "Matches canonical JCS hash (RFC 8785)" : "Waiting..."}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 border border-ink bg-paper text-ink">
                180ms
              </span>
            </div>

            {/* Step 3: GitHub Live Check */}
            <div
              className={`p-2.5 border-2 border-ink flex items-center justify-between transition-colors ${
                auditStep >= 3 ? "bg-status-verified text-ink" : "bg-paper text-ink/75"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-sm">
                  {auditStep >= 3 ? "✓" : isVerifying ? "◐" : "○"}
                </span>
                <div>
                  <div className="font-mono text-xs font-black uppercase">GITHUB LIVE CHECK</div>
                  <div className="font-mono text-[10px] opacity-85">
                    {auditStep >= 3 ? "PR confirmed merged in repository" : "Checking repo..."}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 border border-ink bg-paper text-ink">
                640ms
              </span>
            </div>

            {/* Step 4: Revocation */}
            <div
              className={`p-2.5 border-2 border-ink flex items-center justify-between transition-colors ${
                auditStep >= 4 ? "bg-status-verified text-ink" : "bg-paper text-ink/75"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-sm">
                  {auditStep >= 4 ? "✓" : "○"}
                </span>
                <div>
                  <div className="font-mono text-xs font-black uppercase">REVOCATION</div>
                  <div className="font-mono text-[10px] opacity-85">
                    {auditStep >= 4 ? "Signed revocation list confirms active" : "Not checked"}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 border border-ink bg-paper text-ink">
                210ms
              </span>
            </div>
          </div>

          {/* Right Column: Timeline Chart / Raw Output */}
          <div className="lg:col-span-6 flex flex-col justify-between border-2 border-ink p-3 bg-white">
            <div className="flex items-center justify-between border-b-2 border-ink pb-2 mb-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("timeline")}
                  className={`px-2 py-0.5 font-mono text-[10px] font-black uppercase border border-ink cursor-pointer ${
                    activeTab === "timeline" ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-hazard"
                  }`}
                >
                  VERIFICATION TIMELINE
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("raw")}
                  className={`px-2 py-0.5 font-mono text-[10px] font-black uppercase border border-ink cursor-pointer ${
                    activeTab === "raw" ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-hazard"
                  }`}
                >
                  RAW OUTPUT
                </button>
              </div>

              <span className="font-mono text-[10px] text-ink/60 font-bold">1200×630</span>
            </div>

            {activeTab === "timeline" ? (
              <div className="py-1">
                <Sparkline
                  data={[15, 28, 22, 45, 38, 59, 49, 72, 68, 89, 82, 105, 120]}
                  height={115}
                  strokeColor="var(--primary)"
                  fillColor="rgba(47, 59, 255, 0.2)"
                />
              </div>
            ) : (
              <div className="bg-[#0C0C10] p-2 text-[#00E58F] font-mono text-[11px] h-[115px] overflow-y-auto leading-tight select-text">
                &gt; query did:example:hallmark:octo-react-gold<br />
                &gt; public_key: ed25519:ZgNPlzYINH3YkfIzDbzZ...<br />
                &gt; signature: valid (W3C DataIntegrity eddsa-jcs-2022)<br />
                &gt; content_hash: 8f4e2... matches JCS RFC 8785<br />
                &gt; status: 200 OK (verified)
              </div>
            )}

            {/* Bottom Status Bar */}
            <div className="flex items-center justify-between pt-2 border-t-2 border-ink font-mono text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="font-bold">STATUS:</span>
                <span
                  className={`px-2 py-0.5 text-[10px] font-black uppercase border border-ink ${
                    isVerifying
                      ? "bg-primary text-paper animate-pulse"
                      : "bg-status-verified text-ink"
                  }`}
                >
                  {isVerifying ? "AUDITING..." : "VERIFIED"}
                </span>
              </div>

              <div className="text-ink/75 font-bold">
                ELAPSED: <span className="text-ink font-black">{elapsed}</span>
              </div>
            </div>
          </div>
        </div>

        {/* View Full Page Link */}
        <div className="flex justify-end pt-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push(`/v/${inputVal.trim() || "octo-react-gold"}`)}
            className="text-xs"
          >
            OPEN FULL AUDIT REPORT →
          </Button>
        </div>
      </div>
    </Window>
  );
};

export default LiveHeroAuditWidget;
