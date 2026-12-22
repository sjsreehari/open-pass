import { hash, rng } from "./rand";

// The five colours passports actually come in. Which one you get comes from
// your username, so the same person always gets the same book. Every colour is
// a Blender render in public/art, named after its cloth.

export const CLOTHS = [
  { cloth: "#4a1220", deep: "#2a0810" },
  { cloth: "#16224a", deep: "#0a1128" },
  { cloth: "#123d2c", deep: "#082219" },
  { cloth: "#1c1c20", deep: "#0b0b0d" },
  { cloth: "#0f3a44", deep: "#071f26" },
];
const GOLD = ["#a87a30", "#e2bd72", "#bd8c3a", "#f0d9a0", "#ae7f33"];

export function coverStyle(login: string) {
  const r = rng(hash(`cover:${login.toLowerCase()}`));
  return { ...CLOTHS[Math.floor(r() * CLOTHS.length)], foil: GOLD };
}

/** File name of the renders in this person's colour. */
export const clothKey = (cloth: string) => cloth.slice(1);

/** Where the holder's name is stamped, in the cover's 710x1000 box. The rest of the foil is in the die. */
export const HOLDER = { x: 357, y: 836, size: 42 };
