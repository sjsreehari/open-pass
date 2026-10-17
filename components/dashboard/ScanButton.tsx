"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useRouter } from "next/navigation";

export const ScanButton: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();

  const handleScan = async () => {
    setLoading(true);
    showToast("INITIALIZING GITHUB SCAN ENGINE...", "hazard");

    try {
      const res = await fetch("/api/v1/scan", { method: "POST" });
      const data = (await res.json()) as { message?: string; scannedCount?: number; error?: string };

      if (!res.ok) {
        showToast(data.error ?? "RATE LIMITED OR SCAN ERROR", "danger");
      } else {
        showToast(data.message ?? "SCAN COMPLETE: ELIGIBILITY CHECKED", "success");
        router.refresh();
      }
    } catch {
      showToast("NETWORK ERROR SCANNING GITHUB", "danger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="hazard"
      size="md"
      onClick={handleScan}
      disabled={loading}
      className="shrink-0"
    >
      <span>{loading ? "SCANNING GITHUB..." : "⚡ SCAN ELIGIBLE BADGES"}</span>
    </Button>
  );
};

export default ScanButton;
