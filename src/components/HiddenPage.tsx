"use client";

/* eslint-disable @next/next/no-img-element -- drawn by our own route */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Member } from "@/lib/crew";
import { FLIGHTS, GLOW, MAP, mapDots, SECRET, STOPS } from "@/lib/hidden";
import { REPO_URL } from "@/lib/seo";
import { PLANE } from "@/lib/travel/world";
import { markFound } from "./found";
import { useFestive } from "./season";
import { ShareSheet } from "./ShareSheet";
import { play } from "./sound";
import { SoundButton } from "./SoundButton";
import { still } from "./travel/still";
import "./hidden.css";
import { useT } from "@/components/Words";

// Under every page is one more, printed in ink that only a lamp can see. The
// lamp is a hole in a sheet of dark, so moving it repaints nothing. There is a
// sentence to light up, word by word, and the people who made the site fly
// about in the dark, waiting to be spotted.

const DOTS = mapDots();
const INKS = [GLOW.yellow, GLOW.blue, GLOW.red, GLOW.green];
const WORDS = SECRET.split(" ");
const STEP: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
/** How far down the screen planes fly, clear of the sentence and of the names below. Those in one lane keep one speed, so they never meet. */
const LANES = { wide: [0.17, 0.74, 0.24, 0.67, 0.1, 0.81], narrow: [0.21, 0.73, 0.275, 0.665, 0.16, 0.795] };
const ROOM = 330; // more than the longest banner, so one is gone before it comes round again
const SPEED = 34; // px a second
const WAIT = 5200; // how long someone may search before a word gives itself away

