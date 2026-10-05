"use client";

import React, { useState } from "react";
import { ShieldAlert, RotateCcw, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface RevokeButtonProps {
  credentialId: string;
  isRevoked: boolean;
  revokedReason?: string | null;
}

export const RevokeButton: React.FC<RevokeButtonProps> = ({
  credentialId,
  isRevoked,
  revokedReason,
}) => {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRevoke = async () => {
    const reason = prompt(
      isRevoked ? "Un-revoke this credential? Enter 'confirm':" : "Enter revocation reason (e.g. 'Trivial commit farming detected'):",
      isRevoked ? "confirm" : "Suspected gaming or invalid PR evidence"
    );

    if (!reason) return;

    setLoading(true);
    try {
      await fetch("/api/v1/admin/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialId,
          revoke: !isRevoked,
          reason: isRevoked ? null : reason,
        }),
      });
      router.refresh();
    } catch {
      alert("Failed to update credential status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleRevoke}
      disabled={loading}
      className={`px-3 py-1 rounded-lg text-[11px] font-mono transition-colors ${
        isRevoked
          ? "bg-slate-800 hover:bg-slate-700 text-slate-300"
          : "bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800 text-rose-300"
      }`}
    >
      {loading ? (
        <Loader2 className="w-3 h-3 animate-spin inline" />
      ) : isRevoked ? (
        "Reactivate"
      ) : (
        "Revoke"
      )}
    </button>
  );
};
