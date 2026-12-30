"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { EN, speak, type Dict, type Lang, type T } from "@/lib/lang";

const Speaks = createContext<T>(EN);
/** The page's language, for anything that runs in the browser. On the server a page gets it from pageT(). */
export const useT = () => useContext(Speaks);

export function Words({ lang, words, children }: { lang: Lang; words: Dict; children: ReactNode }) {
  const t = useMemo(() => speak(lang, words), [lang, words]);
  return <Speaks value={t}>{children}</Speaks>;
}

/** For what is only in English, like Travel Back. Its links still lead back to the reader's language. */
export function InEnglish({ children }: { children: ReactNode }) {
  const { at } = useT(), t = useMemo(() => speak("en", {}, at), [at]);
  return <Speaks value={t}>{children}</Speaks>;
}
