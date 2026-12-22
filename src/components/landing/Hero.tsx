"use client";
/* eslint-disable @next/next/no-img-element -- an animated render, already sized */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useState, useTransition } from "react";
import { Holder } from "@/components/Cover";
import { LiveCount } from "@/components/LiveCount";
import { Photo } from "@/components/Photo";
import { LOGIN_RE } from "@/lib/config";
import { clothKey, CLOTHS, coverStyle } from "@/lib/cover";
import { cleanLogin } from "@/lib/lookup";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import spec from "@/lib/photo-hero.json";

const picture = (key: string) => `/art/hero-${key}.webp`;

/** The passport opens and closes by itself. Type a username and it becomes theirs. */
export function Hero() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const login = cleanLogin(value);
  const name = useDeferredValue(LOGIN_RE.test(login) ? login : "");
  // the colour changes once the typing pauses and the new picture has arrived
  const first = clothKey(CLOTHS[1].cloth);
  const [colour, setColour] = useState(first);
  useEffect(() => {
    const next = name ? clothKey(coverStyle(name).cloth) : first;
    const img = new Image();
    const t = setTimeout(() => {
      img.onload = () => setColour(next);
      img.src = picture(next);
    }, 350);
    return () => {
      clearTimeout(t);
      img.onload = null;
    };
  }, [name, first]);

  // the photo is there first; the film of the same passport opening takes over once it has loaded
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const img = new Image();
    img.onload = () => setMoving(true);
    img.src = "/art/motion-hero.webp";
    return () => {
      img.onload = null;
    };
  }, []);

  return (
    <section className="hero">
      <div className="hero-photo" aria-hidden>
        <Photo src={picture(colour)} spec={spec} size={[1400, 1322]} eager>
          {name && <Holder name={name} id="hero-foil" />}
        </Photo>
        {moving && !name && colour === first && <img src="/art/motion-hero.webp" alt="" width={900} height={1000} className="hero-moving" />}
      </div>
      <div className="hero-words">
        <LiveCount className="mb-6" />
        <h1>Your open source passport</h1>
        <p className="hero-lead">Every pull request someone else&apos;s project merged is a stamp in it. Type your GitHub username and it&apos;s ready.</p>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!LOGIN_RE.test(login)) return setError("Enter a GitHub username, like torvalds.");
            setError("");
            start(() => router.push(`/@${login}`));
          }}
        >
          <label htmlFor="hero-login" className="sr-only">Your GitHub username</label>
          <div className="field is-light">
            <span aria-hidden>@</span>
            <input
              id="hero-login"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError("");
              }}
              placeholder="username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={!!error}
              aria-describedby="hero-error"
            />
            <button className="btn" disabled={pending}>{pending ? "Opening…" : "Open passport"}</button>
          </div>
          <p id="hero-error" role="alert" className="mt-2 min-h-6 text-[15px] text-[#b42318]">{error}</p>
        </form>
        <p className="hero-links">
          <Link href="/@demo" className="link">See a sample</Link>
          <Link href="/travel-back" className="link">{`Travel Back ${TRAVEL_YEAR}`}</Link>
        </p>
      </div>
    </section>
  );
}
