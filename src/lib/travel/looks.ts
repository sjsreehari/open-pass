// The year cards' layouts and colours. Pure, so the story can list them too.

import { festive } from "../season";

export const STYLES = ["year", "passport", "number", "stamps", "lineup", "highlight"] as const;
export const COLOURS = ["violet", "black", "yellow", "orange", "mint", "white"] as const;
export type CardStyle = (typeof STYLES)[number];
export type CardColour = (typeof COLOURS)[number];
/** The year card has suns of its own. */
export const SUNS = ["meadow", "lagoon", "sky", "poster", "blush", "eclipse", "tangerine", "yule"] as const;
export type Sun = (typeof SUNS)[number];
/** The one a year card starts in: its Christmas colours while it is Christmas. They can only be picked then too, but pictures already posted in them stay. */
export const firstSun = (): Sun => (festive() ? "yule" : SUNS[0]);
export type Look = `${Exclude<CardStyle, "year">}-${CardColour}` | `year-${Sun}`;
/** Addresses the year card had before; pictures already posted keep pointing at them. */
const OLD_SUNS = ["night", ...COLOURS] as readonly string[];
export const isSun = (s: string): s is Sun => (SUNS as readonly string[]).includes(s);
export const sunOf = (s: string): Sun => (isSun(s) ? s : SUNS[0]);

export const isLook = (s: string): s is Look => {
  const [a, b, more] = s.split("-");
  return more === undefined && (STYLES as readonly string[]).includes(a) && (a === "year" ? isSun(b) || OLD_SUNS.includes(b) : (COLOURS as readonly string[]).includes(b));
};

export type Ink = { bg: string; ink: string; soft: string; accent: string };
export const PALETTE: Record<CardColour, Ink> = {
  violet: { bg: "#7a3fe0", ink: "#ffffff", soft: "#eadfff", accent: "#ffd23f" },
  black: { bg: "#0a0c11", ink: "#ffffff", soft: "#a9b1bd", accent: "#b794ff" },
  yellow: { bg: "#ffc21a", ink: "#14100a", soft: "#573f00", accent: "#5b23c4" },
  orange: { bg: "#ff5a1f", ink: "#170802", soft: "#4a1500", accent: "#ffffff" },
  mint: { bg: "#7fe3b4", ink: "#06281c", soft: "#1c5b43", accent: "#5b23c4" },
  white: { bg: "#f6f8fa", ink: "#0d1117", soft: "#57606a", accent: "#7a3fe0" },
};

/**
 * The year card's colours, picked like a printed poster's: a flat ground, a
 * solid sun, and rays in flat bands from the sun out to the busiest day.
 * `heat` colours the squares behind it, `on` is what's written on the sun. `glow` is for the one that gives off light, and `lights` turns the busy squares into bulbs.
 */
export type SunInk = Ink & { name: string; heat: string; disc: string; on: string; bands: string[]; glow?: string; lights?: string[] };
export const SUN: Record<Sun, SunInk> = {
  lagoon: { name: "Lagoon", bg: "#0a4a50", ink: "#fff4dc", soft: "#a9d2ca", accent: "#ffc93c", heat: "#2fb8a6", disc: "#ff5436", on: "#fff4dc", bands: ["#ff5436", "#ff8a2b", "#ffc93c", "#fff0c2"] },
  sky: { name: "Sky", bg: "#1b86e0", ink: "#ffffff", soft: "#d8ecff", accent: "#ffd929", heat: "#9fd8ff", disc: "#ffd929", on: "#0a2f5c", bands: ["#ffd929", "#ffe97a", "#fff7cf", "#ffffff"] },
  poster: { name: "Poster", bg: "#f8ead0", ink: "#17282e", soft: "#6b6552", accent: "#dc3517", heat: "#f0a53c", disc: "#e23a1c", on: "#fff6e3", bands: ["#e23a1c", "#f2701d", "#f2a215", "#1c7a78"] },
  blush: { name: "Blush", bg: "#ffb9c3", ink: "#4a0714", soft: "#86263a", accent: "#cf1130", heat: "#ff5673", disc: "#d8132f", on: "#fff1ec", bands: ["#d8132f", "#f2483c", "#ff7f45", "#fff1d8"] },
  eclipse: { name: "Eclipse", bg: "#0d0c0b", ink: "#fffaf0", soft: "#aaa49a", accent: "#ffb52e", heat: "#b8691c", disc: "#000000", on: "#fffaf0", bands: ["#fff6df", "#ffd04a", "#ff8a1f", "#ea3d17"], glow: "#ff9a2e" },
  tangerine: { name: "Tangerine", bg: "#ff5a1f", ink: "#2b0a00", soft: "#5c1c02", accent: "#fff3dc", heat: "#ffc46b", disc: "#fff3dc", on: "#cf3605", bands: ["#ffcb5c", "#ffdf96", "#fff3dc", "#ffffff"] },
  meadow: { name: "GitHub green", bg: "#0d1117", ink: "#f0f6fc", soft: "#9da7b3", accent: "#56e06d", heat: "#39d353", disc: "#39d353", on: "#04260f", bands: ["#26a641", "#39d353", "#8ff0a0", "#eafff0"] },
  yule: { name: "Christmas", bg: "#0b3a29", ink: "#fff8e7", soft: "#b9d6c2", accent: "#ffd05c", heat: "#4fa877", disc: "#c91f30", on: "#fff8e7", bands: ["#f2a81d", "#ffc848", "#ffe190", "#fff8e7"], lights: ["#ffc23d", "#ff4a40", "#fff1cd", "#58cf8b"] },
};

export const LIGHTS = 4;
/** How bright a bulb is for each shade of the graph. Far brighter than a square: red or gold let down with green turns to mud. */
export const BULB = [0, 0.4, 0.64, 0.84, 1];

export const STYLE_LABEL: Record<CardStyle, string> = { year: "Year", passport: "Passport", number: "Projects", stamps: "Stamps", lineup: "Line-up", highlight: "Highlight" };
export const COLOUR_LABEL: Record<CardColour, string> = { violet: "Violet", black: "Black", yellow: "Yellow", orange: "Orange", mint: "Mint", white: "White" };

/** The colour each layout was designed on. Together they make one post to swipe through. */
export const OWN_COLOUR: Record<Exclude<CardStyle, "year">, CardColour> = { passport: "violet", number: "black", stamps: "yellow", lineup: "orange", highlight: "mint" };
