// The year cards' layouts and colours. Pure, so the story can list them too.

export const STYLES = ["year", "passport", "number", "stamps", "lineup", "highlight"] as const;
export const COLOURS = ["night", "violet", "black", "yellow", "orange", "mint", "white"] as const;
export type CardStyle = (typeof STYLES)[number];
export type CardColour = (typeof COLOURS)[number];
export type Look = `${CardStyle}-${CardColour}`;

export const isLook = (s: string): s is Look => {
  const [a, b, more] = s.split("-");
  return more === undefined && (STYLES as readonly string[]).includes(a) && (COLOURS as readonly string[]).includes(b);
};

export type Ink = { bg: string; ink: string; soft: string; accent: string };
export const PALETTE: Record<CardColour, Ink> = {
  night: { bg: "#0b0d2e", ink: "#fff9ee", soft: "#a9a9d6", accent: "#ffc44d" },
  violet: { bg: "#7a3fe0", ink: "#ffffff", soft: "#eadfff", accent: "#ffd23f" },
  black: { bg: "#0a0c11", ink: "#ffffff", soft: "#a9b1bd", accent: "#b794ff" },
  yellow: { bg: "#ffc21a", ink: "#14100a", soft: "#573f00", accent: "#5b23c4" },
  orange: { bg: "#ff5a1f", ink: "#170802", soft: "#4a1500", accent: "#ffffff" },
  mint: { bg: "#7fe3b4", ink: "#06281c", soft: "#1c5b43", accent: "#5b23c4" },
  white: { bg: "#f6f8fa", ink: "#0d1117", soft: "#57606a", accent: "#7a3fe0" },
};

/** The year card's rays, from the dial out to the busiest day. */
export const SUN: Record<CardColour, { stops: string[]; glow?: boolean }> = {
  night: { stops: ["#5b45e8", "#b13fd0", "#ff4f7a", "#ff8a3d", "#ffd95e"], glow: true },
  black: { stops: ["#5a3bd6", "#8f5bff", "#c9a8ff", "#ffffff"], glow: true },
  violet: { stops: ["#ffffff", "#ffe9a0", "#ffd23f"] },
  yellow: { stops: ["#14100a", "#4a1d9e", "#6a2be0"] },
  orange: { stops: ["#170802", "#7a1c00", "#ffffff"] },
  mint: { stops: ["#06281c", "#2a2f86", "#5b23c4"] },
  white: { stops: ["#5b45e8", "#b13fd0", "#f0386b", "#ff6a1f"] },
};

export const STYLE_LABEL: Record<CardStyle, string> = { year: "Year", passport: "Passport", number: "Projects", stamps: "Stamps", lineup: "Line-up", highlight: "Highlight" };
export const COLOUR_LABEL: Record<CardColour, string> = { night: "Night", violet: "Violet", black: "Black", yellow: "Yellow", orange: "Orange", mint: "Mint", white: "White" };

/** The colour each layout was designed on. Together they make one post to swipe through. */
export const OWN_COLOUR: Record<CardStyle, CardColour> = { year: "night", passport: "violet", number: "black", stamps: "yellow", lineup: "orange", highlight: "mint" };
