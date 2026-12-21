"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Booklet, type PlacedStamp } from "@/components/passport/Booklet";
import { LOGIN_RE } from "@/lib/config";
import { mrzLines, passportNumber } from "@/lib/mrz";

export type HeroStamp = PlacedStamp;

function parseLogin(v: string) {
  return v.trim().replace(/^https?:\/\//, "").replace(/^(www\.)?github\.com\//i, "").replace(/^@/, "").split(/[/?#\s]/)[0];
}

/** The hero: an open passport whose data page fills in as you type. */
export function HeroPassport({ stamps }: { stamps: HeroStamp[] }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const login = parseLogin(value);
  const valid = LOGIN_RE.test(login);

  // Load the GitHub photo once typing pauses
  useEffect(() => {
    if (!valid) {
      setAvatar(null);
      return;
    }
    const id = setTimeout(() => setAvatar(`https://github.com/${login}.png?size=240`), 450);
    return () => clearTimeout(id);
  }, [login, valid]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) {
      setError("Enter a GitHub username, like torvalds.");
      return;
    }
    setError(null);
    start(() => router.push(`/@${login}`));
  }

  const shown = valid ? login : "";
  const [l1, l2] = mrzLines({ login: shown || "", name: null, merges: 0, stamps: 0, since: null });

  return (
    <div className="grid items-center gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="relative z-10">
        <h1 className="rise text-[clamp(2.6rem,5.6vw,4.7rem)] leading-[0.94] font-extrabold tracking-[-0.04em] text-cover [font-variation-settings:'wdth'_82,'opsz'_96]">
          Get your passport stamped for every project that merged your code.
        </h1>
        <p className="rise mt-6 max-w-[33rem] text-[1.125rem] leading-relaxed text-ink-soft" style={{ "--d": ".08s" } as React.CSSProperties}>
          Type your GitHub username. Every open source project you&apos;ve shipped to becomes a signed stamp you can put in
          your README, on LinkedIn and in your story.
        </p>

        <form onSubmit={submit} noValidate className="rise mt-8 max-w-xl" style={{ "--d": ".16s" } as React.CSSProperties}>
          <label htmlFor="login" className="mb-2 block text-sm font-semibold text-ink">
            Your GitHub username
          </label>
          <div className="flex items-center rounded-2xl bg-white p-1.5 shadow-[0_1px_0_rgba(255,255,255,.9)_inset,0_14px_34px_-20px_rgba(20,32,74,.7)] ring-1 ring-[#cfd2c4] transition focus-within:ring-2 focus-within:ring-cover">
            <span className="pl-4 text-lg text-ink-soft/70 select-none">github.com/</span>
            <input
              id="login"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="username"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={!!error}
              aria-describedby="login-help"
              className="min-w-0 flex-1 bg-transparent py-3 text-lg font-semibold text-ink outline-none focus-visible:outline-none placeholder:font-normal placeholder:text-ink-soft/35"
            />
            <button
              type="submit"
              disabled={pending}
              className="shrink-0 rounded-xl bg-cover px-5 py-3 font-semibold text-white transition hover:bg-[#1d2c63] active:scale-[.98] disabled:opacity-70"
            >
              {pending ? "Opening…" : "Open passport"}
            </button>
          </div>
          <p id="login-help" role={error ? "alert" : undefined} className={`mt-2.5 pl-1 text-sm ${error ? "text-[#b42318]" : "text-ink-soft"}`}>
            {error ?? (
              <>
                Free, no sign-up. Only public data. Or{" "}
                <a href="/@demo" className="font-semibold text-cover underline decoration-lilac decoration-2 underline-offset-4 hover:decoration-cover">
                  open a sample passport
                </a>
                .
              </>
            )}
          </p>
        </form>
      </div>

      <Booklet
        stamps={stamps.map((st) => ({ ...st }))}
        data={{
          avatar,
          onAvatarError: () => setAvatar(null),
          fields: [
            { label: "Holder", value: shown ? `@${shown}` : "" },
            { label: "Passport no.", value: shown ? passportNumber(shown) : "", mono: true },
            { label: "Nationality", value: "Open Source" },
          ],
          footFields: [
            { label: "Date of issue", value: shown ? today() : "" },
            { label: "Authority", value: shown ? "GitHub, public record" : "" },
          ],
          signed: !!shown,
          mrz: [l1, l2],
        }}
      />
    </div>
  );
}

function today() {
  return new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

