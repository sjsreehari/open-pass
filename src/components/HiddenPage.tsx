"use client";

/* eslint-disable @next/next/no-img-element -- drawn by our own route */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BRAND } from "@/lib/config";
import { FLIGHTS, GLOW, MAP, mapDots, SECRET, STOPS } from "@/lib/hidden";
import { REPO_URL } from "@/lib/seo";
import { PLANE } from "@/lib/travel/world";
import { ShareSheet } from "./ShareSheet";
import { play } from "./sound";
import { SoundButton } from "./SoundButton";
import { still } from "./travel/still";
import "./hidden.css";

// Under every page is one more, printed in ink that only a lamp can see. The
// lamp is a hole in a sheet of dark, so moving it repaints nothing.

const DOTS = mapDots();
const INKS = [GLOW.yellow, GLOW.green, GLOW.blue, GLOW.red];
const WORDS = SECRET.split(" ");
const STEP: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export default function HiddenPage({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), dark = useRef<HTMLDivElement>(null), done = useRef(onClose);
  const [crew, setCrew] = useState<string[]>([]);
  const [lit, setLit] = useState<ReadonlySet<number>>(new Set());
  const [moved, setMoved] = useState(false);
  // only ever drawn in a browser, so its width is known
  const [most] = useState(() => (window.innerWidth < 640 ? 9 : 24));
  const found = lit.size === WORDS.length;
  useEffect(() => { done.current = onClose; });

  useEffect(() => {
    let live = true;
    fetch("/api/crew").then((r) => r.json()).then((d: { names?: string[] }) => { if (live && Array.isArray(d.names)) setCrew(d.names); }).catch(() => {});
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
    let raf = 0, before = 0, held = false, up = 0, spots: { x: number; y: number }[] = [];
    const words = [...el.querySelectorAll<HTMLElement>("[data-word]")];
    const measure = () => { spots = words.map((w) => { const r = w.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); };
    const reach = () => Math.min(300, Math.max(150, Math.max(innerWidth, innerHeight) * 0.23));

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
      shade.style.transform = `translate3d(${lamp.x.toFixed(1)}px, ${lamp.y.toFixed(1)}px, 0)`;
      if (held) {
        const near = spots.flatMap((s, i) => (Math.hypot(s.x - lamp.x, s.y - lamp.y) < reach() * 0.55 ? [i] : []));
        if (near.length) setLit((was) => (near.every((i) => was.has(i)) ? was : new Set([...was, ...near])));
      }
      raf = requestAnimationFrame(frame);
    };
    const aim = (x: number, y: number) => {
      if (!held) setMoved(true);
      held = true;
      lamp.tx = Math.min(innerWidth, Math.max(0, x));
      lamp.ty = Math.min(innerHeight, Math.max(0, y));
    };
    // a finger would cover what the lamp shows, so it shines from just above one
    const point = (e: PointerEvent) => aim(e.clientX, e.clientY - (e.pointerType === "touch" ? 56 : 0));
    const key = (e: KeyboardEvent) => {
      const s = STEP[e.key];
      if (!s || (e.target as HTMLElement).closest(".share-sheet")) return;
      e.preventDefault();
      aim(lamp.tx + s[0] * 70, lamp.ty + s[1] * 70);
    };
    const focus = (e: FocusEvent) => {
      const a = (e.target as HTMLElement).closest(".hid-ink a");
      if (!a?.matches(":focus-visible")) return;
      const r = a.getBoundingClientRect();
      aim(r.left + r.width / 2, r.top + r.height / 2);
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
    el.addEventListener("pointerdown", point);
    el.addEventListener("pointermove", point);
    el.addEventListener("keydown", key);
    el.addEventListener("focusin", focus);
    el.addEventListener("wheel", wheel, { passive: false });
    el.addEventListener("close", closed);
    return () => {
      cancelAnimationFrame(raf);
      again.disconnect();
      el.removeEventListener("pointerdown", point);
      el.removeEventListener("pointermove", point);
      el.removeEventListener("keydown", key);
      el.removeEventListener("focusin", focus);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("close", closed);
    };
  }, []);

  useEffect(() => { if (lit.size && lit.size < WORDS.length) play("tick"); }, [lit]);
  useEffect(() => {
    if (!found) return;
    const t = setTimeout(() => { play("stamp"); if (!still() && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(30); }, still() ? 0 : 1050);
    return () => clearTimeout(t);
  }, [found]);

  return (
    <dialog ref={dialog} tabIndex={-1} className={`hid ${found ? "is-found" : ""}`} aria-label="The page under this one">
      <div className="hid-ink">
        <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} className="hid-map" aria-hidden>
          <path d={DOTS} stroke={GLOW.green} strokeWidth="3.6" strokeLinecap="round" opacity=".62" />
          {FLIGHTS.map((f) => <g key={f.d}><path d={f.d} fill="none" stroke={GLOW.yellow} strokeWidth="1.1" strokeDasharray="2 5" strokeLinecap="round" /><path d={PLANE} transform={f.plane} fill={GLOW.yellow} /></g>)}
          {STOPS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.2" fill={GLOW.red} />)}
        </svg>
        <div className="hid-crew">
          {crew.length > 0 && <p>{`Made by ${crew.length === 1 ? "one person" : `${crew.length} people`} so far`}</p>}
          <ul>
            {crew.slice(0, most).map((n, i) => <li key={n}><a href={`https://github.com/${n}`} target="_blank" rel="noopener noreferrer" style={{ color: INKS[i % INKS.length] }}>@{n}</a></li>)}
            {crew.length > most && <li>{`and ${crew.length - most} more`}</li>}
            <li><a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="is-next">Your name goes here</a></li>
          </ul>
        </div>
      </div>
      <div className="hid-dark" ref={dark} aria-hidden><i /></div>

      {/* each word stays lit once the lamp has found it */}
      <p className="hid-words">
        {WORDS.map((w, i) => <span key={i}><span data-word className={lit.has(i) ? "is-lit" : ""}>{w}</span>{" "}</span>)}
      </p>

      <div className="hid-top">
        <p className={moved ? "is-gone" : ""}>Move the lamp</p>
        <SoundButton className="hid-button" />
        <button type="button" className="hid-button" aria-label="Back to the page" onClick={() => dialog.current?.close()}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </button>
      </div>

      <div className="hid-prize" role="status">
        {found && (
          <>
            <img src="/souvenir/stamp.svg" alt="A souvenir stamp: found the hidden page" width={400} height={400} />
            <div className="hid-do" style={{ "--d": "1.6s" } as CSSProperties}>
              <ShareSheet label="Keep the stamp" className="hid-go" item={{ image: "/souvenir", url: typeof window === "undefined" ? "" : window.location.origin, text: `I found the page hidden under ${BRAND}.`, name: "open-pass-hidden-page" }} />
              <p>Just a souvenir. Passport stamps are earned.</p>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
