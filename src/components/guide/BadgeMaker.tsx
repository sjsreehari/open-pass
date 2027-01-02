"use client";

/* eslint-disable @next/next/no-img-element -- these are the exact images GitHub will load */
import Link from "@/components/Link";
import { useRef, useState } from "react";
import { CopyField } from "@/components/CopyField";
import { FirstBadges } from "@/components/FirstBadges";
import { ART, LOGIN_RE, ROW_MAX } from "@/lib/config";
import { assistantPrompt, badgeCode, BADGE_GUIDE, bannerCode, CREW_GUIDE, FIRST_ISSUES, rowCode, rowSrc } from "@/lib/guide";
import { cleanLogin } from "@/lib/lookup";
import { useT } from "@/components/Words";
import { msg } from "@/lib/lang";

type Pick = "banner" | "row" | "one";
/** What someone has earned. "unknown" when GitHub won't say: then every badge is offered. */
type Found = { stamps: number; earned: string[]; /** not in an answer the browser kept from before */ projects?: string[] } | "missing" | "unknown";
const PICKS: [Pick, string][] = [["one", msg("One badge")], ["row", msg("Project badges")], ["banner", msg("Banner")]];
const ALL = [...BADGE_GUIDE, CREW_GUIDE];
const seg = (on: boolean) => `cursor-pointer rounded-lg px-4 py-2 text-[15px] font-semibold transition ${on ? "bg-cover text-white" : "text-ink hover:bg-paper"}`;

/** Type a username, see the badge as GitHub will show it, copy the code. */
export function BadgeMaker({ base }: { base: string }) {
  const t = useT();
  const [value, setValue] = useState("");
  const [login, setLogin] = useState("");
  const [error, setError] = useState("");
  const [pick, setPick] = useState<Pick>("one");
  const [kind, setKind] = useState("merged");
  const [show, setShow] = useState<string[]>([]);
  const [broken, setBroken] = useState("");
  const [ready, setReady] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const asked = useRef("");

  async function look(next: string) {
    asked.current = next;
    setError("");
    setBroken("");
    setFound(null);
    setShow([]);
    setLogin(next);
    let f: Found = "unknown";
    try {
      const res = await fetch(`/api/badges/${next}`);
      if (res.ok) f = await res.json();
      else if (res.status === 404) f = "missing";
    } catch { /* offline, or the answer was cut off */ }
    // another name may have been typed while this one was being read
    if (asked.current !== next) return;
    setFound(f);
    if (typeof f === "string") return;
    const { stamps, earned } = f;
    if (!stamps) setPick("one");
    if (earned.length) setKind((k) => (earned.includes(k) ? k : ALL.find((b) => earned.includes(b.kind))!.kind));
  }

  const has = found && typeof found === "object" ? found : null;
  const projects = has?.projects ?? [];
  const reading = !!login && !found;
  const nothing = found === "missing" || (!!has && !has.stamps && !has.earned.length);
  // nobody wants a badge that says 0, so only the earned ones are offered
  const kinds = has ? ALL.filter((b) => has.earned.includes(b.kind)) : BADGE_GUIDE;
  const picks = has && !has.stamps ? PICKS.filter(([p]) => p === "one") : PICKS;

  const shown = login || "demo", written = login || "YOUR_USERNAME";
  const badge = ALL.find((b) => b.kind === kind)!;
  const src = pick === "banner" ? `/passport/${shown}.svg` : pick === "row" ? rowSrc(shown, show) : `/badge/${shown}/${kind}.svg`;
  const code = pick === "banner" ? bannerCode(base, written) : pick === "row" ? rowCode(base, written, show) : badgeCode(base, written, kind, badge.shows);

  return (
    <div className="maker">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const next = cleanLogin(value);
          if (!LOGIN_RE.test(next)) return setError(t("Enter a GitHub username, like torvalds."));
          void look(next);
        }}
      >
        <label htmlFor="maker-login" className="mb-2 block font-semibold">{t("Your GitHub username")}</label>
        <div className="field is-light">
          <span aria-hidden>@</span>
          <input id="maker-login" value={value} placeholder="username" autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={!!error} aria-describedby={error ? "maker-error" : undefined} onChange={(e) => { setValue(e.target.value); setError(""); }} />
          <button type="submit" className="btn">{t("Show my badges")}</button>
        </div>
        <p id="maker-error" role="alert" className="mt-1 min-h-6 text-sm text-[#b42318]">{error}</p>
      </form>

      {nothing ? <NoBadges login={login} missing={found === "missing"} /> : <>
      <div role="group" aria-label={t("What to add")} className="flex flex-wrap gap-1">
        {picks.map(([p, name]) => <button key={p} type="button" aria-pressed={pick === p} className={seg(pick === p)} onClick={() => { setPick(p); setBroken(""); }}>{t(name)}</button>)}
      </div>
      {pick === "one" && (
        <div role="group" aria-label={t("Which badge")} className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {kinds.map((b) => (
            <button key={b.kind} type="button" aria-pressed={kind === b.kind} onClick={() => { setKind(b.kind); setBroken(""); }} className={`cursor-pointer py-1.5 text-[15px] font-semibold ${kind === b.kind ? "text-ink underline decoration-cover decoration-2 underline-offset-4" : "text-ink-soft hover:text-ink"}`}>{t(b.name)}</button>
          ))}
        </div>
      )}
      {pick === "row" && projects.length > 1 && (
        <>
          <p id="maker-projects" className="mt-3 text-[15px] text-ink-soft">{t("Pick up to {n} projects, in the order you want. Without a pick, you get your best ones.", { n: ROW_MAX })}</p>
          <div role="group" aria-labelledby="maker-projects" className="mt-1 flex max-h-40 flex-wrap gap-x-4 gap-y-1 overflow-y-auto">
            {projects.map((repo) => {
              const on = show.includes(repo);
              return <button key={repo} type="button" aria-pressed={on} disabled={!on && show.length >= ROW_MAX} onClick={() => { setShow(on ? show.filter((r) => r !== repo) : [...show, repo]); setBroken(""); }} className={`cursor-pointer py-1.5 text-left text-[15px] font-semibold [overflow-wrap:anywhere] disabled:cursor-default disabled:opacity-50 ${on ? "text-ink underline decoration-cover decoration-2 underline-offset-4" : "text-ink-soft enabled:hover:text-ink"}`}>{repo}</button>;
            })}
          </div>
        </>
      )}

      <div className="maker-readme">
        <p className="font-mono text-[13px] text-ink-soft">{`${login || "you"} / README.md`}</p>
        <div className="grid min-h-[190px] place-items-center py-4">
          {reading ? null : broken === src
            ? <p className="max-w-sm text-center text-ink-soft">{t("Nothing to show for @{login} yet. Check the spelling, or come back after a project merges your work.", { login: shown })}</p>
            : <img key={src} src={`${src}${src.includes("?") ? "&" : "?"}${ART}`} alt={pick === "one" ? t("{name} badge for @{login}", { name: t(badge.name), login: shown }) : pick === "row" ? t("Project badges for @{login}", { login: shown }) : t("Passport banner for @{login}", { login: shown })} ref={(el) => { if (el?.complete && el.naturalWidth) setReady(src); }} onLoad={() => setReady(src)} onError={() => setBroken(src)} className={`[grid-area:1/1] ${pick === "one" ? "w-40" : "max-h-44 w-full object-contain"}`} />}
          {login && (reading || (broken !== src && ready !== src)) && <p role="status" className="text-center text-ink-soft [grid-area:1/1]">{t("Reading GitHub. Big records take a little longer.")}</p>}
        </div>
      </div>
      <CopyField value={code} label={t("Copy code")} />
      <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
        {login
          ? <>{t("These are yours.")} {has && !has.stamps ? <Link href={`/@${login}/badges`} className="link font-semibold text-ink">{t("Open the badge wall")}</Link> : <Link href={`/@${login}/embed`} className="link font-semibold text-ink">{t("Pick single projects and stamps")}</Link>}</>
          : t("This is the sample person. Type your username to see your own.")}
      </p>
      </>}
    </div>
  );
}

