"use client";

import React, { useState } from "react";
import { Settings, Save, Check } from "lucide-react";

interface RepoOptInFormProps {
  repoFullName: string;
  repoId?: string;
  initialSettings?: Record<string, unknown>;
  isActive: boolean;
}

export const RepoOptInForm: React.FC<RepoOptInFormProps> = ({
  repoFullName,
  repoId,
  initialSettings,
  isActive: initialActive,
}) => {
  const [active, setActive] = useState(initialActive);
  const [minPRs, setMinPRs] = useState<number>(Number(initialSettings?.minPRs ?? 1));
  const [allowDocsPRs, setAllowDocsPRs] = useState<boolean>(
    Boolean(initialSettings?.allowDocsPRs ?? true)
  );
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    try {
      await fetch(`/api/v1/repos/${encodeURIComponent(repoFullName)}/opt-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isActive: active,
          settings: { minPRs, allowDocsPRs },
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 space-y-6">
      <h2 className="text-base font-bold text-white flex items-center gap-2">
        <Settings className="w-4 h-4 text-cyan-400" />
        Repository Badge Policy
      </h2>

      <div className="space-y-4">
        {/* Toggle opt-in */}
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="w-4 h-4 rounded text-cyan-500 bg-slate-900 border-slate-700"
          />
          <div>
            <div className="text-sm font-semibold text-white">Enable Hallmark Badges</div>
            <div className="text-xs text-slate-400">
              Allow contributors to automatically claim verifiable badges for their merged pull requests.
            </div>
          </div>
        </label>

        {/* Custom Min PRs */}
        <div className="space-y-1 pt-2">
          <label className="text-xs font-mono text-slate-400 uppercase">
            Minimum Merged PRs for Bronze Tier
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={minPRs}
            onChange={(e) => setMinPRs(Number(e.target.value))}
            className="w-32 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white font-mono"
          />
        </div>

        {/* Allow docs PRs */}
        <label className="flex items-center gap-3 cursor-pointer pt-2">
          <input
            type="checkbox"
            checked={allowDocsPRs}
            onChange={(e) => setAllowDocsPRs(e.target.checked)}
            className="w-4 h-4 rounded text-cyan-500 bg-slate-900 border-slate-700"
          />
          <div>
            <div className="text-sm font-semibold text-white">Count Documentation PRs</div>
            <div className="text-xs text-slate-400">
              Reward contributors who submit markdown, documentation, or typo fixes.
            </div>
          </div>
        </label>
      </div>

      <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-outfit transition-all shadow-md shadow-cyan-500/20"
        >
          {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
          <span>{saved ? "Settings Saved" : "Save Changes"}</span>
        </button>

        {saved && (
          <span className="text-xs font-mono text-emerald-400">
            ✓ Updated successfully
          </span>
        )}
      </div>
    </form>
  );
};
