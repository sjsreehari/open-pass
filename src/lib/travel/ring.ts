// A year as a sun: one ray for each day, clockwise from New Year at the top.
// The story draws it on a canvas and the card draws it as SVG, so the shape
// is decided here once. Pure.

export type Activity = {
  /** everything GitHub's own contribution graph counts */
  total: number;
  commits: number;
  /** contributions on each day of the year, 1 January first */
  days: number[];
  /** days with at least one */
  active: number;
  /** most days in a row */
  streak: number;
  /** the busiest day: its place in `days`, and its count */
  best: { day: number; count: number };
};

export function summarise(days: number[], total: number, commits: number): Activity {
  let run = 0, streak = 0, best = 0;
  days.forEach((n, i) => {
    run = n ? run + 1 : 0;
    streak = Math.max(streak, run);
    if (n > days[best]) best = i;
  });
  return { total, commits, days, active: days.filter(Boolean).length, streak, best: { day: best, count: days[best] ?? 0 } };
}

export const daysIn = (year: number) => (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 86_400_000;
/** Where a date sits in its year, from 0. */
export const dayOf = (iso: string) => Math.floor((Date.parse(iso) - Date.UTC(new Date(iso).getUTCFullYear(), 0, 1)) / 86_400_000);
export const dateOf = (year: number, day: number) => new Date(Date.UTC(year, 0, 1 + day)).toISOString();

/**
 * How far each day's ray reaches, 0 to 1. One wild day would flatten everyone
 * else's, so the scale is set by a busy day, and only days beyond it go further.
 */
export function rays(days: number[]): number[] {
  const some = days.filter(Boolean).sort((a, b) => a - b);
  if (!some.length) return days.map(() => 0);
  const most = some[some.length - 1], busy = Math.max(2, some[Math.floor(some.length * 0.92)]);
  return days.map((n) => {
    if (!n) return 0;
    if (n <= busy) return 0.13 + 0.67 * (n / busy) ** 0.72;
    return 0.8 + 0.2 * ((n - busy) / (most - busy)) ** 0.6;
  });
}

/** With few days to show, each ray is drawn wider, so a quiet year still shines. */
export const weight = (active: number, of: number) => Math.min(2.4, Math.max(1, Math.sqrt(of / 4 / Math.max(1, active))));

/** Clockwise from the top, in radians: the middle of a day's slot. */
export const angle = (day: number, of: number) => ((day + 0.5) / of) * Math.PI * 2;

/** The middle of each month, for its letter. */
export const months = (year: number) =>
  Array.from({ length: 12 }, (_, m) => {
    const from = dayOf(new Date(Date.UTC(year, m, 1)).toISOString()), to = m === 11 ? daysIn(year) : dayOf(new Date(Date.UTC(year, m + 1, 1)).toISOString());
    return { letter: "JFMAMJJASOND"[m], from, at: (((from + to) / 2) / daysIn(year)) * Math.PI * 2 };
  });
