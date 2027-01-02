"use client";

import { useEffect } from "react";
import { useT } from "@/components/Words";
import { setDark, useDark } from "./dark";

/** Dark or light, for the header. With `line` it is a line of the phone menu. */
export function DarkSwitch({ className = "", line = false }: { className?: string; line?: boolean }) {
  const t = useT(), dark = useDark(), name = t("Dark mode");
  // the bar of a phone's browser has the colour of the page
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0a0c11" : "#f6f8fa");
  }, [dark]);
  return (
    <button type="button" aria-pressed={dark} aria-label={name} title={line ? undefined : name} onClick={() => setDark(!dark)} className={`cursor-pointer ${className}`}>
      <svg viewBox="0 0 24 24" className="size-[21px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {dark ? <path d="M12 7.500a4.500 4.500 0 100 9 4.500 4.500 0 000-9zM12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400" /> : <path d="M20.500 14.500A8.800 8.800 0 019.500 3.500a8.800 8.800 0 1011 11z" />}
      </svg>
      {line && name}
    </button>
  );
}
