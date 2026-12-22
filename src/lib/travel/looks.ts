// The year cards' layouts and colours. Pure, so the story can list them too.

export const STYLES = ["passport", "number", "stamps", "lineup", "highlight"] as const;
export const COLOURS = ["violet", "black", "yellow", "orange", "mint", "white"] as const;
export type CardStyle = (typeof STYLES)[number];
export type CardColour = (typeof COLOURS)[number];
export type Look = `${CardStyle}-${CardColour}`;

export const isLook = (s: string): s is Look => {
  const [a, b, more] = s.split("-");
  return more === undefined && (STYLES as readonly string[]).includes(a) && (COLOURS as readonly string[]).includes(b);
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

export const STYLE_LABEL: Record<CardStyle, string> = { passport: "Passport", number: "Projects", stamps: "Stamps", lineup: "Line-up", highlight: "Highlight" };
export const COLOUR_LABEL: Record<CardColour, string> = { violet: "Violet", black: "Black", yellow: "Yellow", orange: "Orange", mint: "Mint", white: "White" };

/** The colour each layout was designed on. Together they make one five-picture post. */
export const OWN_COLOUR: Record<CardStyle, CardColour> = { passport: "violet", number: "black", stamps: "yellow", lineup: "orange", highlight: "mint" };
