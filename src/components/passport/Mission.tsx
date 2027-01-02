import type { ReactNode } from "react";
import type { T } from "@/lib/lang";
import { UPKEEP, upkeepNext, upkeepStep, type Maintained } from "@/lib/maintainer";
import { compact } from "@/lib/passport";
import { maintainerStyle } from "@/lib/visa/maintainer-style";

/** Projects there is room for on the page. */
const SHOWN = 6;
const search = "is:pr is:merged sort:created-desc";

/** Across from the maintainer visa: the holder's own projects, styled to match the left page's palette and tier upgrades. */
export function Mission({ t, login, work, sample }: { t: T; login: string; work: Maintained; sample: boolean }) {
  const up = upkeepNext(work), more = work.complete ? "" : "+", rest = work.projects.length - SHOWN;
  const s = maintainerStyle(login, work);
  // the sample's projects aren't on GitHub
  const link = (href: string, className: string, text: ReactNode) => (sample ? <span className={className}>{text}</span> : <a href={href} target="_blank" rel="noopener noreferrer" className={`${className} hover:underline`}>{text}</a>);
  const bg = `linear-gradient(150deg, ${s.bg.join(", ")})`;
  const frame = s.foil ? "2.5px solid #c29735" : s.two ? `1.5px solid ${s.inks[1]}80` : undefined;
  return (
    <div className="pg flex flex-col" style={{ background: bg, color: s.text }}>
      {s.aurora && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(140deg, rgba(255,143,208,.09), rgba(143,227,255,.09), rgba(186,255,160,.09), rgba(255,224,138,.09), rgba(183,155,255,.09))" }}
          aria-hidden
        />
      )}
      {frame && <div className="pointer-events-none absolute inset-[2.2cqw] rounded-[2cqw]" style={{ border: frame, opacity: s.foil ? 0.85 : 0.45 }} aria-hidden />}
      <div className="relative pg-title" style={{ color: s.accent }}>{t("Own projects")}</div>
      <p className="relative mt-[2cqw] text-[3.4cqw] leading-[1.35]" style={{ color: s.soft }}>{t("Other people's work, reviewed and merged in projects that belong to the holder.")}</p>
      <div className="relative mt-[4.5cqw] grid grid-cols-3 gap-[3cqw] border-y py-[3.6cqw]" style={{ borderColor: s.rule }}>
        {([[`${compact(work.people)}${more}`, t.n(work.people, "contributor", "contributors")], [compact(work.merges), t.n(work.merges, "merge", "merges")], [`${compact(work.stars)}${more}`, t.n(work.stars, "star", "stars")]]).map(([n, label]) => (
          <div key={label}>
            <div className="font-print text-[10cqw] leading-[0.9] font-extrabold" style={{ color: s.accent }}>{n}</div>
            <div className="pg-label mt-[0.8cqw]" style={{ color: s.soft }}>{label}</div>
          </div>
        ))}
      </div>
      <ul className="relative flex-1">
        {work.projects.slice(0, SHOWN).map((p) => (
          <li key={p.repo} className="border-b py-[2.1cqw]" style={{ borderColor: s.rule }}>
            {link(`https://github.com/${p.repo}/pulls?q=${encodeURIComponent(search)}`, "pg-value block truncate", p.repo.split("/")[1])}
            <span className="block truncate text-[2.9cqw]" style={{ color: s.soft }}>
              {[t.n(p.people, "{n} contributor", "{n} contributors"), t.n(p.merges, "{n} merge", "{n} merges"), p.stars ? t("{n} stars", { n: compact(p.stars) }) : ""].filter(Boolean).join(", ")}
            </span>
          </li>
        ))}
        {rest > 0 && <li className="py-[2.1cqw] text-[3.1cqw] font-semibold" style={{ color: s.soft }}>{t.n(rest, "And {n} more project", "And {n} more projects")}</li>}
      </ul>
      {up && (
        <div className="relative">
          <div className="h-[1.6cqw] overflow-hidden rounded-full" style={{ background: s.track }}><div className="h-full rounded-full" style={{ width: `${Math.max(3, up.progress * 100)}%`, background: s.accent }} /></div>
          <p className="mt-[1.6cqw] text-[2.9cqw] leading-[1.35]" style={{ color: s.soft }}>{t("{name} at {people} contributors, {merges} merged PRs or {stars} stars", { name: t(up.name), people: up.people, merges: compact(up.merges ?? 0), stars: compact(up.stars ?? 0) })}</p>
        </div>
      )}
      <div className="relative mt-[2.4cqw] text-[2.9cqw] font-semibold" style={{ color: sample ? s.soft : s.accent }}>
        {link(`https://github.com/search?type=pullrequests&q=${encodeURIComponent(`is:pr is:merged is:public user:${login} -author:${login}`)}`, sample ? "" : "underline underline-offset-4", sample ? t("Sample, made-up projects") : t("Check it on GitHub"))}
      </div>
    </div>
  );
}

export const missionName = (work: Maintained) => UPKEEP[Math.max(0, upkeepStep(work))].name;
