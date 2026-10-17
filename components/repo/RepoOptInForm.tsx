"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface RepoOptInFormProps {
  repoFullName: string;
  repoId?: string;
  initialSettings?: Record<string, unknown>;
  isActive: boolean;
}

export const RepoOptInForm: React.FC<RepoOptInFormProps> = ({
  repoFullName,
  initialSettings,
  isActive: initialActive,
}) => {
  const { showToast } = useToast();
  const [active, setActive] = useState(initialActive);
  const [minPRs, setMinPRs] = useState<number>(Number(initialSettings?.minPRs ?? 1));
  const [allowDocsPRs, setAllowDocsPRs] = useState<boolean>(
    Boolean(initialSettings?.allowDocsPRs ?? true)
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/v1/repos/${encodeURIComponent(repoFullName)}/opt-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isActive: active,
          settings: { minPRs, allowDocsPRs },
        }),
      });
      if (res.ok) {
        showToast("REPOSITORY POLICY SAVED", "success");
      } else {
        showToast("FAILED TO SAVE REPOSITORY POLICY", "danger");
      }
    } catch {
      showToast("NETWORK ERROR SAVING POLICY", "danger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-3 border-ink bg-paper p-6 space-y-6 shadow-brutal-lg font-mono">
      <div className="flex items-center justify-between border-b-2 border-ink pb-3">
        <h3 className="text-sm font-black uppercase text-ink">
          REPOSITORY BADGE POLICY
        </h3>
        <span className="text-[10px] uppercase font-bold px-2 py-0.5 border border-ink bg-hazard text-ink">
          POLICY CONFIG
        </span>
      </div>

      <div className="space-y-4 text-xs">
        {/* Toggle opt-in */}
        <label className="flex items-start gap-3 cursor-pointer p-3 border-2 border-ink bg-white">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="w-5 h-5 border-2 border-ink text-ink accent-hazard mt-0.5 cursor-pointer"
          />
          <div>
            <div className="font-black text-ink uppercase">Enable Hallmark Badges</div>
            <div className="text-[11px] text-ink/75 leading-tight mt-0.5">
              Allow contributors to automatically claim verifiable badges for their merged pull requests.
            </div>
          </div>
        </label>

        {/* Custom Min PRs */}
        <div className="space-y-1 p-3 border-2 border-ink bg-white">
          <label className="text-[11px] font-bold text-ink uppercase block">
            Minimum Merged PRs for Bronze Tier
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={minPRs}
            onChange={(e) => setMinPRs(Number(e.target.value))}
            className="w-24 px-3 py-1.5 border-2 border-ink bg-paper text-ink font-mono font-bold text-sm"
          />
        </div>

        {/* Allow docs PRs */}
        <label className="flex items-start gap-3 cursor-pointer p-3 border-2 border-ink bg-white">
          <input
            type="checkbox"
            checked={allowDocsPRs}
            onChange={(e) => setAllowDocsPRs(e.target.checked)}
            className="w-5 h-5 border-2 border-ink text-ink accent-hazard mt-0.5 cursor-pointer"
          />
          <div>
            <div className="font-black text-ink uppercase">Count Documentation PRs</div>
            <div className="text-[11px] text-ink/75 leading-tight mt-0.5">
              Reward contributors who submit markdown, documentation, or typo fixes.
            </div>
          </div>
        </label>
      </div>

      <div className="pt-2">
        <Button variant="hazard" size="md" type="submit" disabled={loading}>
          {loading ? "SAVING..." : "SAVE POLICY CHANGES"}
        </Button>
      </div>
    </form>
  );
};

export default RepoOptInForm;
