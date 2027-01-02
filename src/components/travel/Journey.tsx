"use client";

import Link from "@/components/Link";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ART } from "@/lib/config";
import { yearPart, type Trip } from "@/lib/travel/trip";
import { PLANE } from "@/lib/travel/world";
import { SUN } from "@/lib/travel/looks";
import { PICK, SCENES, TripShare } from "./scenes";
import { sunVars, useSun } from "./YearSun";
import { useFestive } from "@/components/season";
import { SoundButton } from "@/components/SoundButton";
import { play, setMusic } from "@/components/sound";
import "./travel.css";

const WIPE = 950;

export function Journey({ trip, years }: { trip: Trip; years: number[] }) {
  const scenes = useMemo(() => SCENES.filter((s) => s.when?.(trip) ?? true), [trip]);
  const [{ at, from, back }, setAt] = useState<{ at: number; from: number | null; back: boolean }>({ at: 0, from: null, back: false });
  const busy = useRef(0);
  const live = useRef<HTMLElement>(null);
  const sun = useSun(), festive = useFestive();
  const scene = scenes[at], last = at === scenes.length - 1;

  const go = useCallback((to: number) => {
    const now = performance.now();
    if (now < busy.current || to < 0 || to >= scenes.length) return;
    busy.current = now + 420;
    setAt((s) => (to === s.at ? s : { at: to, from: s.at, back: to < s.at }));
    play("whoosh");
  }, [scenes.length]);

  // the card people come for, or all of them when GitHub wouldn't give us the year
  const card = Math.max(scenes.findIndex((s) => s.id === "year"), 0) || scenes.findIndex((s) => s.id === "cards");

  // a phone that scanned the code goes straight to the pictures, and #year to the year
  useEffect(() => {
    const { hash } = window.location, to = hash.startsWith(PICK) ? scenes.findIndex((s) => s.id === "cards") : hash === "#year" ? card : -1;
    if (to < 0) return;
    const t = setTimeout(() => setAt({ at: to, from: null, back: false }), 0);
    return () => clearTimeout(t);
  }, [scenes, card]);

  // the scene we left stays underneath until the new one has covered it
  useEffect(() => {
    if (from === null) return;
    const t = setTimeout(() => setAt((s) => ({ ...s, from: null })), WIPE);
    live.current?.focus({ preventScroll: true });
    return () => clearTimeout(t);
  }, [at, from]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.closest("dialog, input")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !t.closest("button, a"))) {
        e.preventDefault();
        go(at + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        go(at - 1);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [at, go]);

  // fetch the drawings while the plane is still on the ground
  useEffect(() => {
    const list = [`/cover/${trip.login}.svg`, ...["postcard.svg", `id.svg?${ART}`, "ticket.svg"].map((p) => `/travel-back/${trip.login}${yearPart(trip.year)}/${p}`), ...trip.stamps.map((s) => s.src)];
    const t = setTimeout(() => list.forEach((src) => { new Image().src = src; }), 600);
    return () => clearTimeout(t);
  }, [trip]);
  useEffect(() => {
    setMusic(true);
    return () => setMusic(false);
  }, []);

  const swipe = useRef<{ x: number; y: number } | null>(null);

  return (
    <main
      data-art={JSON.stringify(trip.stamps.map((x) => x.src))}
      className={`tb ${scene.dark ? "is-dark" : "is-light"}`} style={scene.sunlit ? sunVars(sun) : undefined}
      onTouchStart={(e) => { swipe.current = (e.target as HTMLElement).closest("[data-hold], dialog, input") ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={(e) => {
        const s = swipe.current, c = e.changedTouches[0];
        swipe.current = null;
        if (!s) return;
        const dx = c.clientX - s.x;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(c.clientY - s.y) * 1.6) go(at + (dx < 0 ? 1 : -1));
      }}
    >
      <h1 className="sr-only">{`Travel Back ${trip.year}: ${trip.name}'s year in open source`}</h1>
      {(from === null ? [at] : [from, at]).map((i) => {
        const s = scenes[i], View = s.view, on = i === at;
        const wipe = !on ? "is-leaving" : from === null ? "" : back ? "wipe-back" : "wipe-on";
        return (
          <section key={s.id} ref={on ? live : undefined} tabIndex={-1} aria-label={s.label} inert={!on} className={`tb-scene ${s.dark ? "is-dark" : "is-light"} ${wipe}`} style={s.sunlit ? { ...sunVars(sun), backgroundColor: SUN[sun].bg } : { background: s.bg(trip) }}>
            {s.id === "board" && <Runway />}
            <View trip={trip} years={years} next={() => go(i + 1)} />
          </section>
        );
      })}
      {from !== null && (
        <svg key={at} viewBox="-16 -12 32 24" className={`tb-jet ${back ? "is-back" : ""}`} aria-hidden>
          <path d={PLANE} fill="#fff" stroke="#0b1440" strokeWidth=".5" strokeLinejoin="round" />
        </svg>
      )}

      <header className="tb-top">
        <nav aria-label="Stops" className={`tb-line ${festive ? "is-strung" : ""}`} style={{ "--p": at / (scenes.length - 1) } as CSSProperties}>
          <span className="tb-line-done" />
          {scenes.map((s, i) => (
            <button key={s.id} type="button" title={s.label} aria-label={s.label} aria-current={i === at ? "step" : undefined} onClick={() => go(i)} className={`tb-dot ${i <= at ? "is-past" : ""}`} />
          ))}
          <svg viewBox="-16 -16 32 32" className="tb-line-plane" aria-hidden><path d={PLANE} fill="currentColor" /></svg>
        </nav>
        {trip.sample && <span className="shrink-0 rounded-md bg-[#ffe9a3] px-2 py-1 text-[13px] font-semibold text-ink">Sample</span>}
        <SoundButton className="tb-icon" />
        <Link href={`/@${trip.login}`} className="tb-icon" aria-label="Leave for the passport">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </Link>
      </header>

      <footer className="tb-foot">
        <button type="button" onClick={() => go(at - 1)} disabled={!at} aria-label="Previous stop" className="tb-icon is-solid">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M14.500 5.500L8 12l6.500 6.500" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <span className="flex-1" />
        {at === 0 && <button type="button" className="tb-btn tb-skip is-quiet" onClick={() => go(card)}>Skip to the card</button>}
        {scene.share && <TripShare trip={trip} piece={scene.share} label="Share this" className="tb-btn is-quiet" />}
        {last ? <button type="button" className="tb-btn" onClick={() => go(0)}>Fly again</button> : at > 0 && <button type="button" className="tb-btn" onClick={() => go(at + 1)}>Next stop</button>}
      </footer>
    </main>
  );
}

/** Stars over the airfield, and lights on the tarmac running towards you. */
export function Runway() {
  return (
    <div className="tb-runway" aria-hidden>
      {Array.from({ length: 44 }, (_, i) => (
        <i key={i} style={{ left: `${((i * 61.8) % 100).toFixed(1)}%`, top: `${((i * 37.7) % 58).toFixed(1)}%`, animationDelay: `${(-(i % 9) * 0.6).toFixed(1)}s`, scale: String(0.5 + ((i * 7) % 10) / 10) }} />
      ))}
      <div className="tb-tarmac"><span /><span /><span /></div>
    </div>
  );
}
