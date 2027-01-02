// Languages. English is written where it is used, inside t("…"), and the other
// languages are looked up by it in src/lib/words. A phrase nobody has translated
// yet simply stays English. Pure, so the server and the browser share it.

export const LANGS = { en: "English", es: "Español", de: "Deutsch", fr: "Français" } as const;
export type Lang = keyof typeof LANGS;
export const LANG_LIST = Object.keys(LANGS) as Lang[];
export const isLang = (s: string): s is Lang => Object.hasOwn(LANGS, s);

// ── Addresses ──
const PREFIX = new RegExp(`^/(${LANG_LIST.join("|")})(?=/|$)`);
/** Files that are the same for everyone. */
const FILES = /^\/(llms|\.well-known\/|credential\/)/;

/** One of our addresses in a language: /es/verify. English keeps the addresses it always had. */
export const inLang = (lang: Lang, path: string) => (lang === "en" || !path.startsWith("/") || FILES.test(path) ? path : `/${lang}${path === "/" ? "" : path}`);
/** The same address without its language, whether the browser gives it or a rewrite does: see next.config.ts. */
export const plainPath = (path: string) => path.replace(PREFIX, "").replace(/^\/(u\/|%40)/, "/@") || "/";

// ── Words ──
/** "a, b and c" */
export const listing = (items: string[]) => (items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
/** Marks English that sits in a list at the top of a file. It is translated where it is shown. */
export const msg = (english: string) => english;

export type Dict = Record<string, string>;
export type Gaps = Record<string, string | number>;

/**
 * Says things in one language. `t("See their {year}", { year: 2026 })` fills a gap,
 * `t.n(3, "{n} merge", "{n} merges")` counts, and `t("Open^gate")` tells apart
 * two uses of the same English word: what follows the ^ is never shown.
 * `at` is the language of the addresses, for pages that are only in English.
 */
export function speak(lang: Lang, words: Dict = {}, at = lang) {
  const days = lang === "en" ? "en-GB" : lang;
  const num = (n: number) => n.toLocaleString(lang === "en" ? "en-US" : lang);
  const date = (iso: string | number, how: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleDateString(days, { timeZone: "UTC", ...how });
  const t = (text: string, gaps: Gaps = {}) =>
    // names people chose pass through here too, so look only at our own words
    (Object.hasOwn(words, text) ? words[text] : text.replace(/\^\w+$/, "")).replace(/\{(\w+)\}/g, (gap, name) => (Object.hasOwn(gaps, name) ? String(gaps[name]) : gap));
  return Object.assign(t, {
    lang,
    at,
    num,
    n: (n: number, one: string, more: string, gaps?: Gaps) => t(n === 1 ? one : more, { n: num(n), ...gaps }),
    /** "a, b and c" */
    list: (items: string[]) => (lang === "en" ? listing(items) : new Intl.ListFormat(lang).format(items)),
    /** 9 Feb 2024 */
    day: (iso: string) => date(iso, { day: "numeric", month: "short", year: "numeric" }),
    /** 9 February */
    dayMonth: (iso: string) => date(iso, { day: "numeric", month: "long" }),
    /** "2 hours ago", from a number of minutes */
    ago: (minutes: number) => {
      const [n, unit] = minutes < 60 ? [minutes, "minute" as const] : minutes < 1440 ? [minutes / 60, "hour" as const] : [minutes / 1440, "day" as const];
      return new Intl.RelativeTimeFormat(lang).format(-Math.floor(n), unit);
    },
    /** 0 is January */
    month: (m: number) => date(Date.UTC(2026, m, 1), { month: "long" }),
  });
}
export type T = ReturnType<typeof speak>;
/** For pictures, README code and proofs, which are English for everyone. */
export const EN = speak("en");

export const upper = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
/** Not in German, where a noun keeps its capital. */
export const lower = (s: string, lang: Lang = "en") => (lang === "de" ? s : s.toLowerCase());
