"use client";

/* eslint-disable @next/next/no-img-element -- generated SVGs */
import { useParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LOGIN_RE } from "@/lib/config";
import { coverStyle } from "@/lib/cover";
import { plainPath } from "@/lib/lang";
import { play } from "./sound";
import { useT } from "@/components/Words";

// The way in: the holder's passport opens, its pages fly past to the last one,
// it closes, turns over and lands where the real one is. It sits in the layout,
// so it runs on while the page behind it is still being read from GitHub.

const LEAVES = 11; // cover, nine sheets, back cover
const SHEETS = LEAVES - 2;
const seen = new Set<string>();
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const EASE = "cubic-bezier(0.45, 0.05, 0.2, 1)";

type To = "passport" | "trip";
type Flight = { who: string; to: To };
const idOf = (f: Flight) => `${f.to}:${f.who.toLowerCase()}`;

// Someone pressed the button: start now, while the next page is still on its way.
let flight: Flight | null = null;
const listeners = new Set<() => void>();
const set = (f: Flight | null) => { flight = f; listeners.forEach((l) => l()); };
export function openIntro(who: string, to: To) {
  const f = { who, to };
  if (seen.has(idOf(f))) return;
  seen.add(idOf(f));
  set(f);
}
/** Lives in the root layout, so it carries on from the page with the button to the passport. */
export function IntroHost() {
  const f = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => flight, () => null);
  return f && <Opener key={idOf(f)} {...f} onEnd={() => set(null)} />;
}

/** For anyone who came straight to the page, or by a link. */
export function Intro({ to }: { to: To }) {
  const { login = "" } = useParams<{ login?: string }>();
  const who = decodeURIComponent(login);
  const [on, setOn] = useState(() => LOGIN_RE.test(who) && !seen.has(idOf({ who, to })));
  return on && <Opener who={who} to={to} onEnd={() => setOn(false)} />;
}