export default function HiddenPage({ onClose }: { onClose: () => void }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null), dark = useRef<HTMLDivElement>(null), flash = useRef<HTMLSpanElement>(null), done = useRef(onClose);
  const [crew, setCrew] = useState<Member[]>([]);
  const [lit, setLit] = useState<ReadonlySet<number>>(new Set()), [met, setMet] = useState<ReadonlySet<number>>(new Set());
  const [hint, setHint] = useState(-1);
  // at Christmas something faster crosses too, and drops this where the lamp caught it
  const festive = useFestive(), [gift, setGift] = useState<{ x: number; y: number } | null>(null), sleigh = useRef<HTMLDivElement>(null);
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  // only ever drawn in a browser, so its width is known
  const [most] = useState(() => (window.innerWidth < 640 ? 5 : 11));
  const found = lit.size === WORDS.length, flying = crew.slice(0, most);
  useEffect(() => { done.current = onClose; });

  useEffect(() => {
    let live = true;
    fetch("/api/crew").then((r) => r.json()).then((d: { crew?: Member[] }) => { if (live && Array.isArray(d.crew)) setCrew(d.crew); }).catch(() => {});
    return () => { live = false; };
  }, []);

  useEffect(() => {
    const el = dialog.current, shade = dark.current;
    if (!el || !shade) return;
    if (!el.open) el.showModal();
    el.focus(); // or the browser picks a link and draws a ring around it
    play("page");
    const calm = still();
    const lamp = { x: innerWidth * 0.72, y: innerHeight * 0.3, tx: innerWidth * 0.72, ty: innerHeight * 0.3 };
    let raf = 0, before = 0, held = false, up = 0, bright = 0, spots: { x: number; y: number }[] = [];
    const words = [...el.querySelectorAll<HTMLElement>("[data-word]")];
    const measure = () => { spots = words.map((w) => { const r = w.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); };
    const reach = () => Math.min(300, Math.max(150, Math.max(innerWidth, innerHeight) * 0.23));
    const add = (more: number[]) => (was: ReadonlySet<number>) => (more.every((i) => was.has(i)) ? was : new Set([...was, ...more]));
    const planes = new Map<HTMLElement, { x: number; w: number; pace: number }>();

    /** The planes: they cross at their own height, and wait while the lamp is on them. */
    const fly = (dt: number, now: number) => {
      const near = reach(), seen: number[] = [], lanes = innerWidth < 640 ? LANES.narrow : LANES.wide, span = innerWidth + ROOM;
      el.querySelectorAll<HTMLElement>("[data-plane]").forEach((p, i) => {
        let at = planes.get(p);
        const lane = i % lanes.length;
        if (!at) planes.set(p, (at = { x: ((innerWidth * (0.2 + ((lane * 0.37) % 0.55)) + (Math.floor(i / lanes.length) * span) / 2 + ROOM) % span) - ROOM, w: p.offsetWidth, pace: 1 }));
        const back = lane % 2 === 1, y = innerHeight * lanes[lane] + (calm ? 0 : Math.sin(now / 1400 + i * 2) * 7);
        const far = Math.hypot(at.x + at.w / 2 - lamp.x, y - lamp.y), kept = p.matches(":focus-visible, :hover");
        at.pace += ((kept || (held && far < near * 0.6) ? 0 : 1) - at.pace) * (1 - Math.exp(-dt / 160));
        if (!calm) at.x += ((back ? -1 : 1) * at.pace * (SPEED + (lane % 3) * 7) * dt) / 1000;
        if (at.x > innerWidth) at.x -= span;
        if (at.x < -ROOM) at.x += span;
        p.style.transform = `translate3d(${at.x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        const light = Math.max(0, Math.min(1, (near - far) / (near * 0.45)), bright * 0.8, kept ? 1 : 0);
        p.style.setProperty("--light", light.toFixed(2));
        if (p.dataset.plane && (kept || (held && far < near * 0.5))) seen.push(Number(p.dataset.plane));
      });
      if (seen.length) setMet(add(seen));
    };

    /** The sleigh: over in seconds, then gone for a while. It gives off a little light, so a quick eye sees it go. */
    let ride = -2600, rang = false, caught = false;
    const sled = (dt: number) => {
      const s = sleigh.current;
      if (!s) return;
      const w = s.offsetWidth, cross = innerWidth < 640 ? 4600 : 6400, span = innerWidth + w * 1.6, near = reach();
      ride += dt;
      if (ride > cross + 6000) { ride = 0; rang = false; }
      const p = calm ? 0.6 : ride / cross, out = p < 0 || p > 1;
      s.style.visibility = out ? "hidden" : "";
      if (out) return;
      if (!rang) { rang = true; play("bells"); }
      const x = p * span - w * 1.3, y = innerHeight * (0.26 - 0.1 * Math.sin(p * Math.PI)), climb = -Math.atan((innerHeight * 0.1 * Math.PI * Math.cos(p * Math.PI)) / span);
      s.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${climb.toFixed(3)}rad)`;
      const far = Math.hypot(x + w / 2 - lamp.x, y - lamp.y);
      s.style.setProperty("--light", Math.max(caught ? 0.9 : 0.2, bright * 0.8, Math.min(1, (near - far) / (near * 0.4))).toFixed(2));
      if (held && !caught && far < near * 0.55) {
        caught = true;
        play("bells");
        setGift({ x: x + w * 0.2 - innerWidth, y: y - innerHeight });
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(50, now - (before || now));
      before = now;
      // until someone takes it, the lamp sways by itself
      if (!held && !calm) {
        lamp.tx = innerWidth * (0.72 + 0.1 * Math.sin(now / 1500));
        lamp.ty = innerHeight * (0.24 + 0.05 * Math.sin(now / 950));
      }
      const k = calm ? 1 : 1 - Math.exp(-dt / 75);
      lamp.x += (lamp.tx - lamp.x) * k;
      lamp.y += (lamp.ty - lamp.y) * k;
      bright = Math.max(0, bright - dt / 1100);
      shade.style.transform = `translate3d(${lamp.x.toFixed(1)}px, ${lamp.y.toFixed(1)}px, 0)`;
      if (held) {
        const near = spots.flatMap((s, i) => (Math.hypot(s.x - lamp.x, (s.y - lamp.y) * 1.5) < reach() * 0.42 ? [i] : []));
        if (near.length) setLit(add(near));
      }
      fly(dt, now);
      sled(dt);
      raf = requestAnimationFrame(frame);
    };
    const aim = (x: number, y: number) => {
      held = true;
      lamp.tx = Math.min(innerWidth, Math.max(0, x));
      lamp.ty = Math.min(innerHeight, Math.max(0, y));
    };
    // a finger would cover what the lamp shows, so it shines from just above one
    const above = (e: PointerEvent) => e.clientY - (e.pointerType === "touch" ? 56 : 0);
    const point = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest(".share-sheet")) aim(e.clientX, above(e)); };

    // a tap is a flash: for a moment the whole page shows
    const flare = (x: number, y: number) => {
      bright = 1;
      play("pop");
      if (calm) return void shade.animate([{ opacity: 0.3 }, { opacity: 0.3 }], 900);
      shade.animate([{ opacity: 1 }, { opacity: 0.16, offset: 0.16 }, { opacity: 1 }], { duration: 1200, easing: "ease-out" });
      const ring = flash.current;
      if (!ring) return;
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      ring.animate([{ transform: "scale(0)", opacity: 0.9 }, { transform: "scale(1)", opacity: 0 }], { duration: 900, easing: "cubic-bezier(0.15, 0.6, 0.3, 1)" });
    };
    let press: { x: number; y: number; at: number } | null = null;
    const down = (e: PointerEvent) => {
      point(e);
      press = (e.target as HTMLElement).closest("a, button, .share-sheet") ? null : { x: e.clientX, y: e.clientY, at: e.timeStamp };
    };
    const release = (e: PointerEvent) => {
      if (press && e.timeStamp - press.at < 350 && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 12) flare(e.clientX, above(e));
      press = null;
    };
    const key = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement, s = STEP[e.key];
      if (on.closest(".share-sheet")) return;
      if (e.key === " " && !on.closest("a, button")) {
        e.preventDefault();
        flare(lamp.x, lamp.y);
      }
      if (!s) return;
      e.preventDefault();
      aim(lamp.tx + s[0] * 70, lamp.ty + s[1] * 70);
    };
    // scrolling back up leaves, the way it came
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest(".share-sheet")) return;
      e.preventDefault();
      up = e.deltaY < 0 ? up - e.deltaY : 0;
      if (up > 260) el.close();
    };
    const closed = (e: Event) => { if (e.target === el) done.current(); };

    measure();
    const again = new ResizeObserver(measure);
    again.observe(el);
    void document.fonts.ready.then(measure);
    raf = requestAnimationFrame(frame);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", point);
    el.addEventListener("pointerup", release);
    el.addEventListener("keydown", key);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("close", closed);
    return () => {
      cancelAnimationFrame(raf);
      again.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", point);
      el.removeEventListener("pointerup", release);
      el.removeEventListener("keydown", key);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("close", closed);
    };
  }, []);

  // stuck? one of the missing words glimmers
  useEffect(() => {
    if (lit.size && lit.size < WORDS.length) play("tick");
    if (lit.size === WORDS.length) return;
    const t = setInterval(() => setHint((was) => { const left = WORDS.flatMap((_, i) => (lit.has(i) ? [] : [i])); return left.find((i) => i > was) ?? left[0]; }), WAIT);
    return () => { clearInterval(t); setHint(-1); };
  }, [lit]);
  useEffect(() => { if (met.size) play("ding"); }, [met]);
  useEffect(() => {
    if (!found) return;
    markFound();
    const t = setTimeout(() => { play("stamp"); if (!still() && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(30); }, still() ? 0 : 1050);
    return () => clearTimeout(t);
  }, [found]);

  return (
    <dialog ref={dialog} tabIndex={-1} className={`hid ${found ? "is-found" : ""}`} aria-label={t("The page under this one")}>
      <div className="hid-ink">
        <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} className="hid-map" aria-hidden>
          <path d={DOTS} stroke={GLOW.green} strokeWidth="3.6" strokeLinecap="round" opacity=".62" />
          {FLIGHTS.map((f) => <path key={f.d} d={f.d} fill="none" stroke={GLOW.yellow} strokeWidth="1.1" strokeDasharray="2 5" strokeLinecap="round" />)}
          {STOPS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.2" fill={GLOW.red} />)}
        </svg>
      </div>
      <div className="hid-dark" ref={dark} aria-hidden><i /></div>
      <span className="hid-flash" ref={flash} aria-hidden />

      {/* everyone who made this, each pulling their own name */}
      <div className="hid-sky">
        {flying.map((m, i) => <Plane key={m.name} member={m} index={i} met={met.has(i)} />)}
        {crew.length > 0 && <Plane index={flying.length} />}
        {festive && <div className="hid-sleigh" ref={sleigh} style={{ visibility: "hidden" }} aria-hidden><i /><Sleigh /></div>}
      </div>

      {/* each word stays lit once the lamp has found it */}
      <p className="hid-words">
        {WORDS.map((w, i) => <span key={i}><span data-word className={lit.has(i) ? "is-lit" : i === hint ? "is-hint" : ""}>{w}</span>{" "}</span>)}
      </p>

      <div className="hid-top">
        <div className="hid-task">
          <p>{found ? t("You found it") : lit.size ? t("{found} of {n} words", { found: lit.size, n: WORDS.length }) : t("Find the words")}</p>
          <p>{found ? (met.size < flying.length ? t("Now spot the crew") : t("And the whole crew")) : touch ? t("Drag the lamp, tap to flash") : t("Move the lamp, click to flash")}</p>
          <i style={{ transform: `scaleX(${lit.size / WORDS.length})` }} aria-hidden />
        </div>
        <SoundButton className="hid-button" />
        <button type="button" className="hid-button is-wide" onClick={() => dialog.current?.close()}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M12 19V5M5.500 11.500L12 5l6.500 6.500" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {t("Back up")}
        </button>
      </div>

      <div className="hid-low">
      {crew.length > 0 && (
        <div className="hid-crew">
          <p>{met.size >= flying.length ? t("The whole crew. They made this.") : t("Crew spotted: {found} of {n}", { found: met.size, n: flying.length })}</p>
          <ul>
            {flying.map((m, i) => <li key={m.name} style={{ color: INKS[i % INKS.length] }} className={met.has(i) ? "is-met" : ""}>{met.has(i) ? m.name : <><span aria-hidden>? ? ?</span><span className="sr-only">{t("Not spotted yet")}</span></>}</li>)}
            {crew.length > most && <li>{t("and {n} more", { n: crew.length - most })}</li>}
          </ul>
        </div>
      )}
      {festive && (
        <div className="hid-gift" role="status">
          {gift && (
            <>
              <p><b>{t("Merry Christmas")}</b>{t("You're on the nice list. Santa reads commits.")}</p>
              <svg viewBox="0 0 48 50" style={{ "--x": `${gift.x}px`, "--y": `${gift.y}px` } as CSSProperties} aria-hidden>
                <path d="M5 21H43V47H5Z" fill="#ff4a40" /><path d="M2 14H46V23H2Z" fill="#ff7468" />
                <path d="M20 14H28V47H20Z" fill="#ffd05c" /><path d="M24 14C10 14 9 2 16 3C21 4 24 9 24 14C24 9 27 4 32 3C39 2 38 14 24 14Z" fill="none" stroke="#ffd05c" strokeWidth="3" strokeLinejoin="round" />
              </svg>
            </>
          )}
        </div>
      )}
      </div>

      <div className="hid-prize" role="status">
        {found && (
          <>
            <img src="/souvenir/stamp.svg" alt={t("A souvenir stamp: found the hidden page")} width={400} height={400} />
            <div className="hid-do">
              <ShareSheet label={t("Keep the stamp")} className="hid-go" item={{ image: "/souvenir", url: typeof window === "undefined" ? "" : window.location.origin, text: t("I found the page hidden under Open Pass."), name: "open-pass-hidden-page" }} />
              <p>{t("Just a souvenir. Passport stamps are earned.")}</p>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

/** Two reindeer and a full sleigh, in the same glowing ink as everything down here. */
function Sleigh() {
  const deer = (x: number, y: number, first?: boolean) => (
    <g transform={`translate(${x} ${y})`}>
      <path d="M8 27C2 25 3 17 11 17C18 16 23 18 27 15L33 6L41 7L36 13L33 25C31 29 24 28 18 27.500Z M32 7C34 2 39 2 42 4L48 7.500C49 10 46 11.500 43 11L36 12Z" fill="currentColor" />
      <path d="M30 24L38 28L45 24M27 26L34 33L41 32M9 24L2 29L-5 27M12 26L6 34L-1 36M4 19L1 16M35 4C34 -1 30 -3 26 -4M34 0L35 -5M37 3C38 -2 42 -3 45 -5M39 -1L38 -6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {first && <circle cx="48" cy="8.500" r="2.800" fill="#ff4a40" />}
    </g>
  );
  return (
    <svg viewBox="-4 -14 220 62">
      <path d="M58 20C80 26 96 24 112 18M112 18C130 24 146 20 164 14" fill="none" stroke="currentColor" strokeWidth="1.3" opacity=".75" />
      <path d="M12 9H25V21H12Z" fill="#ff4a40" /><path d="M27 3H40V20H27Z" fill="#58cf8b" /><path d="M18.500 9V20M33.500 3V20" stroke="#fff1cd" strokeWidth="2.400" />
      <path d="M0 6C-3 22 5 33 19 33H45C56 33 61 25 58 14C52 20 44 21 36 20C26 18 20 22 13 19C6 17 6 9 0 6Z" fill="currentColor" />
      <path d="M4 42H54C63 42 67 36 65 30M18 33V42M43 33V42" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" />
      {deer(100, 3)}{deer(156, -1, true)}
    </svg>
  );
}

/** A plane with a banner. Without a member it carries the empty one, for whoever comes next. */
function Plane({ member, index, met = false }: { member?: Member; index: number; met?: boolean }) {
  const t = useT();
  const kind = `hid-plane ${index % 2 ? "is-back" : ""} ${met ? "is-met" : ""} ${member ? "" : "is-next"}`, style = { color: member ? INKS[index % INKS.length] : "#eafff0" };
  const inside = <><svg viewBox="-13 -12 30 24" aria-hidden><path d={PLANE} fill="currentColor" /></svg><i aria-hidden /><b>{member?.name ?? t("Your name here?")}</b></>;
  const href = member ? member.login && `/@${member.login}` : REPO_URL;
  if (!href) return <span data-plane={index} className={kind} style={style}>{inside}</span>;
  return <a data-plane={member ? index : ""} className={kind} style={style} href={href} target="_blank" rel="noopener noreferrer" title={member ? t("Open {name}'s passport", { name: member.name }) : t("Help build this on GitHub")}>{inside}</a>;
}
