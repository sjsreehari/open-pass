"use client";

/* eslint-disable @next/next/no-img-element -- these are the exact images GitHub will load */
import Link from "next/link";
import { useState } from "react";
import { CopyField } from "@/components/CopyField";
import { ART, LOGIN_RE } from "@/lib/config";
import { assistantPrompt, badgeCode, BADGE_GUIDE, bannerCode, rowCode } from "@/lib/guide";
import { cleanLogin } from "@/lib/lookup";

type Pick = "banner" | "row" | "one";
const PICKS: [Pick, string][] = [["one", "One badge"], ["row", "Project badges"], ["banner", "Banner"]];
const seg = (on: boolean) => `cursor-pointer rounded-lg px-4 py-2 text-[15px] font-semibold transition ${on ? "bg-cover text-white" : "text-ink hover:bg-paper"}`;

/** Type a username, see the badge as GitHub will show it, copy the code. */
export function BadgeMaker({ base }: { base: string }) {
  const [value, setValue] = useState("");
  const [login, setLogin] = useState("");
  const [error, setError] = useState("");
  const [pick, setPick] = useState<Pick>("one");
  const [kind, setKind] = useState("merged");
  const [broken, setBroken] = useState("");
  const [ready, setReady] = useState("");

  const shown = login || "demo", written = login || "YOUR_USERNAME";
  const badge = BADGE_GUIDE.find((b) => b.kind === kind)!;
  const src = pick === "banner" ? `/passport/${shown}.svg` : pick === "row" ? `/badge/${shown}.svg` : `/badge/${shown}/${kind}.svg`;
  const code = pick === "banner" ? bannerCode(base, written) : pick === "row" ? rowCode(base, written) : badgeCode(base, written, kind, badge.shows);

  return (
    <div className="maker">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const next = cleanLogin(value);
          if (!LOGIN_RE.test(next)) return setError("Enter a GitHub username, like torvalds.");
          setError("");
          setBroken("");
          setLogin(next);
        }}
      >
        <label htmlFor="maker-login" className="mb-2 block font-semibold">Your GitHub username</label>
        <div className="field is-light">
          <span aria-hidden>@</span>
          <input id="maker-login" value={value} placeholder="username" autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={!!error} aria-describedby={error ? "maker-error" : undefined} onChange={(e) => { setValue(e.target.value); setError(""); }} />
          <button type="submit" className="btn">Show my badges</button>
        </div>
        <p id="maker-error" role="alert" className="mt-1 min-h-6 text-sm text-[#b42318]">{error}</p>
      </form>

      <div role="group" aria-label="What to add" className="flex flex-wrap gap-1">
        {PICKS.map(([p, name]) => <button key={p} type="button" aria-pressed={pick === p} className={seg(pick === p)} onClick={() => { setPick(p); setBroken(""); }}>{name}</button>)}
      </div>
      {pick === "one" && (
        <div role="group" aria-label="Which badge" className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {BADGE_GUIDE.map((b) => (
            <button key={b.kind} type="button" aria-pressed={kind === b.kind} onClick={() => { setKind(b.kind); setBroken(""); }} className={`cursor-pointer py-1.5 text-[15px] font-semibold ${kind === b.kind ? "text-ink underline decoration-cover decoration-2 underline-offset-4" : "text-ink-soft hover:text-ink"}`}>{b.name}</button>
          ))}
        </div>
      )}

      <div className="maker-readme">
        <p className="font-mono text-[13px] text-ink-soft">{`${login || "you"} / README.md`}</p>
        <div className="grid min-h-[190px] place-items-center py-4">
          {broken === src
            ? <p className="max-w-sm text-center text-ink-soft">{`Nothing to show for @${shown} yet. Check the spelling, or come back after a project merges your work.`}</p>
            : <img key={src} src={`${src}?${ART}`} alt={pick === "one" ? `${badge.name} badge for @${shown}` : pick === "row" ? `Project badges for @${shown}` : `Passport banner for @${shown}`} ref={(el) => { if (el?.complete && el.naturalWidth) setReady(src); }} onLoad={() => setReady(src)} onError={() => setBroken(src)} className={`[grid-area:1/1] ${pick === "one" ? "w-40" : "max-h-44 w-full object-contain"}`} />}
          {login && broken !== src && ready !== src && <p role="status" className="text-center text-ink-soft [grid-area:1/1]">Reading GitHub. Big records take a little longer.</p>}
        </div>
      </div>
      <CopyField value={code} label="Copy code" />
      <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
        {login
          ? <>These are yours. <Link href={`/@${login}/embed`} className="link font-semibold text-ink">Pick single projects and stamps</Link></>
          : "This is the sample person. Type your username to see your own."}
      </p>
    </div>
  );
}

/** The words to hand to an AI assistant, with the reader's own name in them. */
export function PromptField({ base }: { base: string }) {
  return <CopyField value={assistantPrompt(base)} label="Copy prompt" />;
}