function Opener({ who, to, onEnd }: Flight & { onEnd: () => void }) {
  const t = useT();
  const id = idOf({ who, to });
  const done = useRef(onEnd);
  const [art, setArt] = useState<string[]>([]);
  const [slow, setSlow] = useState(false);
  const { cloth, deep } = coverStyle(who);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let live = true;
    const end = () => {
      if (!live) return;
      live = false;
      seen.add(id);
      done.current();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(end, 0);
      return () => clearTimeout(t);
    }
    const $ = (s: string) => el.querySelector<HTMLElement>(s)!;
    const cam = $(".intro-cam"), book = $(".intro-book"), leaves = [...el.querySelectorAll<HTMLElement>(".intro-leaf")];
    const running: Animation[] = [];
    const run = (node: Element, frames: Keyframe[], duration: number, delay = 0, easing = EASE) => {
      const a = node.animate(frames, { duration, delay, easing, fill: "both" });
      running.push(a);
      return a.finished.catch(() => {});
    };
    // the page is here once we are on it and its waiting screen has gone
    const ready = () => plainPath(decodeURIComponent(location.pathname)).toLowerCase().startsWith(`/@${who.toLowerCase()}`) && !document.querySelector("[data-waiting]");
    const load = () => {
      const from = document.querySelector<HTMLElement>("[data-art]")?.dataset.art;
      if (from) setArt(JSON.parse(from) as string[]);
    };
    const watch = setInterval(() => {
      if (ready()) { load(); clearInterval(watch); }
    }, 90);

    const w = cam.offsetWidth, fit = Math.min(0.94, (window.innerWidth - 28) / (w * 2));
    const turn = (i: number) => [{ transform: `translateZ(${(LEAVES - i) * 0.5}px) rotateY(0deg)` }, { transform: `translateZ(${i * 0.5}px) rotateY(-180deg)` }];

    async function show() {
      if (ready()) load();
      // never fade this one: opacity would flatten the book, and it has to turn round
      cam.style.transform = `scale(${fit})`;
      await sleep(160);
      while (live) {
        // open
        play("page");
        void run(book, [{ transform: "translateX(0)" }, { transform: "translateX(50%)" }], 420);
        void run(leaves[0], turn(0), 460);
        await sleep(300);
        // every page, faster and faster
        let wait = 0;
        for (let i = 1; i <= SHEETS; i++) {
          void run(leaves[i], turn(i), 330, wait, "cubic-bezier(0.4, 0.1, 0.4, 1)");
          setTimeout(() => live && play("flap"), wait + 90);
          wait += 96 - i * 5;
        }
        await sleep(wait + 120);
        if (!live) return;
        // shut
        void run(book, [{ transform: "translateX(50%)" }, { transform: "translateX(100%)" }], 340);
        await run(leaves[LEAVES - 1], turn(LEAVES - 1), 340);
        if (!live) return;
        play("thud");
        const last = ready();
        // turn over, on the way to its place if there is one
        const stage = last ? document.querySelector<HTMLElement>(".stage")?.getBoundingClientRect() : undefined;
        const phone = !!stage && stage.width < w * 1.5;
        const dx = stage ? stage.left + stage.width / 2 - window.innerWidth / 2 : 0;
        const dy = stage ? stage.top + stage.height / 2 - window.innerHeight / 2 : 0;
        const over = !last ? fit : stage ? 1 : fit * 1.04;
        if (last) void run($(".intro-ground"), [{ opacity: 1 }, { opacity: to === "passport" && stage ? 0 : 1 }], 420, 200, "ease-out");
        if (last) void run($(".intro-words"), [{ opacity: 1 }, { opacity: 0 }], 180);
        play("whoosh");
        await run(cam, [
          { transform: `scale(${fit}) rotateY(0deg)` },
          { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 26}px) scale(${(fit + over) / 2 + 0.05}) rotateY(-95deg)`, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(${over}) rotateY(-180deg)` },
        ], 640);
        if (!live) return;
        if (last) {
          if (phone || !stage) await run(el!, [{ opacity: 1 }, { opacity: 0 }], 260, stage ? 60 : 160, "ease-in");
          return end();
        }
        // still reading: put it back to closed, which looks the same, and go again
        for (const a of running.splice(0)) a.cancel();
        setSlow(true);
        await sleep(420);
      }
    }
    void show();
    // never in the way for long, nor when someone goes back
    const limit = setTimeout(end, 25_000);
    window.addEventListener("popstate", end);

    // any tap, scroll or key goes straight in, once there is somewhere to go
    const skip = () => {
      if (!live || !ready()) return;
      void run(el, [{ opacity: 1 }, { opacity: 0 }], 160).then(end);
    };
    const skips = ["pointerdown", "wheel", "touchmove", "keydown"] as const;
    skips.forEach((e) => window.addEventListener(e, skip, { passive: true }));
    return () => {
      live = false;
      clearInterval(watch);
      clearTimeout(limit);
      window.removeEventListener("popstate", end);
      skips.forEach((e) => window.removeEventListener(e, skip));
      running.forEach((a) => a.cancel());
    };
  }, [id, to, who]);

  return (
    <div ref={root} className="intro" data-to={to} role="status" aria-label={to === "trip" ? t("Packing the bags") : t("Opening the passport")}>
      <noscript><style>{".intro{display:none}"}</style></noscript>
      <div className="intro-ground" />
      <div className="intro-cam" aria-hidden>
        <div className="intro-book">
          {Array.from({ length: LEAVES }, (_, i) => {
            const front = art[(i * 2) % Math.max(1, art.length)], back = art[(i * 2 + 1) % Math.max(1, art.length)];
            return (
              <div key={i} className="intro-leaf" style={{ transform: `translateZ(${(LEAVES - i) * 0.5}px)` }}>
                {i === 0
                  ? <div className="intro-face is-cover" style={{ background: cloth }}><img src={`/cover/${who}.svg`} alt="" className="is-full" /></div>
                  : i === LEAVES - 1 ? <div className="intro-face is-cover" style={{ background: `linear-gradient(160deg, ${cloth}, ${deep})` }} /> : <div className="intro-face"><Sheet src={front} n={i * 2} /></div>}
                <div className={`intro-face is-back ${i % (LEAVES - 1) ? "" : "is-cover"}`} style={i % (LEAVES - 1) ? undefined : { background: `linear-gradient(200deg, ${cloth}, ${deep})` }}>
                  {i % (LEAVES - 1) > 0 && <Sheet src={back} n={i * 2 + 1} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="intro-words">{slow ? t("Reading GitHub. Big passports take a little longer.") : to === "trip" ? t("Packing the bags") : t("Opening @{login}'s passport", { login: who })}</p>
    </div>
  );
}

/** One page: a visa fills it, a stamp sits on it a little crooked. */
function Sheet({ src, n }: { src?: string; n: number }) {
  if (!src) return null;
  if (src.startsWith("/visa/")) return <img src={src} alt="" className="is-full" />;
  return <img src={src} alt="" className="is-stamp" style={{ left: `${14 + ((n * 37) % 22)}%`, top: `${12 + ((n * 53) % 34)}%`, rotate: `${((n * 29) % 30) - 15}deg` }} />;
}
