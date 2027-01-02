"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { inLang, LANG_LIST, LANGS, plainPath } from "@/lib/lang";
import { useT } from "./Words";

const globe = <svg viewBox="0 0 24 24" className="size-[21px]" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden><path d="M12 2.500a9.500 9.500 0 100 19 9.500 9.500 0 000-19zM2.500 12h19M12 2.500c-6 6-6 13 0 19 6-6 6-13 0-19" /></svg>;

/** This page in every language, listed like the code lines in a passport. */
function Languages({ className, onPick }: { className?: string; onPick?: () => void }) {
  const t = useT(), path = plainPath(usePathname() ?? "/");
  return LANG_LIST.map((l) => (
    <li key={l}><NextLink href={inLang(l, path)} lang={l} hrefLang={l} aria-current={l === t.lang ? "page" : undefined} onClick={onPick} className={className}>{LANGS[l]}<i aria-hidden className="font-mono text-sm uppercase not-italic opacity-60">{`<<<${l}`}</i></NextLink></li>
  ));
}

/** For the wide header. The browser shuts the list by itself: on Esc, or a tap outside. */
export function LangMenu({ className = "" }: { className?: string }) {
  const t = useT(), language = t("Language");
  return (
    <>
      <button type="button" popoverTarget="languages" aria-label={`${language}: ${LANGS[t.lang]}`} title={language} className={`lang-btn ${className}`}>{globe}{LANGS[t.lang]}</button>
      <ul id="languages" popover="auto" aria-label={language} className="lang-menu"><Languages /></ul>
    </>
  );
}

/** For the phone menu: one of its lines, which folds open. */
export function LangFold({ light, onPick }: { light: boolean; onPick: () => void }) {
  const t = useT(), row = "flex items-center rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-ink/5 focus-visible:outline-offset-[-2px]";
  return (
    <details className="group">
      <summary className={`${row} cursor-pointer list-none gap-2 [&::-webkit-details-marker]:hidden`}>
        {globe}{t("Language")}
        <span className="ml-auto pl-3 font-normal">{LANGS[t.lang]}</span>
        <svg viewBox="0 0 24 24" className="size-4 transition group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m5 9 7 7 7-7" /></svg>
      </summary>
      <ul><Languages onPick={onPick} className={`${row} justify-between pl-10 ${light ? "aria-[current]:text-[#a571ff]" : "aria-[current]:text-accent"}`} /></ul>
    </details>
  );
}
