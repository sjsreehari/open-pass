// Deterministic traits for a repo's stamp. Pure, safe on client and server.

export const INKS = [
  { name: "Violet", hex: "#4b2fa0" },
  { name: "Vermilion", hex: "#b3271f" },
  { name: "Night", hex: "#1c2541" },
  { name: "Forest", hex: "#1b6542" },
  { name: "Cobalt", hex: "#1b3f9c" },
  { name: "Lagoon", hex: "#0c6670" },
  { name: "Oxblood", hex: "#7a1f3d" },
] as const;

export type StampShape = "round" | "frame" | "octagon" | "ticket" | "oval";
const SHAPES: StampShape[] = ["round", "frame", "octagon", "ticket", "oval"];

export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function stampTraits(repo: string) {
  const seed = hash(repo.toLowerCase());
  const r = rng(seed);
  const ink = INKS[Math.floor(r() * INKS.length)];
  const shape = SHAPES[Math.floor(r() * SHAPES.length)];
  const rotation = (r() * 2 - 1) * 9; // degrees
  const pressureAngle = Math.floor(r() * 360); // which side got less ink
  const pressure = 0.35 + r() * 0.3; // how faded the light side is
  const secondInk = INKS[(INKS.indexOf(ink) + 1 + Math.floor(r() * (INKS.length - 1))) % INKS.length];
  return { seed, ink, shape, rotation, pressureAngle, pressure, secondInk, r };
}
