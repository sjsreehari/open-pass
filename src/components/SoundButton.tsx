"use client";

import { pressSound, useBlocked, useSound } from "./sound";
import { useT } from "@/components/Words";

export function SoundButton({ className = "sound-btn" }: { className?: string }) {
  const t = useT();
  const on = useSound(), blocked = useBlocked();
  return (
    <button type="button" className={`${className} ${blocked ? "is-blocked" : ""}`} aria-pressed={on} aria-label={on ? t("Turn sound off") : t("Turn sound on")} title={on ? t("Sound on") : t("Sound off")} onClick={pressSound}>
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d={on ? "M15.500 9a4.200 4.200 0 010 6M18 6.500a8 8 0 010 11" : "M16 9.500l5 5M21 9.500l-5 5"} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {blocked && <span className="sound-hint" aria-hidden>{t("Tap for sound")}</span>}
    </button>
  );
}
