"use client";

import React, { useState } from "react";
import { Emblem } from "@/components/badges/Emblem";
import { BadgeLevel, BadgeType, APP_CONFIG } from "@/config/app";
import {
  Copy,
  Check,
  Download,
  Share2,
  ExternalLink,
  Code,
  Eye,
  EyeOff,
  Linkedin,
  Twitter,
} from "lucide-react";

interface BadgeCardProps {
  id: string;
  badgeType: BadgeType;
  level: BadgeLevel;
  repoFullName: string | null;
  criteriaText: string;
  issuedAt: string;
  isPublic: boolean;
  contentHash: string;
  appUrl: string;
}

export const BadgeCard: React.FC<BadgeCardProps> = ({
  id,
  badgeType,
  level,
  repoFullName,
  criteriaText,
  issuedAt,
  isPublic: initialIsPublic,
  contentHash,
  appUrl,
}) => {
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [showEmbedModal, setShowEmbedModal] = useState(false);

  const verifyUrl = `${appUrl}/v/${id}`;
  const badgeSvgUrl = `${appUrl}/badge/${id}.svg`;
  const cardPngUrl = `${appUrl}/card/${id}.png`;

  // Embed snippets per requirements
  const markdownSnippet = `[![${APP_CONFIG.APP_NAME}](${badgeSvgUrl})](${verifyUrl})`;
  const htmlSnippet = `<a href="${verifyUrl}"><img src="${badgeSvgUrl}" alt="${level} ${badgeType} badge" /></a>`;

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const toggleVisibility = async () => {
    const nextVal = !isPublic;
    setIsPublic(nextVal);
    try {
      await fetch(`/api/v1/credentials/${id}/visibility`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: nextVal }),
      });
    } catch {
      // Revert if error
      setIsPublic(!nextVal);
    }
  };

  // LinkedIn Certification URL
  const badgeName = `${level.toUpperCase()} ${badgeType} badge`;
  const now = new Date(issuedAt);
  const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    badgeName
  )}&organizationName=${encodeURIComponent(
    APP_CONFIG.ISSUER_NAME
  )}&issueYear=${now.getFullYear()}&issueMonth=${now.getMonth() + 1}&certUrl=${encodeURIComponent(
    verifyUrl
  )}&certId=${encodeURIComponent(id)}`;

  return (
    <div className="glass-panel rounded-2xl p-6 relative flex flex-col justify-between hover:border-slate-700 transition-all group">
      <div>
        {/* Top Badging row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
              <Emblem level={level} type={badgeType} size={48} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-cyan-400">
                  {level} {badgeType}
                </span>
                {!isPublic && (
                  <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                    Hidden
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-white truncate max-w-[200px]">
                {repoFullName ?? "General Contribution"}
              </h3>
            </div>
          </div>

          <button
            onClick={toggleVisibility}
            className="text-slate-400 hover:text-white p-1 rounded"
            title={isPublic ? "Visible on public profile (click to hide)" : "Hidden (click to show)"}
          >
            {isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-slate-500" />}
          </button>
        </div>

        {/* Criteria & Description */}
        <p className="text-xs text-slate-300 mt-4 line-clamp-2 leading-relaxed">
          {criteriaText}
        </p>

        {/* Live SVG Badge Preview */}
        <div className="mt-4 p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 font-mono">README Badge:</div>
          <img src={badgeSvgUrl} alt={`${level} badge`} className="h-5" />
        </div>
      </div>

      {/* Action Button Strip */}
      <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <a
            href={verifyUrl}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            Verify <ExternalLink className="w-3 h-3" />
          </a>
          <span className="text-slate-700">•</span>
          <button
            onClick={() => setShowEmbedModal(!showEmbedModal)}
            className="text-xs text-slate-300 hover:text-white flex items-center gap-1"
          >
            <Code className="w-3 h-3" /> Embed
          </button>
        </div>

        <div className="flex items-center gap-1">
          <a
            href={linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border border-slate-800"
            title="Add Certification to LinkedIn"
          >
            <Linkedin className="w-3.5 h-3.5" />
          </a>
          <a
            href={cardPngUrl}
            download={`hallmark-${id}.png`}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border border-slate-800"
            title="Download PNG Card"
          >
            <Download className="w-3.5 h-3.5" />
          </a>
          <button
            onClick={() => copyToClipboard(verifyUrl, "link")}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border border-slate-800"
            title="Copy verification link"
          >
            {copiedType === "link" ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Embed Code Modal / Popout */}
      {showEmbedModal && (
        <div className="absolute inset-0 rounded-2xl bg-slate-950/95 border border-cyan-500/40 p-5 flex flex-col justify-between z-10 backdrop-blur-md">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-cyan-400 uppercase">
                GitHub README Snippet
              </span>
              <button
                onClick={() => setShowEmbedModal(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Markdown</span>
                <button
                  onClick={() => copyToClipboard(markdownSnippet, "md")}
                  className="text-cyan-400 hover:underline flex items-center gap-1"
                >
                  {copiedType === "md" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy</span>
                </button>
              </div>
              <div className="p-2 rounded bg-black/80 font-mono text-[11px] text-slate-300 overflow-x-auto">
                <code>{markdownSnippet}</code>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>HTML</span>
                <button
                  onClick={() => copyToClipboard(htmlSnippet, "html")}
                  className="text-cyan-400 hover:underline flex items-center gap-1"
                >
                  {copiedType === "html" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>Copy</span>
                </button>
              </div>
              <div className="p-2 rounded bg-black/80 font-mono text-[11px] text-slate-300 overflow-x-auto">
                <code>{htmlSnippet}</code>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 font-mono">
            Automatically stays synchronized with your verified status.
          </div>
        </div>
      )}
    </div>
  );
};
