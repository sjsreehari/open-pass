"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { inLang, LANG_LIST, LANGS, plainPath } from "@/lib/lang";
import { useT } from "./Words";

/** This page in the other languages, listed like the code lines in a passport. The browser shuts the list by itself: on Esc, or a tap outside. */
export function LangMenu({ className = "", short = false }: { className?: string; short?: boolean }) {
  const t = useT(), path = plainPath(usePathname() ?? "/"), language = t("Language");
  return (
    <>
      <button type="button" popoverTarget="languages" aria-label={`${language}: ${LANGS[t.lang]}`} title={language} className={`lang-btn ${className}`}>
        <svg viewBox="0 0 24 24" className="size-[21px]" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden><path d="M12 2.500a9.500 9.500 0 100 19 9.500 9.500 0 000-19zM2.500 12h19M12 2.500c-6 6-6 13 0 19 6-6 6-13 0-19" /></svg>
        {!short && <span className="hidden lg:inline">{LANGS[t.lang]}</span>}
      </button>
      <ul id="languages" popover="auto" aria-label={language} className="lang-menu">
        {LANG_LIST.map((l) => (
          <li key={l}><NextLink href={inLang(l, path)} lang={l} hrefLang={l} aria-current={l === t.lang ? "page" : undefined}>{LANGS[l]}<i aria-hidden>{`<<<${l}`}</i></NextLink></li>
        ))}
      </ul>
    </>
  );
}
