"use client";

import { useState } from "react";

type Props = { url: string; text: string; className?: string };

const btn =
  "inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-semibold text-ink ring-1 ring-[#cfd2c4] transition hover:ring-cover active:scale-[.98]";

export function ShareBar({ url, text, className = "" }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <a className={btn} target="_blank" rel="noopener noreferrer" href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`}>
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.5z" />
        </svg>
        Post on X
      </a>
      <a className={btn} target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>
        <svg viewBox="0 0 24 24" className="size-4 text-[#0a66c2]" aria-hidden>
          <path fill="currentColor" d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.7-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5zM5.3 7.4a2.1 2.1 0 110-4.2 2.1 2.1 0 010 4.2zM7.1 20.5H3.5V9h3.6zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z" />
        </svg>
        Share on LinkedIn
      </a>
      <button type="button" onClick={copy} className={btn} aria-live="polite">
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d={copied ? "M5 12.5l4.5 4.5L19 7.5" : "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"} />
        </svg>
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}
