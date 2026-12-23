"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { still } from "./travel/still";

// Pulling past the end of a page. It has to be meant: reaching the bottom at
// speed does nothing, and a pull that stops early falls back.

const WHEEL = 950; // how far a wheel has to be turned
const QUICKEST = 1000; // and the least time it can take, in ms
const PATIENCE = 420; // how long it waits before falling back

const atEnd = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

/** Lifts the corner of `foot` as someone pulls, and calls `reach` when it is all the way up. Returns a way to lift it without pulling. */
export function usePull(foot: RefObject<HTMLElement | null>, paused: boolean, prepare: () => void, reach: () => void) {
  const act = useRef({ prepare, reach });
  const pull = useRef({ to: 0, at: 0, last: 0, held: false, raf: 0, wake: () => {} });
  useEffect(() => { act.current = { prepare, reach }; });

  useEffect(() => {
    const el = foot.current, s = pull.current;
    if (!el || paused) return;
    let before = 0, wheeled = 0, ready = false, asked = false;
    const show = () => {
      const most = Math.min(el.offsetWidth, el.offsetHeight) * 0.94;
      el.style.setProperty("--lift", `${(s.at * most).toFixed(1)}px`);
      el.toggleAttribute("data-lifted", s.at > 0.004);
    };
    const frame = (now: number) => {
      const dt = Math.min(50, now - (before || now));
      before = now;
      if (!s.held && s.to < 1 && now - s.last > PATIENCE) s.to = Math.max(0, s.to - dt / 420);
      s.at += (s.to - s.at) * (1 - Math.exp(-dt / 70));
      if (s.to >= 1 && s.at > 0.97) {
        s.raf = 0;
        return act.current.reach();
      }
      if (!s.to && s.at < 0.004) s.at = 0;
      show();
      s.raf = s.at || s.to ? requestAnimationFrame(frame) : 0;
    };
    s.wake = () => {
      if (!asked) act.current.prepare();
      asked = true;
      if (!s.raf) { before = 0; s.raf = requestAnimationFrame(frame); }
    };

    const wheel = (e: WheelEvent) => {
      const now = performance.now(), gap = now - wheeled;
      wheeled = now;
      if (e.ctrlKey || document.querySelector("dialog[open]")) return;
      if (e.deltaY <= 0 || !atEnd()) {
        ready = false;
        if (s.to < 1) s.to = 0;
        return;
      }
      // the scroll that got here has to end first; what a trackpad coasts on doesn't count
      if (gap > 140) ready = true;
      if (!ready) return;
      const far = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
      s.to = Math.min(1, s.to + Math.min(far / WHEEL, Math.min(gap, 220) / QUICKEST));
      s.last = now;
      s.wake();
    };

    let from: { x: number; y: number } | null = null;
    const down = (e: TouchEvent) => { from = e.touches.length === 1 && atEnd() ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; };
    const move = (e: TouchEvent) => {
      if (!from || e.touches.length !== 1) return;
      const up = from.y - e.touches[0].clientY;
      if (!s.held && (up < 8 || up < Math.abs(from.x - e.touches[0].clientX))) return;
      if (e.cancelable) e.preventDefault(); // instead of the browser's own stretch
      s.held = true;
      s.to = Math.min(1, Math.max(0, up - 8) / (window.innerHeight * 0.4));
      s.wake();
    };
    const up = () => { from = null; s.held = false; };

    window.addEventListener("wheel", wheel, { passive: true });
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", up);
    el.addEventListener("touchcancel", up);
    return () => {
      window.removeEventListener("wheel", wheel);
      el.removeEventListener("touchstart", down);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", up);
      el.removeEventListener("touchcancel", up);
      cancelAnimationFrame(s.raf);
      // it lies flat again by the time anyone is back
      Object.assign(s, { to: 0, at: 0, raf: 0, held: false });
      show();
    };
  }, [foot, paused]);

  return useCallback(() => {
    const s = pull.current;
    if (still()) return act.current.reach();
    s.to = 1;
    s.wake();
  }, []);
}
