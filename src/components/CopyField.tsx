"use client";

import { useState } from "react";

export function CopyField({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-stretch overflow-hidden rounded-xl bg-white ring-1 ring-[#cfd2c4]">
      <code className="min-w-0 flex-1 overflow-x-auto px-3 py-2.5 font-mono text-[12px] leading-relaxed whitespace-nowrap text-ink">
        {value}
      </code>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
        className="shrink-0 border-l border-[#cfd2c4] px-4 text-sm font-semibold text-cover transition hover:bg-[#f3f3ec]"
        aria-live="polite"
      >
        {copied ? "Copied" : label}
      </button>
    </div>
  );
}
