"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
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
  const [isOpen, setIsOpen] = useState(false);
  const [typedConfirm, setTypedConfirm] = useState("");
  const [reasonInput, setReasonInput] = useState(
    revokedReason || "Evidence pull request deleted or found fraudulent"
  );
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();

  const handleExecute = async () => {
    if (!isRevoked && typedConfirm.trim().toUpperCase() !== "REVOKE") {
      showToast("TYPE 'REVOKE' TO CONFIRM", "hazard");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          credentialId,
          revoke: !isRevoked,
          reason: isRevoked ? null : reasonInput,
        }),
      });

      if (res.ok) {
        showToast(
          isRevoked ? "CREDENTIAL REACTIVATED" : "CREDENTIAL REVOKED IN CRL",
          "success"
        );
        setIsOpen(false);
        router.refresh();
      } else {
        showToast("ADMIN ACTION FAILED", "danger");
      }
    } catch {
      showToast("NETWORK ERROR DURING REVOCATION", "danger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant={isRevoked ? "secondary" : "danger"}
        size="sm"
        onClick={() => {
          setTypedConfirm("");
          setIsOpen(true);
        }}
        className="text-[10px] px-2 py-0.5"
      >
        {isRevoked ? "REACTIVATE" : "REVOKE"}
      </Button>

      <Dialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={isRevoked ? "CONFIRM REACTIVATION" : "CONFIRM CRYPTOGRAPHIC REVOCATION"}
        maxWidth="max-w-md"
        footer={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setIsOpen(false)}>
              CANCEL
            </Button>
            <Button
              variant={isRevoked ? "hazard" : "danger"}
              size="sm"
              disabled={loading || (!isRevoked && typedConfirm.trim().toUpperCase() !== "REVOKE")}
              onClick={handleExecute}
            >
              {loading ? "PROCESSING..." : isRevoked ? "REACTIVATE" : "CONFIRM REVOKE"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4 font-mono text-xs text-ink">
          <div className="p-2 border-2 border-ink bg-hazard font-bold">
            ⚠ TARGET CREDENTIAL: {credentialId}
          </div>

          {!isRevoked ? (
            <>
              <div className="space-y-1">
                <label className="font-bold uppercase text-[11px] block">
                  Revocation Reason (Published to CRL):
                </label>
                <input
                  type="text"
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  className="w-full px-2 py-1.5 border-2 border-ink bg-white font-mono text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold uppercase text-[11px] text-status-revoked block">
                  Type &quot;REVOKE&quot; to confirm:
                </label>
                <input
                  type="text"
                  value={typedConfirm}
                  onChange={(e) => setTypedConfirm(e.target.value)}
                  placeholder="REVOKE"
                  className="w-full px-2 py-1.5 border-2 border-ink bg-white font-mono text-xs font-bold uppercase tracking-wider"
                  autoFocus
                />
              </div>
            </>
          ) : (
            <p>
              Reactivating this credential will restore its status in the signed revocation list.
            </p>
          )}
        </div>
      </Dialog>
    </>
  );
};

export default RevokeButton;
