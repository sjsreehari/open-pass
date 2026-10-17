"use client";

import React, { useState } from "react";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { useToast } from "@/components/ui/Toast";

interface VerificationDetailsViewerProps {
  credentialId: string;
  contentHash: string;
  computedHash: string;
  keyId: string;
  publicKey: string;
  issuedAt: string;
  rawJson: object;
  verifyUrl: string;
}

export const VerificationDetailsViewer: React.FC<VerificationDetailsViewerProps> = ({
  credentialId,
  contentHash,
  computedHash,
  keyId,
  publicKey,
  issuedAt,
  rawJson,
  verifyUrl,
}) => {
  const [activeTab, setActiveTab] = useState<"signature" | "hash" | "json">("signature");
  const { showToast } = useToast();

  const signatureJson = JSON.stringify(
    {
      alg: "Ed25519",
      cryptosuite: "eddsa-jcs-2022",
      keyId,
      publicKey,
      verificationMethod: `https://hallmark.dev/.well-known/keys.json#${keyId}`,
      proofPurpose: "assertionMethod",
      created: issuedAt,
    },
    null,
    2
  );

  const hashJson = JSON.stringify(
    {
      specification: "RFC 8785 (JSON Canonicalization Scheme)",
      canonicalHashSha256: contentHash,
      computedHashSha256: computedHash,
      match: contentHash === computedHash,
    },
    null,
    2
  );

  const fullJson = JSON.stringify(rawJson, null, 2);

  const cliCommand = `npx hallmark-verify ${verifyUrl}`;

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex items-center justify-between border-b-2 border-ink pb-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("signature")}
            className={`px-3 py-1 font-mono text-xs font-black uppercase border-2 border-ink cursor-pointer transition-colors ${
              activeTab === "signature" ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-hazard"
            }`}
          >
            Signature
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("hash")}
            className={`px-3 py-1 font-mono text-xs font-black uppercase border-2 border-ink cursor-pointer transition-colors ${
              activeTab === "hash" ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-hazard"
            }`}
          >
            Content Hash
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("json")}
            className={`px-3 py-1 font-mono text-xs font-black uppercase border-2 border-ink cursor-pointer transition-colors ${
              activeTab === "json" ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-hazard"
            }`}
          >
            Raw JSON
          </button>
        </div>

        <span className="font-mono text-[11px] text-ink/70 font-bold uppercase">
          ID: {credentialId}
        </span>
      </div>

      {/* Code Viewer */}
      {activeTab === "signature" && (
        <CodeBlock code={signatureJson} language="json" maxHeight="200px" title="Ed25519 Signature" />
      )}
      {activeTab === "hash" && (
        <CodeBlock code={hashJson} language="json" maxHeight="200px" title="JCS Canonical Hash" />
      )}
      {activeTab === "json" && (
        <CodeBlock code={fullJson} language="json" maxHeight="200px" title="Verifiable Credential (W3C)" />
      )}

      {/* Offline CLI verification callout */}
      <div className="p-3 border-2 border-ink bg-hazard text-ink flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-brutal-sm">
        <div>
          <span className="font-mono text-[10px] font-black uppercase block">
            OFFLINE AUDIT CLI (ZERO TRUST)
          </span>
          <code className="font-mono text-xs font-black text-ink select-all">
            {cliCommand}
          </code>
        </div>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(cliCommand);
            showToast("CLI COMMAND COPIED", "success");
          }}
          className="px-2.5 py-1 bg-ink text-paper font-mono text-[11px] font-bold border border-ink hover:bg-white hover:text-ink transition-colors cursor-pointer shrink-0"
        >
          COPY COMMAND
        </button>
      </div>
    </div>
  );
};

export default VerificationDetailsViewer;
