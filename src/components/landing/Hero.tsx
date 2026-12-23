"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useRef, useState, useTransition } from "react";
import { Holder } from "@/components/Cover";
import { LiveCount } from "@/components/LiveCount";
import { Photo } from "@/components/Photo";
import { openIntro } from "@/components/Intro";
import { REPO_URL } from "@/lib/seo";
import { remember } from "@/components/mine";
import { play } from "@/components/sound";
import { LOGIN_RE } from "@/lib/config";
import { clothKey, CLOTHS, coverStyle } from "@/lib/cover";
import { cleanLogin } from "@/lib/lookup";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import spec from "@/lib/photo-hero.json";

/** When the hand stamp touches the page in hero.mp4, in seconds. */
const HITS = [2.44, 2.9];

const picture = (key: string) => `/art/hero-${key}.webp`;

/** The passport opens and a hand stamp fills its page. Type a username and it becomes theirs. */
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

  // the photo is there first; the film of the same passport takes over once it plays.
  // Where it can't (less motion asked for, battery saver), the photo simply stays.
  const [film, setFilm] = useState("");
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setFilm(matchMedia("(max-width: 767px)").matches ? "/art/hero-s.mp4" : "/art/hero.mp4"), 0);
    return () => clearTimeout(t);
  }, []);
  const show = !name && colour === first;
  const clip = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!playing || !show) return;
    let frame = 0, was = 0;
    const tick = () => {
      const v = clip.current;
      if (v) {
        const now = v.currentTime, r = v.getBoundingClientRect();
        if (now > was && now - was < 0.5 && r.bottom > 80 && HITS.some((h) => was < h && now >= h)) play("stamp");
        was = now;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, show]);

  return (
    <section className="hero">
      <div className={`hero-photo ${show && playing ? "is-moving" : ""}`} aria-hidden>
        <Photo src={picture(colour)} spec={spec} size={[1400, 1322]} eager>
          {name && <Holder name={name} id="hero-foil" />}
        </Photo>
        {show && film && <video ref={clip} src={film} width={820} height={912} className="hero-moving" autoPlay muted loop playsInline disablePictureInPicture onPlaying={() => setPlaying(true)} />}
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
            remember(login);
            openIntro(login, "passport");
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
          <a href={REPO_URL} className="link">GitHub</a>
        </p>
      </div>
    </section>
  );
}
