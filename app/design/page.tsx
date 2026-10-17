"use client";

import React, { useState } from "react";
import { Window } from "@/components/ui/Window";
import { Button } from "@/components/ui/Button";
import { Ribbon } from "@/components/ui/Ribbon";
import { TabNav } from "@/components/ui/TabNav";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { Sticker } from "@/components/ui/Sticker";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Counter } from "@/components/ui/Counter";
import { Sparkline } from "@/components/ui/Sparkline";
import { DropZone } from "@/components/ui/DropZone";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { BadgeImage } from "@/components/badges/BadgeImage";
import { useTheme } from "@/components/ui/ThemeProvider";

export default function DesignSystemPage() {
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [droppedJson, setDroppedJson] = useState<string | null>(null);

  const sampleJsonCode = `{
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
    "achievement": {
      "level": "gold",
      "badgeType": "contributor",
      "repo": "facebook/react"
    }
  },
  "proof": {
    "type": "DataIntegrityProof",
    "cryptosuite": "eddsa-jcs-2022",
    "verificationMethod": "https://hallmark.dev/.well-known/keys.json#key-1"
  }
}`;

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 space-y-12 max-w-7xl mx-auto">
      {/* ─── Hero Specimen Header ─────────────────────────────────────────── */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-ink text-hazard font-mono text-xs font-black uppercase tracking-widest border-2 border-ink">
              HALLMARK DS v2.0
            </span>
            <span className="px-2.5 py-1 bg-paper text-ink font-mono text-xs font-black uppercase tracking-widest border-2 border-ink">
              NEO-BRUTALIST MAXIMALISM
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={() => setIsDialogOpen(true)}>
              TEST DIALOG MODAL
            </Button>
            <Button
              variant="hazard"
              size="sm"
              onClick={() => showToast("GLOBAL BRUTALIST TOAST TRIGGERED", "success")}
            >
              TRIGGER TOAST
            </Button>
            <Button variant="primary" size="sm" onClick={toggleTheme}>
              THEME: {theme.toUpperCase()}
            </Button>
          </div>
        </div>

        {/* Big Pixel Headline with solid ink highlight blocks */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-extrabold uppercase text-ink dark:text-paper leading-[1.05] tracking-tight">
            THE BADGE{" "}
            <span className="bg-ink text-hazard px-3 py-1 inline-block border-3 border-ink shadow-brutal-sm">
              IS NOT
            </span>{" "}
            THE PROOF.
          </h1>
          <p className="font-mono text-xs sm:text-sm text-ink dark:text-paper uppercase tracking-wider max-w-3xl leading-relaxed">
            Standardized primitives and tokens for the Hallmark frontend redesign.
            Zero glassmorphism, zero blurred gradients, 3px solid ink borders, hard offset shadows,
            and functional window docking.
          </p>
        </div>

        {/* Filter Tab Navigation */}
        <TabNav
          activeId={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: "all", label: "All Primitives" },
            { id: "windows", label: "Windows & Dock" },
            { id: "buttons", label: "Buttons & Tags" },
            { id: "status", label: "Status & Audits" },
            { id: "ribbons", label: "Marquee Ribbons" },
            { id: "charts", label: "Data & Charts" },
          ]}
        />
      </section>

      {/* ─── 1. Color Tokens Palette ─────────────────────────────────────── */}
      {(activeTab === "all" || activeTab === "status") && (
        <section className="space-y-4">
          <h2 className="font-mono text-sm font-black uppercase tracking-widest text-ink dark:text-paper flex items-center gap-2">
            <span className="w-3 h-3 bg-hazard border-2 border-ink inline-block" />
            <span>01. Core Token Palette &amp; Contrast Validation</span>
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            <div className="p-3 border-3 border-ink bg-canvas text-paper shadow-brutal-sm space-y-1">
              <span className="block text-[10px] font-mono font-bold uppercase">--canvas</span>
              <span className="block text-sm font-black font-mono">#FF4F1A</span>
              <span className="block text-[9px] font-mono text-ink font-bold">Vermilion</span>
            </div>

            <div className="p-3 border-3 border-ink bg-paper text-ink shadow-brutal-sm space-y-1">
              <span className="block text-[10px] font-mono font-bold uppercase">--paper</span>
              <span className="block text-sm font-black font-mono">#FFF1DA</span>
              <span className="block text-[9px] font-mono opacity-80">Warm Cream</span>
            </div>

            <div className="p-3 border-3 border-ink bg-ink text-paper shadow-brutal-sm space-y-1">
              <span className="block text-[10px] font-mono font-bold uppercase">--ink</span>
              <span className="block text-sm font-black font-mono">#0C0C10</span>
              <span className="block text-[9px] font-mono opacity-80">Solid Deep Ink</span>
            </div>

            <div className="p-3 border-3 border-ink bg-primary text-paper shadow-brutal-sm space-y-1">
              <span className="block text-[10px] font-mono font-bold uppercase">--primary</span>
              <span className="block text-sm font-black font-mono">#2F3BFF</span>
              <span className="block text-[9px] font-mono opacity-80">Ultramarine</span>
            </div>

            <div className="p-3 border-3 border-ink bg-hazard text-ink shadow-brutal-sm space-y-1">
              <span className="block text-[10px] font-mono font-bold uppercase">--hazard</span>
              <span className="block text-sm font-black font-mono">#FFD600</span>
              <span className="block text-[9px] font-mono opacity-80">Hazard Yellow</span>
            </div>

            <div className="p-3 border-3 border-ink bg-status-verified text-ink shadow-brutal-sm space-y-1">
              <span className="block text-[10px] font-mono font-bold uppercase">--verified</span>
              <span className="block text-sm font-black font-mono">#00E58F</span>
              <span className="block text-[9px] font-mono opacity-80">Verified Green</span>
            </div>

            <div className="p-3 border-3 border-ink bg-status-revoked text-paper shadow-brutal-sm space-y-1">
              <span className="block text-[10px] font-mono font-bold uppercase">--revoked</span>
              <span className="block text-sm font-black font-mono">#FF2E88</span>
              <span className="block text-[9px] font-mono opacity-80">Revoked Pink</span>
            </div>

            <div className="p-3 border-3 border-ink bg-status-unchecked text-ink shadow-brutal-sm space-y-1">
              <span className="block text-[10px] font-mono font-bold uppercase">--unchecked</span>
              <span className="block text-sm font-black font-mono">#FFD600</span>
              <span className="block text-[9px] font-mono opacity-80">Pending Yellow</span>
            </div>
          </div>
        </section>
      )}

      {/* ─── 2. Window Primitive Grid ─────────────────────────────────────── */}
      {(activeTab === "all" || activeTab === "windows") && (
        <section className="space-y-4">
          <h2 className="font-mono text-sm font-black uppercase tracking-widest text-ink dark:text-paper flex items-center gap-2">
            <span className="w-3 h-3 bg-primary border-2 border-ink inline-block" />
            <span>02. Window Containers &amp; Functional Dock Controls</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Standard Window */}
            <Window
              title="Standard Window"
              id="win-standard"
              headerActions={<span className="text-[10px] font-mono opacity-60">ACTIVE</span>}
            >
              <div className="space-y-3 font-mono text-xs">
                <p>
                  Features 3px solid ink border, 6px hard offset shadow, and interactive titlebar controls.
                </p>
                <div className="p-2 border-2 border-ink bg-hazard text-ink text-[11px] font-bold">
                  Try clicking:
                  <ul className="list-disc list-inside mt-1 space-y-0.5">
                    <li>Square [−] minimizes body</li>
                    <li>X [✕] sends to bottom dock strip</li>
                    <li>Expand [↗] opens fullscreen modal</li>
                  </ul>
                </div>
              </div>
            </Window>

            {/* Stepped Pixel Corners Window */}
            <Window
              title="Stepped Corners"
              id="win-stepped"
              stepped={true}
              headerBg="bg-hazard text-ink"
            >
              <div className="space-y-3 font-mono text-xs">
                <p>
                  Cut-out pixel corners via CSS polygon clip-path matching retro arcade aesthetic.
                </p>
                <Sticker variant="stamp" color="primary" rotate={-3}>
                  STAMP NOTCHED
                </Sticker>
              </div>
            </Window>

            {/* Dashed Border Panel */}
            <Window
              title="Dashed Panel Window"
              id="win-dashed"
              dashed={true}
              headerBg="bg-paper dark:bg-ink text-ink dark:text-paper"
            >
              <div className="space-y-3 font-mono text-xs">
                <p>
                  Dashed border variant ideal for staging zones, verification steps, and secondary logs.
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-bold">STATUS:</span>
                  <StatusIndicator status="verified" size="sm" />
                </div>
              </div>
            </Window>
          </div>
        </section>
      )}

      {/* ─── 3. Button Matrix & Tags ──────────────────────────────────────── */}
      {(activeTab === "all" || activeTab === "buttons") && (
        <section className="space-y-4">
          <h2 className="font-mono text-sm font-black uppercase tracking-widest text-ink dark:text-paper flex items-center gap-2">
            <span className="w-3 h-3 bg-status-verified border-2 border-ink inline-block" />
            <span>03. Chunky Button Matrix &amp; Active Shadow Translation</span>
          </h2>

          <Window title="Button Variants (Click to see active shadow collapse)">
            <div className="space-y-6">
              {/* Variant Rows */}
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="primary">Primary (Ultramarine)</Button>
                <Button variant="hazard">Hazard (Yellow) →</Button>
                <Button variant="secondary">Secondary (Paper)</Button>
                <Button variant="danger">Danger (Revoked)</Button>
                <Button variant="ghost">Ghost Button</Button>
                <Button variant="hazard" disabled>Disabled</Button>
              </div>

              {/* Sizes Row */}
              <div className="flex flex-wrap items-center gap-4 border-t-2 border-ink/20 pt-4">
                <Button variant="primary" size="sm">Small (sm)</Button>
                <Button variant="primary" size="md">Medium (md)</Button>
                <Button variant="primary" size="lg">Large (lg) →</Button>
                <Button variant="hazard" size="icon" aria-label="Icon test">✦</Button>
              </div>

              {/* Stickers & Tags */}
              <div className="flex flex-wrap items-center gap-4 border-t-2 border-ink/20 pt-4">
                <Sticker variant="tag" color="hazard">TAG: W3C VC 2.0</Sticker>
                <Sticker variant="stamp" color="verified" rotate={-4}>VERIFIED ED25519</Sticker>
                <Sticker variant="stamp" color="revoked" rotate={3}>STAMP: FRAUDULENT</Sticker>
                <Sticker variant="hazard" color="hazard">HAZARD: SYBIL DETECTED</Sticker>
                <Sticker variant="crosshair" />
              </div>
            </div>
          </Window>
        </section>
      )}

      {/* ─── 4. Marquee Ribbons ────────────────────────────────────────────── */}
      {(activeTab === "all" || activeTab === "ribbons") && (
        <section className="space-y-4">
          <h2 className="font-mono text-sm font-black uppercase tracking-widest text-ink dark:text-paper flex items-center gap-2">
            <span className="w-3 h-3 bg-status-revoked border-2 border-ink inline-block" />
            <span>04. Reusable Marquee Ribbons (Infinite, Tilted, Dual-Direction)</span>
          </h2>

          <div className="space-y-6 overflow-hidden py-4">
            {/* Top Ribbon Style */}
            <div className="space-y-1">
              <span className="font-mono text-xs uppercase font-bold text-ink dark:text-paper">
                Standard Forward Ribbon (Left)
              </span>
              <Ribbon
                items={["LIVE VERIFICATION", "ED25519 SIGNED", "OPEN BADGES 3.0", "NO TRUST REQUIRED"]}
                direction="left"
                speed={20}
                bg="bg-hazard text-ink"
              />
            </div>

            {/* Reverse & Tilted Ribbon */}
            <div className="space-y-1 pt-2">
              <span className="font-mono text-xs uppercase font-bold text-ink dark:text-paper">
                Reverse Counter-Tilted Ribbon (Right, -2.5° tilt)
              </span>
              <Ribbon
                items={["@OCTOCAT VERIFIED GOLD IN FACEBOOK/REACT", "TAMPER PROOF DATA INTEGRITY", "RFC 8785 JCS HASH"]}
                direction="right"
                speed={22}
                tilt={-2.5}
                bg="bg-primary text-paper"
              />
            </div>

            {/* Live Audit Steps Ribbon */}
            <div className="space-y-1 pt-4">
              <span className="font-mono text-xs uppercase font-bold text-ink dark:text-paper">
                Live Audit Sequence Ribbon
              </span>
              <Ribbon
                items={[
                  "CHECK 1: ED25519 SIGNATURE ... OK",
                  "CHECK 2: JCS SHA-256 CONTENT HASH ... OK",
                  "CHECK 3: GITHUB PULL REQUEST ... OK",
                  "CHECK 4: REVOCATION STATUS ... ACTIVE",
                ]}
                direction="left"
                speed={25}
                bg="bg-[#0C0C10] text-[#00E58F]"
                separator="//"
              />
            </div>
          </div>
        </section>
      )}

      {/* ─── 5. Status Indicators & Audits ─────────────────────────────────── */}
      {(activeTab === "all" || activeTab === "status") && (
        <section className="space-y-4">
          <h2 className="font-mono text-sm font-black uppercase tracking-widest text-ink dark:text-paper flex items-center gap-2">
            <span className="w-3 h-3 bg-status-verified border-2 border-ink inline-block" />
            <span>05. Status Indicators (Strict Icon + Text Accessibility)</span>
          </h2>

          <Window title="Accessible Status Matrix (Never Color Alone)">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Badges */}
              <div className="space-y-3">
                <h3 className="font-mono text-xs font-bold uppercase text-slate-500">Badge Variant</h3>
                <div className="flex flex-col gap-2.5 items-start">
                  <StatusIndicator status="verified" />
                  <StatusIndicator status="unchecked" />
                  <StatusIndicator status="could_not_recheck" label="RATE LIMITED (DEFERRED)" />
                  <StatusIndicator status="revoked" />
                  <StatusIndicator status="tampered" />
                </div>
              </div>

              {/* Row Variant */}
              <div className="space-y-3">
                <h3 className="font-mono text-xs font-bold uppercase text-slate-500">Timeline Row Variant</h3>
                <div className="space-y-2">
                  <StatusIndicator status="verified" variant="row" label="Ed25519 signature authentic" />
                  <StatusIndicator status="verified" variant="row" label="RFC 8785 canonical hash match" />
                  <StatusIndicator status="unchecked" variant="row" label="Live GitHub evidence unchecked" />
                  <StatusIndicator status="revoked" variant="row" label="Revocation registered in CRL" />
                </div>
              </div>

              {/* Sizes */}
              <div className="space-y-3">
                <h3 className="font-mono text-xs font-bold uppercase text-slate-500">Size Variants</h3>
                <div className="flex flex-col gap-2 items-start">
                  <StatusIndicator status="verified" size="sm" />
                  <StatusIndicator status="verified" size="md" />
                  <StatusIndicator status="verified" size="lg" />
                </div>
              </div>
            </div>
          </Window>
        </section>
      )}

      {/* ─── 6. Data, Counters, Charts & DropZone ──────────────────────────── */}
      {(activeTab === "all" || activeTab === "charts") && (
        <section className="space-y-4">
          <h2 className="font-mono text-sm font-black uppercase tracking-widest text-ink dark:text-paper flex items-center gap-2">
            <span className="w-3 h-3 bg-primary border-2 border-ink inline-block" />
            <span>06. Metrics, Hard-Edged Sparkline, CodeBlock &amp; DropZone</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Animated Counters Window */}
            <Window title="Animated Metrics (Viewport Count-up)">
              <div className="grid grid-cols-3 gap-4 text-center py-2">
                <Counter target={128400} suffix="+" label="Badges Verified" />
                <Counter target={1420} suffix="" label="Active Repos" />
                <Counter target={99} suffix="%" label="Tamper Detection" />
              </div>

              <div className="mt-4 pt-4 border-t-2 border-ink/20">
                <span className="font-mono text-xs font-bold uppercase block mb-2">
                  Hard-Edged Area Timeline (Inline SVG)
                </span>
                <Sparkline data={[14, 22, 18, 35, 29, 44, 38, 59, 52, 68, 62, 78, 92]} />
              </div>
            </Window>

            {/* DropZone & Local Verification */}
            <Window title="DropZone (Local File Audit)">
              <DropZone
                onFileLoaded={(data, name) => {
                  setDroppedJson(JSON.stringify(data, null, 2));
                  showToast(`Parsed: ${name}`, "success");
                }}
              />
              {droppedJson && (
                <div className="mt-4">
                  <span className="font-mono text-xs font-bold uppercase block mb-1">
                    Dropped JSON Preview:
                  </span>
                  <CodeBlock code={droppedJson.slice(0, 300) + "\n..."} maxHeight="160px" />
                </div>
              )}
            </Window>
          </div>

          {/* CodeBlock Specimen */}
          <Window title="CodeBlock Primitive with Copy &amp; Line Numbers">
            <CodeBlock code={sampleJsonCode} language="json" maxHeight="240px" />
          </Window>
        </section>
      )}

      {/* ─── 7. Single Source BadgeImage Wrapper Specimen ─────────────────── */}
      <section className="space-y-4">
        <h2 className="font-mono text-sm font-black uppercase tracking-widest text-ink dark:text-paper flex items-center gap-2">
          <span className="w-3 h-3 bg-hazard border-2 border-ink inline-block" />
          <span>07. &lt;BadgeImage /&gt; Single Wrapper Architecture</span>
        </h2>

        <Window title="All Visuals Rendered Through One <BadgeImage /> File">
          <div className="space-y-4">
            <p className="font-mono text-xs text-ink dark:text-paper">
              As required by the hard constraints, all badge visuals everywhere are surfaced strictly via{" "}
              <code className="px-1.5 py-0.5 bg-hazard text-ink font-bold border border-ink">
                &lt;BadgeImage id tier size theme /&gt;
              </code>
              . Future artwork requires touching only this file.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
              <div className="p-4 border-2 border-ink bg-paper dark:bg-ink flex flex-col items-center gap-2">
                <BadgeImage id="octo-react-gold" tier="gold" size={90} />
                <span className="font-mono text-xs font-bold uppercase">Gold Contributor</span>
              </div>
              <div className="p-4 border-2 border-ink bg-paper dark:bg-ink flex flex-col items-center gap-2">
                <BadgeImage id="octo-next-plat" tier="platinum" size={90} />
                <span className="font-mono text-xs font-bold uppercase">Platinum Contributor</span>
              </div>
              <div className="p-4 border-2 border-ink bg-paper dark:bg-ink flex flex-col items-center gap-2">
                <BadgeImage id="octo-tw-silver" tier="silver" size={90} />
                <span className="font-mono text-xs font-bold uppercase">Silver Contributor</span>
              </div>
              <div className="p-4 border-2 border-ink bg-paper dark:bg-ink flex flex-col items-center gap-2">
                <BadgeImage id="octo-tw-bronze" tier="bronze" size={90} />
                <span className="font-mono text-xs font-bold uppercase">Bronze Contributor</span>
              </div>
            </div>
          </div>
        </Window>
      </section>

      {/* ─── Interactive Test Dialog Modal ────────────────────────────────── */}
      <Dialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title="NEO-BRUTALIST MODAL DIALOG"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setIsDialogOpen(false)}>
              CANCEL
            </Button>
            <Button
              variant="hazard"
              size="sm"
              onClick={() => {
                setIsDialogOpen(false);
                showToast("CONFIRMED ACTION", "success");
              }}
            >
              CONFIRM ACTION
            </Button>
          </div>
        }
      >
        <div className="space-y-3 font-mono text-xs">
          <p>
            Accessible dialog with focus management, backdrop, and ESC key listener.
          </p>
          <div className="p-3 bg-hazard border-2 border-ink text-ink font-bold">
            ⚠ REVERSIBLE ADMIN NOTICE
          </div>
          <p>
            Pressing ESC or the top right X closes the modal and returns focus to the trigger.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
