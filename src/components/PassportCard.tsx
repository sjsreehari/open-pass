"use client";

import { useRef } from "react";
import { mrzLines, passportNumber } from "@/lib/mrz";

type Props = {
  login: string;
  name: string | null;
  avatarUrl: string;
  memberSince: string;
  merges: number;
  stamps: number;
  orgs: number;
  since: string | null;
  className?: string;
};

const fmt = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
    : "Not yet";

function Field({ label, value, wide }: { label: string; value: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <div className="text-[9px] leading-none text-ink-soft/80 sm:text-[10px]">{label}</div>
      <div className="mt-1 truncate text-[13px] leading-tight font-semibold text-ink sm:text-[15px]">{value}</div>
    </div>
  );
}

export function PassportCard(p: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [l1, l2] = mrzLines({ login: p.login, name: p.name, merges: p.merges, stamps: p.stamps, since: p.since });

  function onMove(e: React.PointerEvent) {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--angle", `${x * 220}`);
    el.style.transform = `perspective(1100px) rotateY(${(x - 0.5) * 12}deg) rotateX(${(0.5 - y) * 9}deg)`;
  }
  function onLeave() {
    const el = ref.current;
    if (el) el.style.transform = "";
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative isolate aspect-[1.42] w-full overflow-hidden rounded-[18px] bg-[#f4f3ec] shadow-[0_1px_0_#fff_inset,0_30px_60px_-30px_rgba(20,32,74,.55),0_12px_24px_-12px_rgba(20,32,74,.35)] ring-1 ring-[#d9dbcf] transition-transform duration-300 ease-out will-change-transform ${p.className ?? ""}`}
    >
      {/* guilloché background */}
      <svg className="absolute inset-0 -z-10 h-full w-full opacity-70" viewBox="0 0 420 296" preserveAspectRatio="none" aria-hidden>
        {Array.from({ length: 22 }, (_, i) => (
          <path
            key={i}
            d={`M0 ${40 + i * 11} C 90 ${10 + i * 11}, 160 ${80 + i * 11}, 230 ${40 + i * 11} S 360 ${4 + i * 11}, 420 ${46 + i * 11}`}
            fill="none"
            stroke={i % 2 ? "#b9d6c8" : "#b7b0e2"}
            strokeWidth=".6"
          />
        ))}
        <circle cx="330" cy="120" r="70" fill="none" stroke="#b7b0e2" strokeWidth=".5" strokeDasharray="1 2" />
      </svg>

      <div className="flex h-full flex-col">
        <div className="flex items-baseline justify-between px-[5%] pt-[4%]">
          <div className="text-[11px] font-bold tracking-[0.08em] text-cover sm:text-[13px]">Passport</div>
          <div className="text-[10px] text-ink-soft sm:text-[12px]">Republic of Open Source</div>
        </div>

        <div className="flex flex-1 gap-[4%] px-[5%] pt-[3%]">
          <div className="relative w-[27%] shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.avatarUrl}
              alt=""
              className="aspect-[0.8] w-full rounded-[6px] object-cover grayscale-[35%] contrast-[1.05]"
            />
            <div className="mt-[6%] flex items-center gap-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.avatarUrl} alt="" className="aspect-square w-[34%] rounded-full object-cover opacity-30 grayscale" />
              <svg viewBox="0 0 80 24" className="w-[60%] text-cover" aria-hidden>
                <path d="M2 16c6-10 10 6 15-2s6-8 10 0 8 6 12-3 7-2 9 5 9-6 14-4 7 6 14 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          <div className="grid flex-1 grid-cols-2 content-start gap-x-4 gap-y-[7%]">
            <Field label="Name" value={p.name || p.login} wide />
            <Field label="Handle" value={`@${p.login}`} />
            <Field label="Passport no." value={<span className="mrz text-[12px] tracking-[0.08em] sm:text-[13px]">{passportNumber(p.login)}</span>} />
            <Field label="Projects stamped" value={p.stamps} />
            <Field label="Merged pull requests" value={p.merges} />
            <Field label="First merge" value={fmt(p.since)} />
            <Field label="On GitHub since" value={fmt(p.memberSince)} />
          </div>
        </div>

        <div className="mrz mt-auto bg-[#e9e9df]/80 px-[5%] py-[3%] text-[clamp(7px,1.55vw,12.5px)] leading-[1.45] text-ink/85 sm:text-[clamp(7px,1.05vw,12.5px)]">
          <div className="overflow-hidden whitespace-nowrap">{l1}</div>
          <div className="overflow-hidden whitespace-nowrap">{l2}</div>
        </div>
      </div>

      <div className="holo absolute inset-0" aria-hidden />
    </div>
  );
}
