"use client";

/* eslint-disable @next/next/no-img-element -- these are the exact images GitHub will load */
import { useState } from "react";
import { CopyField } from "./CopyField";
import { useT } from "@/components/Words";
import { msg } from "@/lib/lang";
import { LEVELS } from "@/lib/work";

export type EmbedStamp = { repo: string; kind: string; name: string; level: string; count: number; line: string };
type Format = "badge" | "svg" | "gif" | "banner";

const FORMATS: [Format, string][] = [["badge", msg("Badge")], ["svg", msg("Stamp")], ["gif", msg("Moving stamp")], ["banner", msg("Banner")]];
const key = (s: EmbedStamp) => `${s.repo}/${s.kind}`;

export function EmbedStudio({ login, base, stamps }: { login: string; base: string; stamps: EmbedStamp[] }) {
  const t = useT();
  const [picked, setPicked] = useState<string[]>(() => {
    const seen = new Set<string>();
    return stamps.filter((s) => !seen.has(s.repo) && seen.add(s.repo)).slice(0, 4).map(key);
  });
  const [format, setFormat] = useState<Format>("badge");
  const [dark, setDark] = useState(true);
  const chosen = picked.map((k) => stamps.find((s) => key(s) === k)!);

  const src = (s: EmbedStamp) => (format === "badge" ? `/badge/${login}/${key(s)}.svg` : `/stamp/${login}/${key(s)}.${format}`);
  const alt = (s: EmbedStamp) => (format === "badge" ? t("{line} in {repo}", { line: s.line, repo: s.repo }) : t("{name} stamp from {repo}, {count} merged", { name: s.name, repo: s.repo, count: s.count }));
  const size = format === "badge" ? 170 : 140;

  const code =
    format === "banner"
      ? `[![@${login}'s open source passport](${base}/passport/${login}.svg)](${base}/@${login})`
      : chosen.map((s) => `<a href="${base}/@${login}/${key(s)}"><img src="${base}${src(s)}" alt="${alt(s)}" width="${size}"></a>`).join("\n");

  const seg = (on: boolean) => `rounded-lg px-4 py-2 text-sm font-semibold transition ${on ? "bg-cover text-white" : "text-ink hover:bg-card"}`;

  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <fieldset disabled={format === "banner"} className="disabled:opacity-45">
        <legend className="mb-3 font-semibold">{format === "banner" ? t("The banner picks your best stamps") : t(format === "badge" ? "Badges, {n} picked" : "Stamps, {n} picked", { n: picked.length })}</legend>
        <div className="grid max-h-[560px] grid-cols-3 gap-2 overflow-y-auto p-1 sm:grid-cols-4 lg:grid-cols-3">
          {stamps.map((s) => {
            const on = picked.includes(key(s));
            return (
              <label key={key(s)} className={`relative cursor-pointer rounded-xl p-2 text-center transition has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus ${on ? "bg-card ring-2 ring-cover" : "ring-1 ring-line hover:bg-card/70"}`}>
                <input type="checkbox" className="sr-only" checked={on} onChange={() => setPicked((p) => (on ? p.filter((k) => k !== key(s)) : [...p, key(s)]))} />
                <img src={format === "badge" ? `/badge/${login}/${key(s)}.svg?still=1` : `/stamp/${login}/${key(s)}.svg?bare=1&n=${s.count}`} alt="" loading="lazy" className={`w-full ${format === "badge" || s.count >= LEVELS[4].min ? "" : "loose-ink"}`} />
                <span className="mt-1 block truncate text-[13px] font-semibold">{s.name}</span>
                <span className="block truncate text-xs text-ink-soft">{s.repo.split("/")[1]}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={t("Format")} className="flex gap-1 rounded-xl bg-card/60 p-1 ring-1 ring-line">
            {FORMATS.map(([f, l]) => (
              <button key={f} type="button" aria-pressed={format === f} onClick={() => setFormat(f)} className={seg(format === f)}>{t(l)}</button>
            ))}
          </div>
          <button type="button" onClick={() => setDark(!dark)} className="text-sm font-semibold underline underline-offset-4">
            {dark ? t("Preview on light GitHub") : t("Preview on dark GitHub")}
          </button>
        </div>
        <div className={`rounded-xl border p-5 sm:p-7 ${dark ? "border-[#30363d] bg-[#0d1117] text-[#e6edf3]" : "border-[#d0d7de] bg-white text-[#1f2328]"}`}>
          <p className={`mb-4 font-mono text-[13px] ${dark ? "text-[#8b949e]" : "text-[#59636e]"}`}>{login} / README.md</p>
          <p className={`mb-5 border-b pb-2 text-2xl font-semibold ${dark ? "border-[#30363d]" : "border-[#d0d7de]"}`}>{t("Hi, I'm {login}", { login })}</p>
          {format === "banner" ? (
            <img src={`/passport/${login}.svg`} alt={t("@{login}'s passport banner", { login })} className="w-full" />
          ) : chosen.length ? (
            <div className="flex flex-wrap gap-1.5">
              {chosen.map((s) => <img key={key(s) + format} src={`${src(s)}?n=${s.count}`} alt={alt(s)} width={size} height={format === "badge" ? 175 : 160} />)}
            </div>
          ) : (
            <p className="py-12 text-center opacity-70">{t("Pick at least one to see it here.")}</p>
          )}
        </div>
        <div className="mt-4">{(format === "banner" || chosen.length > 0) && <CopyField value={code} label={t("Copy code")} />}</div>
      </div>
    </div>
  );
}
