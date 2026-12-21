"use client";

import { useRef } from "react";

export type PlacedStamp = {
  html: string;
  x: number; // % of page
  y: number;
  w: number;
  delay?: number;
  tier: string;
  href?: string;
  label?: string;
};

export type DataPageProps = {
  avatar: string | null;
  onAvatarError?: () => void;
  fields: { label: string; value: string; mono?: boolean }[];
  footFields: { label: string; value: string; mono?: boolean }[];
  signed: boolean;
  mrz: [string, string];
};

/** An open passport: data page on the left, a visa page on the right. */
export function Booklet({ data, stamps, page = 7 }: { data: DataPageProps; stamps: PlacedStamp[]; page?: number }) {
  const book = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent) {
    const el = book.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--angle", `${(x * 200).toFixed(0)}`);
    el.style.setProperty("--ry", `${((x - 0.5) * 6).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(14 + (0.5 - y) * 5).toFixed(2)}deg`);
  }

  return (
    <div className="relative mx-auto w-full max-w-[680px] [perspective:1600px]" onPointerMove={onMove}>
      <div
        ref={book}
        className="relative [container-type:inline-size] transition-transform duration-500 ease-out"
        style={{ transform: "rotateX(var(--rx, 14deg)) rotateY(var(--ry, 0deg)) rotateZ(-3deg)" }}
      >
        <div className="cover-leather absolute -inset-[1.6cqw] rounded-[2.4cqw] shadow-[0_50px_70px_-40px_rgba(13,22,54,.75),0_20px_30px_-20px_rgba(13,22,54,.5)]" />
        <div className="relative grid grid-cols-2 overflow-hidden rounded-[1.4cqw]">
          <DataPage {...data} />
          <div className="relative aspect-[0.71] overflow-hidden bg-[#f1f1ea]">
            <VisaPageArt page={page} />
            {stamps.map((s, i) => (
              <StampSlot key={i} s={s} />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[9cqw] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgba(30,34,60,.16)_46%,rgba(30,34,60,.28)_50%,rgba(30,34,60,.12)_54%,transparent)]" />
          <div className="pointer-events-none absolute inset-y-[2cqw] left-1/2 w-px -translate-x-1/2 border-l border-dashed border-[#9aa0b8]/60" />
        </div>
      </div>
    </div>
  );
}

export function StampSlot({ s }: { s: PlacedStamp }) {
  const style = { left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, "--d": `${s.delay ?? 0}s` } as React.CSSProperties;
  const cls = `${s.delay !== undefined ? "slam" : ""} absolute ${s.tier === "citizen" ? "" : "mix-blend-multiply"}`;
  if (s.href) {
    return (
      <a href={s.href} aria-label={s.label} className={`${cls} stamp-link`} style={style}>
        <span className="block" dangerouslySetInnerHTML={{ __html: s.html }} />
      </a>
    );
  }
  return <div className={cls} style={style} dangerouslySetInnerHTML={{ __html: s.html }} />;
}

export function VisaPageArt({ page }: { page: number }) {
  return (
    <>
      <Guilloche faint />
      <svg viewBox="0 0 32 32" className="absolute top-1/2 left-1/2 w-[44%] -translate-x-1/2 -translate-y-1/2 text-[#d9dbe8]" aria-hidden>
        <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1" />
        <path d="M16 23V9m0 0l-5.5 5.5M16 9l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="absolute right-[6%] bottom-[4%] text-[clamp(9px,3%,14px)] font-semibold text-ink-soft/60">{page}</span>
      <span className="absolute top-[5%] left-[7%] text-[clamp(8px,2.6%,12px)] tracking-[0.2em] text-ink-soft/50">VISAS</span>
    </>
  );
}

export function DataPage({ avatar, onAvatarError, fields, footFields, signed, mrz }: DataPageProps) {
  return (
    <div className="relative aspect-[0.71] overflow-hidden bg-[#f3f2eb]">
      <Guilloche />
      <div className="relative flex h-full flex-col p-[4.2cqw] pb-0">
        <div className="flex items-baseline justify-between">
          <span className="text-[2.1cqw] font-extrabold tracking-[0.12em] text-cover">PASSPORT</span>
          <span className="text-[1.5cqw] text-ink-soft">Republic of Open Source</span>
        </div>
        <div className="mt-[3cqw] flex gap-[2.6cqw]">
          <div className="relative aspect-[0.78] w-[15cqw] shrink-0 overflow-hidden rounded-[0.8cqw] bg-[#dfe1d8]">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={avatar} src={avatar} alt="" className="photo-in h-full w-full object-cover grayscale-[30%]" onError={onAvatarError} />
            ) : (
              <svg viewBox="0 0 60 77" className="h-full w-full text-[#bfc3b6]" aria-hidden>
                <circle cx="30" cy="30" r="12" fill="currentColor" />
                <path d="M8 77c0-15 10-24 22-24s22 9 22 24z" fill="currentColor" />
              </svg>
            )}
          </div>
          <dl className="grid min-w-0 flex-1 content-start gap-y-[1.9cqw]">
            {fields.map((f) => (
              <DataField key={f.label} {...f} />
            ))}
          </dl>
        </div>
        <dl className="mt-[2.6cqw] grid grid-cols-2 gap-x-[2cqw] gap-y-[1.9cqw]">
          {footFields.map((f) => (
            <DataField key={f.label} {...f} />
          ))}
        </dl>
        <svg viewBox="0 0 90 22" className="mt-[2cqw] w-[16cqw] text-cover/80" aria-hidden>
          <path
            d="M2 15c5-9 9 5 13-2s5-8 9 0 7 5 11-3 6-2 8 4 8-5 13-3 6 5 12 0 7-4 9 1"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            className={signed ? "sign" : "opacity-0"}
          />
        </svg>
        <div className="mrz mt-auto -mx-[4.2cqw] bg-[#e7e7dc]/85 px-[3.2cqw] py-[1.8cqw] text-[1.62cqw] leading-[1.5] tracking-[0.12em] text-ink/80">
          <div className="overflow-hidden whitespace-nowrap">{mrz[0]}</div>
          <div className="overflow-hidden whitespace-nowrap">{mrz[1]}</div>
        </div>
      </div>
      <div className="holo absolute inset-0" aria-hidden />
    </div>
  );
}

function DataField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[1.3cqw] leading-none text-ink-soft/80">{label}</dt>
      <dd
        className={`mt-[0.6cqw] h-[2.6cqw] truncate border-b border-dotted border-[#b9bcb0] text-[2.05cqw] leading-tight font-semibold text-ink ${mono ? "mrz tracking-[0.06em]" : ""}`}
      >
        <span key={value} className={value ? "type-in inline-block" : ""}>
          {value}
        </span>
      </dd>
    </div>
  );
}

export function Guilloche({ faint }: { faint?: boolean }) {
  return (
    <svg className={`absolute inset-0 h-full w-full ${faint ? "opacity-50" : "opacity-80"}`} viewBox="0 0 200 282" preserveAspectRatio="none" aria-hidden>
      {Array.from({ length: 30 }, (_, i) => (
        <path
          key={i}
          d={`M-10 ${12 + i * 9.4} C 40 ${i * 9.4 - 6}, 80 ${30 + i * 9.4}, 120 ${12 + i * 9.4} S 180 ${i * 9.4 - 8}, 210 ${16 + i * 9.4}`}
          fill="none"
          stroke={i % 2 ? "#b9d6c8" : "#c3bdea"}
          strokeWidth=".45"
        />
      ))}
    </svg>
  );
}
