// The mark: an open hexagon stamp with a check going out through the opening.
// Drawn on a 64 grid. Pure, so pages, pictures and the icon script share one
// drawing.

export const HEX_PATH = "M37.05 10.17L27.65 6.83L7.21 21.90L11.41 48.16L36.35 57.33L56.86 40L55.08 28.74";
export const CHECK_PATH = "M23.05 30.05L32.7 39.85L56.7 12.25";
export const MARK_WIDTH = 9.48;

export type MarkInk = { hex: string; check: string };
export const MARK_INK: MarkInk = { hex: "#7a3fe0", check: "#ffc21a" };
/** On the brand's own purple, as in the app icon. */
export const MARK_ON_PURPLE: MarkInk = { hex: "#ffffff", check: "#ffc21a" };

export const markBody = (ink: MarkInk = MARK_INK) =>
  `<g fill="none" stroke-width="${MARK_WIDTH}" stroke-linecap="round" stroke-linejoin="round"><path d="${HEX_PATH}" stroke="${ink.hex}"/><path d="${CHECK_PATH}" stroke="${ink.check}"/></g>`;

/** The mark as SVG, `size` across with its top left at x, y. */
export const markSvg = (x: number, y: number, size: number, ink?: MarkInk) => `<g transform="translate(${x} ${y}) scale(${size / 64})">${markBody(ink)}</g>`;
