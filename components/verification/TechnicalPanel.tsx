"use client";

import React, { useState } from "react";
import { Terminal, Copy, Check, Code, Shield, Download } from "lucide-react";

interface TechnicalPanelProps {
  credentialId: string;
  contentHash: string;
  keyId: string;
  publicKey: string;
  rawJsonUrl: string;
  verifyUrl: string;
}

export const TechnicalPanel: React.FC<TechnicalPanelProps> = ({
  credentialId,
  contentHash,
  keyId,
  publicKey,
  rawJsonUrl,
  verifyUrl,
}) => {
  const [copiedType, setCopiedType] = useState<string | null>(null);

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const cliCommand = `npx hallmark-verify ${verifyUrl}`;
  const curlCommand = `curl -s ${rawJsonUrl} | jq .`;

  return (
    <div className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold font-outfit text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-cyan-400" />
            Independent Technical Verification
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            You don&apos;t have to trust our web UI. Verify the Ed25519 signature offline using only standard cryptographic tools.
          </p>
        </div>
        <a
          href={rawJsonUrl}
          target="_blank"
          rel="noopener noreferrer"
          download={`${credentialId}.json`}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-cyan-400 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Raw JSON</span>
        </a>
      </div>

      {/* Metadata Badges / Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-1">
          <div className="text-[11px] font-mono text-slate-400 uppercase">SHA-256 Content Hash (JCS Canonical)</div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-cyan-300 truncate">{contentHash}</span>
            <button
              onClick={() => copyToClipboard(contentHash, "hash")}
              className="p-1 text-slate-400 hover:text-white"
              title="Copy hash"
            >
              {copiedType === "hash" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-1">
          <div className="text-[11px] font-mono text-slate-400 uppercase">Public Key ID &amp; Value</div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-slate-300 truncate">
              {keyId} ({publicKey ? publicKey.slice(0, 16) + "…" : "served via keys.json"})
            </span>
            <button
              onClick={() => copyToClipboard(publicKey, "pubkey")}
              className="p-1 text-slate-400 hover:text-white"
              title="Copy public key"
            >
              {copiedType === "pubkey" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* CLI & Curl Commands */}
      <div className="space-y-4 pt-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>1. Verify with standalone CLI (zero network except public key)</span>
            <button
              onClick={() => copyToClipboard(cliCommand, "cli")}
              className="flex items-center gap-1 text-cyan-400 hover:underline"
            >
              {copiedType === "cli" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>Copy</span>
            </button>
          </div>
          <div className="p-3 rounded-xl bg-black/60 border border-slate-800 font-mono text-xs text-emerald-400 flex items-center justify-between overflow-x-auto">
            <code>{cliCommand}</code>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>2. Inspect raw Open Badges 3.0 / W3C JSON via cURL</span>
            <button
              onClick={() => copyToClipboard(curlCommand, "curl")}
              className="flex items-center gap-1 text-cyan-400 hover:underline"
            >
              {copiedType === "curl" ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>Copy</span>
            </button>
          </div>
          <div className="p-3 rounded-xl bg-black/60 border border-slate-800 font-mono text-xs text-slate-300 flex items-center justify-between overflow-x-auto">
            <code>{curlCommand}</code>
          </div>
        </div>
      </div>
    </div>
  );
};
