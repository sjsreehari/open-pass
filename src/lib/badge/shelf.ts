import { ART } from "../config";
import type { Badge } from "./achievements";

// How earned badges sit on the first page of a passport, and the code that puts them in a README.

/** Badges in each row, and how wide one is in % of the page. There are eight at most: seven totals and crew wings. */
const SHELF: [rows: number[], width: number][] = [
  [[1], 62],
  [[1, 1], 43],
  [[1, 2], 41],
  [[2, 2], 41],
  [[2, 1, 2], 32],
  [[2, 2, 2], 31],
  [[2, 3, 2], 29.5],
  [[3, 2, 3], 29],
];

export function shelf<T>(badges: T[]): { rows: T[][]; width: number } {
  const [rows, width] = SHELF[Math.min(badges.length, SHELF.length) - 1] ?? [[], 0];
  let at = 0;
  return { rows: rows.map((n) => badges.slice(at, (at += n))), width };
}

/** One address everywhere on the passport's page, so each picture is downloaded once. */
export const badgeSrc = (login: string, b: Badge) => `/badge/${login}/${b.kind}.svg?size=360&${ART}`;

/** The badge said in a few words: "60 PRs merged". */
export const badgeTitle = (b: Badge) => {
  const title = b.crew ? b.sentence : b.earned ? `${b.value} ${b.kind === "landmark" || b.kind === "top" ? b.line : b.label}` : b.title;
  return b.earned && (b.short.startsWith("Latest ") || b.short === "Recent only") ? `${title} (${b.short.toLowerCase()})` : title;
};

/** One badge in a README. `page` is where a click lands. */
export const readmeTag = (base: string, { page, src, title }: { page: string; src: string; title: string }) => `<a href="${base}${page}"><img src="${base}${src}.svg" alt="${title}" width="180"></a>`;

export const careerPage = (login: string, kind: string) => `/@${login}/badges?badge=${kind}`;

export const careerReadme = (base: string, login: string, badges: Badge[]) =>
  badges.map((b) => readmeTag(base, { page: careerPage(login, b.kind), src: `/badge/${login}/${b.kind}`, title: badgeTitle(b) })).join("\n");
