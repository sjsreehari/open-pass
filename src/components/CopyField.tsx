"use client";

import { useState } from "react";
import { useT } from "@/components/Words";

export function CopyField({ value, label, tall }: { value: string; label?: string; /** show a whole file without scrolling down */ tall?: boolean }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-stretch overflow-hidden rounded-xl bg-card ring-1 ring-edge">
      <code className={`min-w-0 flex-1 ${tall ? "" : "max-h-48"} overflow-auto px-3 py-2.5 font-mono text-[12px] leading-relaxed whitespace-pre text-ink`}>
        {value}
      </code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
        className="shrink-0 border-l border-edge px-4 text-sm font-semibold text-accent transition hover:bg-paper-2"
        aria-live="polite"
      >
        {copied ? t("Copied") : label ?? t("Copy")}
      </button>
    </div>
  );
}
