"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/Words";

const tabId = () => {
  let id = sessionStorage.getItem("upstream-tab");
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 20);
    sessionStorage.setItem("upstream-tab", id);
  }
  return id;
};

/** Tells the server this tab is open while it's visible. Renders nothing. */
export function Heartbeat() {
  useEffect(() => {
    const id = tabId();
    const beat = () => {
      if (document.visibilityState === "visible") fetch("/api/presence", { method: "POST", body: JSON.stringify({ id }), keepalive: true }).catch(() => {});
    };
    beat();
    const t = setInterval(beat, 30_000);
    document.addEventListener("visibilitychange", beat);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", beat);
    };
  }, []);
  return null;
}

/** "N opening their passport right now": a real count, hidden until there's someone to count. */
export function LiveCount({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const t = useT();
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    const read = () =>
      fetch("/api/presence", { cache: "no-store" })
        .then((r) => r.json())
        .then((d: { count?: number }) => live && setN(d.count ?? 0))
        .catch(() => {});
    read();
    const t = setInterval(read, 30_000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, []);
  if (n < 1) return null;
  return (
    <p className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ${dark ? "bg-white/12 text-white" : "bg-white text-ink ring-1 ring-line"} ${className}`} aria-live="polite">
      <span className="live-dot" aria-hidden />
      {t("{n} opening their passport right now", { n: t.num(n) })}
    </p>
  );
}
