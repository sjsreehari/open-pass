"use client";

import { useEffect, useRef, useState } from "react";

// A split-flap arrivals board. Example rows only (fictional people and projects).
type Row = { time: string; from: string; to: string; flight: string; status: string; tone: "go" | "gold" | "aurora" };

const ROWS: Row[] = [
  { time: "09:14", from: "@MIRA", to: "TIDEWATER/TIDE", flight: "PR 4410", status: "VISA", tone: "go" },
  { time: "09:20", from: "@KOFI", to: "ORBITAL-LABS/DECK", flight: "PR 1187", status: "ENTRY", tone: "go" },
  { time: "09:31", from: "@ANA-LU", to: "QUILL-JS/QUILL", flight: "PR 2231", status: "RESIDENT", tone: "gold" },
  { time: "09:42", from: "@TOMAS", to: "LUMEN-ORG/LUMEN", flight: "PR 902", status: "CITIZEN", tone: "aurora" },
  { time: "09:55", from: "@YUKI", to: "FERRO/FERRO-DB", flight: "PR 77", status: "ENTRY", tone: "go" },
  { time: "10:03", from: "@DEV-ADA", to: "PIXELMILL/PM", flight: "PR 3120", status: "VISA", tone: "go" },
  { time: "10:12", from: "@NOOR", to: "HARBOR/CLI", flight: "PR 640", status: "RESIDENT", tone: "gold" },
];
const COLS = [
  { key: "time", label: "Time", w: 5 },
  { key: "from", label: "From", w: 8 },
  { key: "to", label: "Into project", w: 17 },
  { key: "flight", label: "Flight", w: 7 },
  { key: "status", label: "Stamp", w: 8 },
] as const;
const CHARS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@/-:.";
const VISIBLE = 5;

function Flap({ ch, delay }: { ch: string; delay: number }) {
  const [shown, setShown] = useState(ch);
  const [flip, setFlip] = useState(0);
  useEffect(() => {
    if (shown === ch) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const id = requestAnimationFrame(() => setShown(ch));
      return () => cancelAnimationFrame(id);
    }
    // run through a few letters before settling, like the real mechanism
    let i = 0;
    const steps = 3 + Math.floor(Math.random() * 4);
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      i++;
      if (i >= steps) {
        setShown(ch);
        setFlip((f) => f + 1);
        return;
      }
      setShown(CHARS[Math.floor(Math.random() * CHARS.length)]);
      setFlip((f) => f + 1);
      t = setTimeout(tick, 55);
    };
    t = setTimeout(tick, delay);
    return () => clearTimeout(t);
  }, [ch, delay, shown]);
  return (
    <span className="flap" data-flip={flip % 2}>
      <span>{shown === " " ? "\u00a0" : shown}</span>
    </span>
  );
}

function Cell({ text, width, delay }: { text: string; width: number; delay: number }) {
  const padded = text.padEnd(width, " ").slice(0, width);
  return (
    <span className="flex gap-[2px]" aria-hidden>
      {[...padded].map((c, i) => (
        <Flap key={i} ch={c} delay={delay + i * 22} />
      ))}
    </span>
  );
}

export function DeparturesBoard() {
  const [offset, setOffset] = useState(0);
  const [live, setLive] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setOffset((o) => (o + 1) % ROWS.length), 4200);
    return () => clearInterval(id);
  }, [live]);

  const rows = Array.from({ length: VISIBLE }, (_, i) => ROWS[(offset + i) % ROWS.length]);
  const blank: Row = { time: "", from: "", to: "", flight: "", status: "", tone: "go" };
  const shown = live ? rows : rows.map(() => blank);

  return (
    <div ref={ref} className="board relative overflow-hidden rounded-[22px] p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 24 24" className="size-6 text-[#f5c400]" aria-hidden>
            <path fill="currentColor" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
          </svg>
          <span className="text-lg font-bold tracking-tight text-[#f5c400]">Arrivals</span>
        </div>
        <span className="text-xs text-white/45">Example board</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-separate border-spacing-y-1.5">
          <caption className="sr-only">Example arrivals: contributors whose pull requests were merged into projects</caption>
          <thead>
            <tr>
              {COLS.map((c) => (
                <th key={c.key} scope="col" className="pb-1 text-left text-[11px] font-semibold text-white/45">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i}>
                {COLS.map((c, j) => (
                  <td key={c.key} className="pr-3">
                    <span className="sr-only">{live ? r[c.key] : ""}</span>
                    <span className={c.key === "status" && live ? `tone-${r.tone}` : ""}>
                      <Cell text={r[c.key]} width={c.w} delay={i * 140 + j * 60} />
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
