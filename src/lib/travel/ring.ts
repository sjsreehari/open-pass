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

/** GitHub's five shades for a day, 0 to 4, from how far its ray reaches. */
export const shade = (ray: number) => (ray <= 0 ? 0 : ray < 0.38 ? 1 : ray < 0.54 ? 2 : ray < 0.68 ? 3 : 4);
/** How much of the heat map's colour each shade carries over the ground. */
export const SHADES = [0.07, 0.21, 0.36, 0.53, 0.74];

/**
 * The contribution graph laid flat over a whole picture: a column is a week,
 * Sunday on top, and where the picture ends the year goes on seven rows down.
 * Squares past either end of the year have no day. It runs off the edges like
 * wallpaper, so a tall picture can cut some days off; the sun has them all.
 */
export function heatMap(year: number, w: number, h: number) {
  const n = daysIn(year), first = new Date(Date.UTC(year, 0, 1)).getUTCDay(), weeks = Math.ceil((first + n) / 7);
  let cols = 1, off = Infinity;
  // the number of columns that fills the height best and leaves the last line of weeks least empty
  for (let c = 8; c <= weeks; c++) { const lines = Math.ceil(weeks / c), miss = Math.abs((lines * 7 * w) / c / h - 1) + 1.5 * (1 - weeks / (lines * c)); if (miss < off) { off = miss; cols = c; } }
  const size = w / cols, rows = Math.ceil(weeks / cols) * 7, top = (h - rows * size) / 2, cells: { x: number; y: number; day: number }[] = [];
  for (let row = -Math.ceil(Math.max(0, top) / size); row * size + top < h; row++) for (let col = 0; col < cols; col++) {
    const strip = Math.floor(row / 7), day = (strip * cols + col) * 7 + (row - strip * 7) - first;
    cells.push({ x: col * size, y: top + row * size, day: row >= 0 && row < rows && day >= 0 && day < n ? day : -1 });
  }
  return { size, cells };
}
/** Quiet behind the sun, back to full a little way outside it. `d`: distance from its middle, in reaches. */
export const clearing = (d: number) => 0.14 + 0.86 * Math.min(1, Math.max(0, (d - 0.98) / 0.34));

/** The rings of the dial, as parts of the longest ray's reach: the sun, the months, the plane's way, the foot of the rays. */
export const DIAL = { disc: 0.455, letters: 0.508, orbit: 0.56, base: 0.605 };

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