/** Instead of a badge that says 0: the first ones to go for, or a word about the spelling. */
function NoBadges({ login, missing }: { login: string; missing: boolean }) {
  const t = useT();
  return (
    <div role="status" className="maker-readme !mb-0 grid justify-items-center !py-9 text-center">
      {missing && (
        <svg viewBox="0 0 120 120" className="mb-5 w-28 -rotate-6 text-ink-soft" fill="none" stroke="currentColor" aria-hidden>
          <circle cx="60" cy="60" r="54" strokeWidth="2.5" strokeDasharray="7 7" opacity=".55" />
          <path d="M50 48a10.500 10.500 0 1116 9c-4 2.600-6 4.500-6 9M60 76v.5" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )}
      <p className="display text-2xl leading-tight">{missing ? t("There's no @{login} on GitHub", { login }) : t("No badges to show yet")}</p>
      <p className="mt-2 max-w-sm leading-relaxed text-ink-soft text-balance">
        {missing ? t("Check the spelling and try again.") : t("Any one of these gets you the first. It shows up here by itself.")}
      </p>
      {!missing && <div className="mt-6"><FirstBadges /></div>}
      {!missing && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          <a href={FIRST_ISSUES} target="_blank" rel="noopener noreferrer" className="btn">{t("Find a first issue")}</a>
          <Link href={`/@${login}`} className="link font-semibold text-ink">{t("Open the passport")}</Link>
        </div>
      )}
    </div>
  );
}

/** The words to hand to an AI assistant, with the reader's own name in them. */
export function PromptField({ base }: { base: string }) {
  const t = useT();
  return <CopyField value={assistantPrompt(base)} label={t("Copy prompt")} />;
}
