"use client";

import React, { useState } from "react";
import { RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export const ScanButton: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  const handleScan = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/v1/scan", { method: "POST" });
      const data = await res.json() as { message?: string; scannedCount?: number; error?: string };

      if (!res.ok) {
        setMessage(data.error ?? "Rate limited or scan error. Try again shortly.");
      } else {
        setMessage(data.message ?? `Scan complete! Checked contributions.`);
        router.refresh();
      }
    } catch {
      setMessage("Network error while scanning GitHub.");
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 5000);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
      {message && (
        <span className="text-xs font-mono text-cyan-300 bg-cyan-950/40 border border-cyan-800/50 px-3 py-1.5 rounded-lg">
          {message}
        </span>
      )}
      <button
        onClick={handleScan}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs font-outfit shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        <span>{loading ? "Scanning GitHub..." : "Scan Eligible Badges"}</span>
      </button>
    </div>
  );
};
