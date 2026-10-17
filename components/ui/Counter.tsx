"use client";

import React, { useState, useEffect, useRef } from "react";

export interface CounterProps {
  target: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  label?: string;
  className?: string;
  formatter?: (value: number) => string;
}

export const Counter: React.FC<CounterProps> = ({
  target,
  duration = 1400,
  prefix = "",
  suffix = "",
  label,
  className = "",
  formatter,
}) => {
  const [current, setCurrent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    // Respect prefers-reduced-motion
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setCurrent(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry && entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;

          const startTime = performance.now();
          const step = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const nextValue = Math.floor(easeOut * target);

            setCurrent(nextValue);

            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              setCurrent(target);
            }
          };

          requestAnimationFrame(step);
        }
      },
      { threshold: 0.2 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [target, duration]);

  const displayValue = formatter ? formatter(current) : current.toLocaleString();

  return (
    <div ref={containerRef} className={`flex flex-col select-none ${className}`}>
      <span className="font-display text-3xl sm:text-5xl font-extrabold text-ink dark:text-paper tracking-tight">
        {prefix}
        {displayValue}
        {suffix}
      </span>
      {label && (
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink/75 dark:text-paper/75 mt-1">
          {label}
        </span>
      )}
    </div>
  );
};

export default Counter;
