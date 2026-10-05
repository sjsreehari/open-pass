"use client";

import React, { useState } from "react";
import { Search, ShieldCheck, ExternalLink, ArrowRight, Loader2 } from "lucide-react";
import { Emblem } from "@/components/badges/Emblem";
import Link from "next/link";

interface DemoBadge {
  id: string;
  level: "bronze" | "silver" | "gold" | "platinum";
  type: "contributor" | "maintainer" | "repo" | "event";
  repo: string;
  criteria: string;
}

export const LiveDemoWidget: React.FC = () => {
  const [username, setUsername] = useState("octocat");
  const [loading, setLoading] = useState(false);
  const [badges, setBadges] = useState<DemoBadge[]>([
    {
      id: "demo-gold-pr",
      level: "gold",
      type: "contributor",
      repo: "facebook/react",
      criteria: "Merged 18 PRs and submitted 6 reviews",
    },
    {
      id: "demo-plat-cont",
      level: "platinum",
      type: "contributor",
      repo: "vercel/next.js",
      criteria: "34 merged PRs across 8 months",
    },
    {
      id: "demo-silver-rev",
      level: "silver",
      type: "maintainer",
      repo: "tailwindlabs/tailwindcss",
      criteria: "Active triage and CODEOWNERS review tenure",
    },
  ]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/v1/users/${encodeURIComponent(username.trim())}/credentials`);
      if (res.ok) {
        const data = await res.json() as Array<{
          id: string;
          level: "bronze" | "silver" | "gold" | "platinum";
          badgeType: "contributor" | "maintainer" | "repo" | "event";
          repo?: { fullName: string };
          criteriaKey: string;
        }>;
        if (data.length > 0) {
          setBadges(
            data.map((d) => ({
              id: d.id,
              level: d.level,
              type: d.badgeType,
              repo: d.repo?.fullName ?? "Open Source",
              criteria: d.criteriaKey.replace(/_/g, " "),
            }))
          );
        }
      }
    } catch {
      // Fallback stays in place
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto glass-panel rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl shadow-cyan-950/40">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
            Interactive Live Demo
          </span>
          <h3 className="text-xl font-bold font-outfit text-white">
            Inspect Verified Badges By GitHub Username
          </h3>
        </div>

        <form onSubmit={handleLookup} className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-sm">
              @
            </span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="github-username"
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-colors flex items-center gap-1.5"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Lookup</span>
          </button>
        </form>
      </div>

      {/* Badges Carousel / Grid Preview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        {badges.map((b) => (
          <div
            key={b.id}
            className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 hover:border-cyan-500/30 transition-all flex flex-col justify-between space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <Emblem level={b.level} type={b.type} size={42} />
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                {b.level}
              </span>
            </div>

            <div>
              <div className="text-xs font-mono font-bold text-white truncate">
                {b.repo}
              </div>
              <div className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                {b.criteria}
              </div>
            </div>

            <Link
              href={`/v/${b.id}`}
              className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center justify-between pt-2 border-t border-slate-800/80 group-hover:underline"
            >
              <span>Verify Signature</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};
