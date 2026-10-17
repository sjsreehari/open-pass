"use client";

import React, { useState } from "react";
import { BadgeImage } from "@/components/badges/BadgeImage";
import { BadgeLevel, BadgeType, APP_CONFIG } from "@/config/app";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import Link from "next/link";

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
  const { showToast } = useToast();
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [showEmbedModal, setShowEmbedModal] = useState(false);
  const [activeEmbedTab, setActiveEmbedTab] = useState<"markdown" | "html" | "linkedin">("markdown");

  const verifyUrl = `${appUrl}/v/${id}`;
  const badgeSvgUrl = `${appUrl}/badge/${id}.svg`;
  const cardPngUrl = `${appUrl}/card/${id}.png`;

  const markdownSnippet = `[![${APP_CONFIG.APP_NAME}](${badgeSvgUrl})](${verifyUrl})`;
  const htmlSnippet = `<a href="${verifyUrl}"><img src="${badgeSvgUrl}" alt="${level} ${badgeType} badge" /></a>`;
  const linkedInSnippet = `Credential URL: ${verifyUrl}\nIssuing Organization: Hallmark\nCredential ID: ${id}`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showToast(`COPIED: ${label}`, "success");
  };

  const toggleVisibility = async () => {
    try {
      const res = await fetch(`/api/v1/credentials/${id}/visibility`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !isPublic }),
      });
      if (res.ok) {
        setIsPublic(!isPublic);
        showToast(
          !isPublic ? "BADGE NOW PUBLIC ON PROFILE" : "BADGE HIDDEN FROM PROFILE",
          "success"
        );
      }
    } catch {
      showToast("FAILED TO UPDATE VISIBILITY", "danger");
    }
  };

  const tierColors: Record<BadgeLevel, string> = {
    bronze: "bg-[#cd7f32] text-ink",
    silver: "bg-[#c0c0c0] text-ink",
    gold: "bg-[#FFD600] text-ink",
    platinum: "bg-[#06b6d4] text-ink",
  };

  return (
    <div className="border-3 border-ink bg-paper text-ink shadow-brutal-lg flex flex-col justify-between overflow-hidden">
      {/* Card Header Strip */}
      <div className="px-3 py-2 bg-paper border-b-3 border-ink flex items-center justify-between font-mono text-xs select-none">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 border-2 border-ink font-black uppercase text-[10px] ${tierColors[level]}`}>
            {level}
          </span>
          <span className="font-bold text-ink uppercase truncate max-w-[140px]">
            {repoFullName || badgeType}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleVisibility}
          className="text-[10px] font-bold uppercase underline hover:text-primary cursor-pointer"
        >
          {isPublic ? "PUBLIC" : "PRIVATE"}
        </button>
      </div>

      {/* Card Body */}
      <div className="p-4 space-y-4 flex flex-col items-center text-center">
        <div className="py-2">
          <BadgeImage id={id} tier={level} size={110} />
        </div>

        <div className="space-y-1 font-mono">
          <h4 className="text-sm font-black uppercase text-ink">
            {level} {badgeType}
          </h4>
          <p className="text-[11px] text-ink/75 leading-tight line-clamp-2">
            {criteriaText}
          </p>
        </div>

        {/* Hash & Date Strip */}
        <div className="w-full p-2 border border-ink bg-white font-mono text-[10px] text-left space-y-0.5">
          <div className="flex justify-between">
            <span className="text-ink/60 uppercase font-bold">ISSUED:</span>
            <span className="text-ink font-bold">
              {new Date(issuedAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink/60 uppercase font-bold">HASH:</span>
            <span className="text-ink font-mono truncate max-w-[120px]">
              {contentHash.slice(0, 16)}…
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="p-3 border-t-3 border-ink bg-paper grid grid-cols-2 gap-2">
        <Link href={`/v/${id}`} className="w-full">
          <Button variant="hazard" size="sm" className="w-full text-[11px]">
            VERIFY →
          </Button>
        </Link>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowEmbedModal(true)}
          className="w-full text-[11px]"
        >
          &lt;/&gt; EMBED
        </Button>
      </div>

      {/* Embed Modal Dialog */}
      <Dialog
        isOpen={showEmbedModal}
        onClose={() => setShowEmbedModal(false)}
        title={`EMBED: ${level.toUpperCase()} BADGE`}
        maxWidth="max-w-lg"
        footer={
          <Button variant="secondary" size="sm" onClick={() => setShowEmbedModal(false)}>
            DONE (ESC)
          </Button>
        }
      >
        <div className="space-y-4 font-mono text-xs">
          {/* Format Tabs */}
          <div className="flex gap-1.5 border-b-2 border-ink pb-2">
            <button
              type="button"
              onClick={() => setActiveEmbedTab("markdown")}
              className={`px-3 py-1 font-mono text-xs font-black uppercase border-2 border-ink cursor-pointer ${
                activeEmbedTab === "markdown" ? "bg-ink text-paper" : "bg-paper text-ink"
              }`}
            >
              Markdown
            </button>
            <button
              type="button"
              onClick={() => setActiveEmbedTab("html")}
              className={`px-3 py-1 font-mono text-xs font-black uppercase border-2 border-ink cursor-pointer ${
                activeEmbedTab === "html" ? "bg-ink text-paper" : "bg-paper text-ink"
              }`}
            >
              HTML
            </button>
            <button
              type="button"
              onClick={() => setActiveEmbedTab("linkedin")}
              className={`px-3 py-1 font-mono text-xs font-black uppercase border-2 border-ink cursor-pointer ${
                activeEmbedTab === "linkedin" ? "bg-ink text-paper" : "bg-paper text-ink"
              }`}
            >
              LinkedIn
            </button>
          </div>

          {/* Snippet box */}
          <div className="p-3 border-2 border-ink bg-[#0C0C10] text-[#00E58F] font-mono text-[11px] leading-relaxed break-all select-all">
            {activeEmbedTab === "markdown" && markdownSnippet}
            {activeEmbedTab === "html" && htmlSnippet}
            {activeEmbedTab === "linkedin" && linkedInSnippet}
          </div>

          <div className="flex justify-between items-center pt-1">
            <span className="text-[11px] text-ink/75">
              Paste in GitHub README, portfolio or resume
            </span>
            <Button
              variant="hazard"
              size="sm"
              onClick={() => {
                const text =
                  activeEmbedTab === "markdown"
                    ? markdownSnippet
                    : activeEmbedTab === "html"
                    ? htmlSnippet
                    : linkedInSnippet;
                copyToClipboard(text, activeEmbedTab.toUpperCase());
              }}
            >
              COPY CODE
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default BadgeCard;
