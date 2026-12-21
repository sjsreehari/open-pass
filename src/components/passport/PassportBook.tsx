"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DataPage, VisaPageArt, Guilloche, type DataPageProps, type PlacedStamp } from "./Booklet";

type Props = {
  login: string;
  holder: string;
  data: DataPageProps;
  visaPages: PlacedStamp[][];
  autoOpen?: boolean;
};

type Face = { key: string; node: (seen: boolean) => React.ReactNode; side: "front" | "back" };

/**
 * A passport you can page through. Each leaf is a sheet with a front and a
 * back; turning a leaf rotates it 180° around the spine.
 */
export function PassportBook({ login, holder, data, visaPages, autoOpen = true }: Props) {
  // Visa pages always come in spreads; pad to an even count, minimum two
  const visas = visaPages.length ? [...visaPages] : [[]];
  if (visas.length % 2) visas.push([]);

  const faces: Omit<Face, "side">[] = [
    { key: "cover", node: () => <Cover login={login} holder={holder} /> },
    { key: "inside", node: () => <InsideCover login={login} /> },
    { key: "data", node: () => <DataPage {...data} /> },
    ...visas.map((stamps, i) => ({
      key: `visa${i}`,
      node: (seen: boolean) => <VisaFace stamps={stamps} page={i + 1} seen={seen} />,
    })),
    { key: "notes", node: () => <NotesPage /> },
    { key: "endpaper", node: () => <Endpaper /> },
    { key: "back", node: () => <BackCover /> },
  ];
  const leaves: { front: Omit<Face, "side">; back: Omit<Face, "side"> }[] = [];
  for (let i = 0; i < faces.length; i += 2) leaves.push({ front: faces[i], back: faces[i + 1] });
  const L = leaves.length;

  const [turned, setTurned] = useState(0);
  const [moving, setMoving] = useState<number | null>(null);
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => {
      setTurned((cur) => {
        const n = Math.max(0, Math.min(L, next));
        if (n === cur) return cur;
        setMoving(n > cur ? cur : n);
        return n;
      });
    },
    [L],
  );

  // Faces visible in the current spread get "seen", which strikes their stamps
  useEffect(() => {
    const vis = [leaves[turned - 1]?.back?.key, leaves[turned]?.front?.key].filter(Boolean) as string[];
    const id = setTimeout(() => {
      setSeen((s) => {
        if (vis.every((k) => s.has(k))) return s;
        const n = new Set(s);
        vis.forEach((k) => n.add(k));
        return n;
      });
      setMoving(null);
    }, 520);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turned]);

  useEffect(() => {
    if (!autoOpen) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => go(1), reduce ? 0 : 900);
    return () => clearTimeout(id);
  }, [autoOpen, go]);

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") go(turned + 1);
    if (e.key === "ArrowLeft") go(turned - 1);
  }

  const shift = turned === 0 ? "-25%" : turned === L ? "25%" : "0%";
  const spread = turned === 0 ? "Cover" : turned === L ? "Back cover" : `Spread ${turned} of ${L - 1}`;

  return (
    <div className="mx-auto w-full max-w-[760px]">
      <div
        ref={root}
        tabIndex={0}
        role="group"
        aria-roledescription="book"
        aria-label={`@${login}'s passport. Use the arrow keys to turn pages.`}
        onKeyDown={onKey}
        onPointerDown={(e) => (touch.current = e.clientX)}
        onPointerUp={(e) => {
          if (touch.current === null) return;
          const dx = e.clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 40) go(turned + (dx < 0 ? 1 : -1));
        }}
        className="book-stage relative aspect-[1.42] w-full [perspective:2400px] [container-type:inline-size] focus-visible:outline-offset-8"
      >
        <div className="book absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(.3,.7,.2,1)]" style={{ transform: `translateX(${shift})` }}>
          {/* the open cover, visible around the pages */}
          <div
            className="cover-leather absolute -inset-y-[1.5cqw] -inset-x-[1.5cqw] rounded-[2.2cqw] shadow-[0_40px_60px_-36px_rgba(13,22,54,.8)] transition-opacity duration-500"
            style={{ opacity: turned > 0 && turned < L ? 1 : 0 }}
          >
            <div className="leather-grain absolute inset-0 rounded-[2.2cqw] opacity-60" />
          </div>
          {/* thickness of the remaining pages */}
          <div
            className="absolute top-[1%] bottom-[1%] left-1/2 w-1/2 rounded-r-[1.6cqw] bg-[#e9e8df] shadow-[1px_0_0_#d4d3c8,2px_0_0_#efeee6,3px_0_0_#d4d3c8,4px_0_0_#eceae2,0_30px_40px_-24px_rgba(13,22,54,.6)] transition-opacity duration-300"
            style={{ opacity: turned > 0 && turned < L ? 1 : 0 }}
          />
          <div
            className="absolute top-[1%] bottom-[1%] left-0 w-1/2 rounded-l-[1.6cqw] bg-[#e9e8df] shadow-[-1px_0_0_#d4d3c8,-2px_0_0_#efeee6,-3px_0_0_#d4d3c8,0_30px_40px_-24px_rgba(13,22,54,.6)] transition-opacity duration-300"
            style={{ opacity: turned > 1 && turned < L ? 1 : 0 }}
          />
          {leaves.map((leaf, i) => {
            const isTurned = i < turned;
            const z = moving === i ? 100 : isTurned ? i + 1 : L - i;
            return (
              <div
                key={leaf.front.key}
                className="leaf absolute top-0 left-1/2 h-full w-1/2 origin-left [transform-style:preserve-3d]"
                style={{
                  transform: `rotateY(${isTurned ? -180 : 0}deg)`,
                  zIndex: z,
                  transition: "transform 1s cubic-bezier(.45,.05,.25,1)",
                }}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  onClick={() => go(i + 1)}
                  className={`face face-front absolute inset-0 overflow-hidden text-left [backface-visibility:hidden] ${i === 0 ? "rounded-[1.6cqw]" : "rounded-r-[1.2cqw]"} ${seen.has(leaf.front.key) ? "seen" : ""}`}
                >
                  {leaf.front.node(seen.has(leaf.front.key))}
                  <span className="spine-shade pointer-events-none absolute inset-y-0 left-0 w-[14%] bg-[linear-gradient(90deg,rgba(25,30,55,.22),rgba(25,30,55,.06)_45%,transparent)]" />
                </button>
                {leaf.back && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    onClick={() => go(i)}
                    className={`face face-back absolute inset-0 overflow-hidden text-left [backface-visibility:hidden] [transform:rotateY(180deg)] ${i === L - 1 ? "rounded-[1.6cqw]" : "rounded-l-[1.2cqw]"} ${seen.has(leaf.back.key) ? "seen" : ""}`}
                  >
                    {leaf.back.node(seen.has(leaf.back.key))}
                    <span className="spine-shade pointer-events-none absolute inset-y-0 right-0 w-[14%] bg-[linear-gradient(270deg,rgba(25,30,55,.22),rgba(25,30,55,.06)_45%,transparent)]" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-center gap-3">
        <button type="button" onClick={() => go(turned - 1)} disabled={turned === 0} className="page-btn" aria-label="Previous page">
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <span className="min-w-28 text-center text-sm font-semibold text-ink-soft tabular-nums" aria-live="polite">
          {spread}
        </span>
        <button type="button" onClick={() => go(turned + 1)} disabled={turned === L} className="page-btn" aria-label="Next page">
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function VisaFace({ stamps, page, seen }: { stamps: PlacedStamp[]; page: number; seen: boolean }) {
  return (
    <div className="relative h-full w-full bg-[#f1f1ea]">
      <VisaPageArt page={page} />
      {stamps.map((s, i) => {
        const style = { left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, "--d": `${0.15 + i * 0.38}s` } as React.CSSProperties;
        const cls = `ink-in absolute ${seen ? "struck" : ""} ${s.tier === "citizen" ? "" : "mix-blend-multiply"}`;
        return s.href ? (
          <a
            key={i}
            href={s.href}
            aria-label={s.label}
            onClick={(e) => e.stopPropagation()}
            className={`${cls} stamp-link`}
            style={style}
            dangerouslySetInnerHTML={{ __html: s.html }}
          />
        ) : (
          <div key={i} className={cls} style={style} dangerouslySetInnerHTML={{ __html: s.html }} />
        );
      })}
      {stamps.length === 0 && (
        <p className="absolute inset-x-[12%] bottom-[16%] text-center text-[1.6cqw] leading-snug text-ink-soft/70">
          This page is waiting for your next merge.
        </p>
      )}
    </div>
  );
}

function Cover({ login, holder }: { login: string; holder: string }) {
  return (
    <div className="cover-leather relative flex h-full w-full flex-col items-center justify-between py-[9%] text-center">
      <div className="leather-grain absolute inset-0 opacity-60" aria-hidden />
      <div className="relative">
        <p className="foil text-[3.1cqw] font-extrabold tracking-[0.32em]">PASSPORT</p>
        <p className="foil mt-[1.4cqw] text-[1.55cqw] font-semibold tracking-[0.28em]">REPUBLIC OF OPEN SOURCE</p>
      </div>
      <svg viewBox="0 0 120 120" className="relative w-[46%] drop-shadow-[0_1px_0_rgba(0,0,0,.4)]" aria-hidden>
        <defs>
          <linearGradient id="foilG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8a6a1e" />
            <stop offset=".35" stopColor="#f1d985" />
            <stop offset=".55" stopColor="#b48a2c" />
            <stop offset=".8" stopColor="#f7e3a0" />
            <stop offset="1" stopColor="#7d5c15" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#foilG)">
          <circle cx="60" cy="60" r="54" strokeWidth="2.6" />
          <circle cx="60" cy="60" r="47" strokeWidth=".9" strokeDasharray=".1 3.2" strokeLinecap="round" />
          <circle cx="60" cy="60" r="40" strokeWidth="1.2" />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            return <path key={i} d={`M${60 + 41 * Math.cos(a)} ${60 + 41 * Math.sin(a)}L${60 + 46 * Math.cos(a)} ${60 + 46 * Math.sin(a)}`} strokeWidth="1" />;
          })}
          <circle cx="47" cy="40" r="6" strokeWidth="3.4" />
          <circle cx="47" cy="80" r="6" strokeWidth="3.4" />
          <circle cx="74" cy="60" r="6" strokeWidth="3.4" />
          <path d="M47 46v28M47 46c0 12 10 14 21 14" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      </svg>
      <div className="relative flex flex-col items-center gap-[1.4cqw]">
        {/* biometric chip symbol, as on real e-passports */}
        <svg viewBox="0 0 40 26" className="w-[7cqw]" aria-hidden>
          <g fill="none" stroke="url(#foilG)" strokeWidth="1.8">
            <rect x="2" y="2" width="36" height="22" rx="3" />
            <circle cx="20" cy="13" r="5" />
            <path d="M2 13h13M25 13h13" />
          </g>
        </svg>
        <p className="emboss text-[1.5cqw] font-semibold tracking-[0.2em]">@{login.toUpperCase()}</p>
      </div>
    </div>
  );
}

function InsideCover({ login }: { login: string }) {
  return (
    <div className="relative h-full w-full bg-[#e7ecf3]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 282" preserveAspectRatio="none" aria-hidden>
        {Array.from({ length: 60 }, (_, i) => (
          <path key={i} d={`M-10 ${i * 5} Q 50 ${i * 5 - 14}, 100 ${i * 5} T 210 ${i * 5}`} fill="none" stroke={i % 3 ? "#c4cde3" : "#b7c9d8"} strokeWidth=".5" />
        ))}
      </svg>
      <div className="absolute inset-x-[10%] top-[16%] rounded-[1cqw] bg-[#f6f7fa]/85 p-[4cqw] text-[1.55cqw] leading-relaxed text-ink-soft shadow-sm">
        <p className="font-semibold text-cover">To whom it may concern</p>
        <p className="mt-[1.6cqw]">
          The bearer of this passport, <span className="font-semibold text-ink">@{login}</span>, has had code merged into every
          project stamped within.
        </p>
        <p className="mt-[1.6cqw]">Each stamp is signed and can be checked against GitHub by anyone, at any time.</p>
      </div>
    </div>
  );
}

function NotesPage() {
  return (
    <div className="relative h-full w-full bg-[#f1f1ea]">
      <Guilloche faint />
      <p className="absolute top-[7%] left-[8%] text-[1.4cqw] tracking-[0.2em] text-ink-soft/60">NOTES</p>
      <div className="absolute inset-x-[8%] top-[14%] space-y-[4.2cqw]">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="border-b border-[#cfd1c5]" />
        ))}
      </div>
    </div>
  );
}

function Endpaper() {
  return (
    <div className="relative h-full w-full bg-[#e7ecf3]">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 282" preserveAspectRatio="none" aria-hidden>
        {Array.from({ length: 60 }, (_, i) => (
          <path key={i} d={`M-10 ${i * 5} Q 50 ${i * 5 + 14}, 100 ${i * 5} T 210 ${i * 5}`} fill="none" stroke={i % 3 ? "#c4cde3" : "#b7c9d8"} strokeWidth=".5" />
        ))}
      </svg>
    </div>
  );
}

function BackCover() {
  return (
    <div className="cover-leather relative flex h-full w-full items-end justify-center pb-[10%]">
      <div className="leather-grain absolute inset-0 opacity-60" aria-hidden />
      <p className="emboss relative text-[1.3cqw] tracking-[0.2em]">EVERY STAMP IS VERIFIABLE</p>
    </div>
  );
}
