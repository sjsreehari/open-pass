"use client";

import React, { useState } from "react";
import { Share2, Download, Copy, Check, Linkedin, Twitter } from "lucide-react";
import { APP_CONFIG } from "@/config/app";

interface VerificationActionsProps {
  credentialId: string;
  holder: string;
  badgeName: string;
  verifyUrl: string;
}

export const VerificationActions: React.FC<VerificationActionsProps> = ({
  credentialId,
  holder,
  badgeName,
  verifyUrl,
}) => {
  const [copied, setCopied] = useState(false);

  const cardImageUrl = `/card/${credentialId}.png`;

  // LinkedIn Certification URL per prompt specification:
  // https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=<badge name>&organizationName=Hallmark&issueYear=&issueMonth=&certUrl=<verify url>&certId=<id>
  const now = new Date();
  const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    badgeName
  )}&organizationName=${encodeURIComponent(
    APP_CONFIG.ISSUER_NAME
  )}&issueYear=${now.getFullYear()}&issueMonth=${now.getMonth() + 1}&certUrl=${encodeURIComponent(
    verifyUrl
  )}&certId=${encodeURIComponent(credentialId)}`;

  // X / Twitter share URL
  const tweetText = `I just earned the verified ${badgeName} badge on @${APP_CONFIG.APP_NAME} for open source contributions! View cryptographic proof:`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    tweetText
  )}&url=${encodeURIComponent(verifyUrl)}`;

  const copyVerifyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={copyVerifyLink}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm"
        title="Copy verification URL"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{copied ? "Copied Link" : "Copy Link"}</span>
      </button>

      <a
        href={cardImageUrl}
        download={`hallmark-${credentialId}.png`}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm"
        title="Download 1200x630 share card PNG"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Download PNG</span>
      </a>

      <a
        href={linkedInUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0077b5]/20 hover:bg-[#0077b5]/30 border border-[#0077b5]/50 text-xs font-medium text-cyan-300 hover:text-white transition-all shadow-sm"
        title="Add Certification to LinkedIn Profile"
      >
        <Linkedin className="w-3.5 h-3.5" />
        <span>Add to LinkedIn</span>
      </a>

      <a
        href={xShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm"
        title="Share on X (Twitter)"
      >
        <Twitter className="w-3.5 h-3.5" />
        <span>Share</span>
      </a>
    </div>
  );
};
