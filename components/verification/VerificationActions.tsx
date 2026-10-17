"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface VerificationActionsProps {
  credentialId: string;
  holder: string;
  badgeName: string;
  verifyUrl: string;
  rawJsonUrl: string;
}

export const VerificationActions: React.FC<VerificationActionsProps> = ({
  credentialId,
  holder,
  badgeName,
  verifyUrl,
  rawJsonUrl,
}) => {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      showToast("VERIFICATION LINK COPIED", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("FAILED TO COPY LINK", "danger");
    }
  };

  const handleShareTwitter = () => {
    const text = encodeURIComponent(
      `I just verified my ${badgeName} badge on @hallmark_dev! Cryptographically proven with Ed25519.`
    );
    window.open(
      `https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(verifyUrl)}`,
      "_blank"
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={rawJsonUrl} download={`${credentialId}.json`}>
        <Button variant="secondary" size="sm">
          ⤓ DOWNLOAD JSON
        </Button>
      </a>

      <Button variant="hazard" size="sm" onClick={handleCopyLink}>
        {copied ? "✓ LINK COPIED" : "➦ SHARE / COPY"}
      </Button>

      <Button variant="ghost" size="sm" onClick={handleShareTwitter}>
        POST TO X ↗
      </Button>
    </div>
  );
};

export default VerificationActions;
