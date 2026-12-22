import { r2 } from "./rand";

// The mark: a stamp holding a U. It starts at a commit and ends in an arrow
// going up, so it is a merged branch and the U of Upstream at once. Drawn on a
// 64 grid. Pure, so pages, pictures and the icon script share one drawing.

const LOBES = 12;
/** The scalloped edge of the stamp. */
export const SEAL_PATH = (() => {
  const p = (t: number, r: number) => `${r2(32 + r * Math.cos(t))} ${r2(32 + r * Math.sin(t))}`;
  let d = "";
  for (let i = 0; i < LOBES; i++) {
    const a = (i / LOBES) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / LOBES) * 2 * Math.PI - Math.PI / 2;
    d += `${i ? "" : `M${p(a, 28.4)}`}Q${p((a + b) / 2, 35.6)} ${p(b, 28.4)}`;
  }
  return `${d}Z`;
})();
/** The branch, as one line to be stroked. */
export const BRANCH_PATH = "M20.500 31V33.500a10.500 10.500 0 0 0 21 0V18M33 26.500L41.500 18L50 26.500";
export const COMMIT = { x: 20.5, y: 20.8, r: 5.6 };
export const STROKE = 7.6;

export type MarkInk = { seal: string; branch: string; commit: string };
export const BRAND_INK: MarkInk = { seal: "#7a3fe0", branch: "#ffffff", commit: "#ffc21a" };

/** The mark as SVG, `size` across with its top left at x, y. */
export const markSvg = (x: number, y: number, size: number, ink: MarkInk = BRAND_INK) =>
  `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2((size / 64) * 1e3) / 1e3})">${markBody(ink)}</g>`;

/** Without the seal it can sit on any solid shape. */
export const markBody = (ink: MarkInk, seal = true) =>
  `${seal ? `<path d="${SEAL_PATH}" fill="${ink.seal}"/>` : ""}<g transform="translate(-1.200 .800)"><path d="${BRANCH_PATH}" fill="none" stroke="${ink.branch}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${COMMIT.x}" cy="${COMMIT.y}" r="${COMMIT.r}" fill="${ink.commit}"/></g>`;
