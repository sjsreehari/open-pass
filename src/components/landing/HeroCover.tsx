"use client";

/* eslint-disable @next/next/no-img-element -- generated SVG */
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useState, useTransition } from "react";
import { LiveCount } from "@/components/LiveCount";
import { Lean } from "@/components/motion";
import { LOGIN_RE } from "@/lib/config";
import { coverArt, coverStyle } from "@/lib/cover";

const clean = (v: string) => v.trim().replace(/^https?:\/\//, "").replace(/^(www\.)?github\.com\//i, "").replace(/^@/, "").split(/[/?#]/)[0];

/** Type a username and the book on the right is bound for that person. */
export function HeroCover() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const login = clean(value);
  const shown = useDeferredValue(LOGIN_RE.test(login) ? login : "");
  const art = useMemo(() => coverArt(shown || "ada", "hc"), [shown]);
  const { cloth } = coverStyle(shown || "ada");
  // the foil catches the light again once the typing pauses, not on every key
  const [bound, setBound] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setBound(shown), 500);
    return () => clearTimeout(t);
  }, [shown]);

  return (
    <Lean className="mx-auto grid max-w-6xl items-center gap-x-12 gap-y-12 px-4 pt-6 pb-20 sm:px-8 lg:min-h-[calc(100dvh-90px)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:pt-0 lg:pb-24">
      <div>
        <LiveCount className="mb-5" />
        <h1 className="text-[clamp(2.7rem,6.2vw,5.1rem)] leading-[0.98] font-extrabold tracking-[-0.025em] text-balance">
          The passport for code other people merged
        </h1>
        <p className="mt-6 max-w-[33rem] text-[19px] leading-relaxed text-ink-soft">
          Every pull request merged into someone else&apos;s project becomes a stamp. Flip through your passport, share your badges, and anyone can check they&apos;re real.
        </p>
        <form
          noValidate
          className="mt-8 max-w-xl"
          onSubmit={(e) => {
            e.preventDefault();
            if (!LOGIN_RE.test(login)) return setError("Enter a GitHub username, like torvalds.");
            setError("");
            start(() => router.push(`/@${login}`));
          }}
        >
          <label htmlFor="hero-login" className="mb-2 block font-semibold">Your GitHub username</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="hero-login"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="torvalds"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={!!error}
              aria-describedby="hero-error"
              className="min-w-0 flex-1 rounded-xl bg-white px-4 py-3.5 text-lg font-semibold ring-1 ring-[#ccd0e0] outline-none placeholder:font-normal placeholder:text-[#70758f] focus:ring-2 focus:ring-cover"
            />
            <button disabled={pending} className="cursor-pointer rounded-xl px-6 py-3.5 text-lg font-semibold text-white transition-[background-color,filter] duration-500 hover:brightness-125 disabled:opacity-70" style={{ background: cloth }}>
              {pending ? "Opening…" : "Open my passport"}
            </button>
          </div>
          <p id="hero-error" role="alert" className="mt-2 min-h-6 text-sm text-[#b42318]">{error}</p>
        </form>
      </div>

      <div className="relative mx-auto w-full max-w-[470px] lg:max-w-none" aria-hidden>
        <img src="/visa/demo/tidewater/tide.svg" alt="" className="hero-visa absolute top-[7%] right-0 w-[58%] rounded-xl shadow-[0_30px_50px_-20px_rgba(14,16,48,.55)]" />
        <div className="hero-cover relative w-[66%]">
          <svg viewBox="0 0 710 1000" className="w-full rounded-[3.6%] shadow-[0_44px_60px_-26px_rgba(14,16,48,.75)]">
            <g dangerouslySetInnerHTML={{ __html: art }} />
            <g fill="url(#hcf)" textAnchor="middle" className="font-print">
              <text x="365" y="152" fontSize="46" fontWeight="700" letterSpacing="13">OPEN SOURCE</text>
              <text x="365" y="252" fontSize="106" fontWeight="800" letterSpacing="15">PASSPORT</text>
              <text x="365" y="800" fontSize={Math.min(50, 900 / Math.max(8, (shown || "your-name").length))} fontWeight="700" letterSpacing="1">
                {`@${shown || "your-name"}`}
              </text>
            </g>
          </svg>
          <span key={bound} className="sheen is-live absolute inset-0 rounded-[3.6%] [--d:.8s]" />
        </div>
      </div>
    </Lean>
  );
}
