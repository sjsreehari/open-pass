"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Holds its `.strike` and `.sheen` children back until they scroll into view. Without JS they simply show. */
export function InView({ children, ...rest }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || still() || el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.view = "wait";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.view = "in";
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.view;
    };
  }, []);
  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}

/** Feeds the pointer to CSS as --px and --py, from -1 to 1, so things inside can lean towards the light. */
export function Lean({ children, ...rest }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || still() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--px", x.toFixed(3));
        el.style.setProperty("--py", y.toFixed(3));
      });
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const leave = () => set(0, 0);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}

const never = () => () => {};

/** Strikes only when the page is opened directly, as from a README. Inside the site the stamp glides here instead. */
export function StrikeOnArrival({ children }: { children: ReactNode }) {
  const hydrating = useSyncExternalStore(never, () => false, () => true);
  const [direct] = useState(hydrating);
  return <div className={direct ? "strike [--d:.15s]" : ""}>{children}</div>;
}
