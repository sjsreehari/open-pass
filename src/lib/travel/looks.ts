// The year cards' layouts and colours. Pure, so the story can list them too.

export const STYLES = ["departures", "customs", "itinerary", "tag"] as const;
export const COLOURS = ["night", "coral", "mint", "lilac", "paper"] as const;
export type CardStyle = (typeof STYLES)[number];
export type CardColour = (typeof COLOURS)[number];
export type Look = `${CardStyle}-${CardColour}`;

export const isLook = (s: string): s is Look => {
  const [a, b] = s.split("-");
  return (STYLES as readonly string[]).includes(a) && (COLOURS as readonly string[]).includes(b);
};

export type Ink = { bg: string; ink: string; soft: string; accent: string; card: string; cardInk: string; cardSoft: string };
export const PALETTE: Record<CardColour, Ink> = {
  night: { bg: "#10164a", ink: "#fbf7ec", soft: "#aab2e6", accent: "#ffcf3f", card: "#1f2a78", cardInk: "#fbf7ec", cardSoft: "#aab2e6" },
  coral: { bg: "#ff6b4a", ink: "#1d0f24", soft: "#5c1e22", accent: "#fff1c9", card: "#1d0f24", cardInk: "#fff1c9", cardSoft: "#ffb3a1" },
  mint: { bg: "#c6f1da", ink: "#0d2b22", soft: "#3a6656", accent: "#0f8a5f", card: "#0d2b22", cardInk: "#d8f7e6", cardSoft: "#8fc7ae" },
  lilac: { bg: "#e2dbff", ink: "#1c1547", soft: "#5d5690", accent: "#6a4cff", card: "#ffffff", cardInk: "#1c1547", cardSoft: "#6d679c" },
  paper: { bg: "#f6f0e2", ink: "#1a1d36", soft: "#6a6872", accent: "#d2402a", card: "#1a1d36", cardInk: "#f6f0e2", cardSoft: "#b4b3c4" },
};

export const STYLE_LABEL: Record<CardStyle, string> = { departures: "Departures", customs: "Customs form", itinerary: "Itinerary", tag: "Luggage tag" };
export const COLOUR_LABEL: Record<CardColour, string> = { night: "Night flight", coral: "Coral", mint: "Mint", lilac: "Lilac", paper: "Paper" };
