"use client";

import React, { useState } from "react";
import { useToast } from "./Toast";

export interface CodeBlockProps {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  maxHeight?: string;
  title?: string;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = "json",
  showLineNumbers = true,
  maxHeight = "360px",
  title,
  className = "",
}) => {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const lines = code.trim().split("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      showToast("COPIED TO CLIPBOARD", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("FAILED TO COPY", "danger");
    }
  };

  return (
    <div
      className={`border-3 border-ink dark:border-paper bg-[#0C0C10] text-[#00E58F] font-mono text-xs overflow-hidden shadow-brutal-sm ${className}`}
    >
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b-2 border-ink dark:border-paper bg-[#16161E] text-paper">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-hazard inline-block border border-ink" />
          <span className="font-bold uppercase tracking-wider text-[11px] text-paper">
            {title || language}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 border border-paper hover:bg-hazard hover:text-ink text-paper text-[10px] font-bold tracking-wider uppercase transition-colors cursor-pointer"
          title="Copy code to clipboard"
          aria-label="Copy code to clipboard"
        >
          <span>{copied ? "✓" : "⎘"}</span>
          <span>{copied ? "COPIED" : "COPY"}</span>
        </button>
      </div>

      {/* Code Lines Container */}
      <div
        className="p-3 overflow-x-auto overflow-y-auto leading-relaxed select-text"
        style={{ maxHeight }}
      >
        <pre className="m-0 font-mono text-xs">
          {lines.map((line, idx) => (
            <div key={idx} className="flex">
              {showLineNumbers && (
                <span
                  className="w-8 shrink-0 text-slate-500 text-right pr-3 select-none text-[11px]"
                  aria-hidden="true"
                >
                  {idx + 1}
                </span>
              )}
              <code className="text-paper whitespace-pre">{line}</code>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
