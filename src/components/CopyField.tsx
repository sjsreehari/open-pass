"use client";

import { useState } from "react";
import { useT } from "@/components/Words";

export function CopyField({ value, label }: { value: string; label?: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-stretch overflow-hidden rounded-xl bg-white ring-1 ring-[#ccd0e0]">
      <code className="min-w-0 flex-1 max-h-48 overflow-auto px-3 py-2.5 font-mono text-[12px] leading-relaxed whitespace-pre text-ink">
        {value}
      </code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
        className="shrink-0 border-l border-[#ccd0e0] px-4 text-sm font-semibold text-cover transition hover:bg-[#eef0f8]"
        aria-live="polite"
      >
        {copied ? t("Copied") : label ?? t("Copy")}
      </button>
    </div>
  );
}
