"use client";

import { useEffect, useRef } from "react";
import { useT } from "@/components/Words";

/** A number that runs up to its value the first time it is seen. The page itself always holds the real number. */
export function CountUp({ to, className }: { to: number; className?: string }) {
  const t = useT();
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current, text = t.num;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let done: ReturnType<typeof setTimeout>;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      const began = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - began) / 1600);
        el.textContent = text(Math.round(to * (1 - (1 - t) ** 4)));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
      // frames stop in a hidden tab; never leave a half-way number standing
      done = setTimeout(() => {
        cancelAnimationFrame(frame);
        el.textContent = text(to);
      }, 1700);
    }, { threshold: 0.4 });
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(done);
      el.textContent = text(to);
    };
  }, [to, t]);
  return <p ref={ref} className={className} aria-label={t.num(to)}>{t.num(to)}</p>;
}
