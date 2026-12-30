import "server-only";
import { notFound } from "next/navigation";
import { EN, isLang, LANG_LIST, speak, type Dict, type Lang, type T } from "../lang";
import { de } from "./de";
import { es } from "./es";
import { fr } from "./fr";

/** `ui` is sent to the browser. `guide` holds the long written pages, which only the server needs. */
export type Words = { ui: Dict; guide: Dict };
export const WORDS: Record<Exclude<Lang, "en">, Words> = { es, de, fr };

const say: Partial<Record<Lang, T>> = { en: EN };
const inWords = (lang: Exclude<Lang, "en">) => speak(lang, { ...WORDS[lang].ui, ...WORDS[lang].guide });

export const everyLang = () => LANG_LIST.map((lang) => ({ lang }));

/** How a page under app/[lang] speaks. Anything there that isn't a language doesn't exist. */
export async function pageT(params: Promise<{ lang: string }>): Promise<T> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (say[lang] ??= lang === "en" ? EN : inWords(lang));
}
