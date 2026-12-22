import { hash, rng } from "../rand";
import { CLASS_INFO, CLASSES, KIND_INFO, KINDS, type Kind, type VisaClass } from "../work";

// How a project's stamps and visas look. Maintainers own this: they commit an
// `open-pass.json` to their repo, so GitHub's own write access is the login.
// Everything is optional; whatever is missing is derived from the project.

export const SHAPES = ["circle", "hexagon", "slant", "shield", "page", "scallop", "diamond", "frame", "arch", "oval"] as const;
export type Shape = (typeof SHAPES)[number];
export const MOTIFS = ["ridges", "tides", "orbits", "contours", "skyline"] as const;
export type Motif = (typeof MOTIFS)[number];

export const DEFAULT_SHAPE: Record<Kind, Shape> = {
  feature: "circle", fix: "hexagon", performance: "slant", security: "shield",
  docs: "page", tests: "scallop", refactor: "diamond", build: "frame",
};

/** What a maintainer may write in open-pass.json. */
export type DesignFile = {
  version?: 1;
  inks?: [string, string];
  crest?: string;
  crestPath?: string;
  motif?: Motif;
  motto?: string;
  classes?: Partial<Record<VisaClass, string>>;
  stamps?: Partial<Record<Kind, { name?: string; shape?: Shape }>>;
};

export type Design = {
  inks: [string, string];
  crest: string;
  crestPath: string | null;
  motif: Motif;
  motto: string | null;
  classes: Record<VisaClass, string>;
  stamps: Record<Kind, { name: string; shape: Shape }>;
  /** true when the project designed this itself */
  custom: boolean;
};

export const INKS = ["#4b2fa0", "#b3271f", "#1c2f6b", "#17603d", "#1b3f9c", "#0b6470", "#86204a", "#8a3d10", "#2c5a14", "#6b2391"];

const HEX = /^#[0-9a-f]{6}$/i;
const PATH = /^[MmLlHhVvCcSsQqTtAaZz0-9 ,.\-+eE]+$/;
const text = (v: unknown, max: number) => {
  if (typeof v !== "string") return undefined;
  // printable Latin only: it is what the stamp's typefaces can draw
  const t = v.replace(/[^\x20-\x7e\u00a1-\u017f]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  return t || undefined;
};

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgbToHex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
export function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Stamp ink has to read on pale paper, so light colours are deepened. */
export function toInk(hex: string) {
  let c = hex.toLowerCase();
  for (let i = 0; i < 20 && luminance(c) > 0.115; i++) c = mix(c, "#000000", 0.08);
  return c;
}

/** Strict: unknown keys are dropped and bad values ignored, never passed to the renderer. */
export function parseDesign(input: unknown): DesignFile | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const o = input as Record<string, unknown>;
  const out: DesignFile = { version: 1 };
  if (Array.isArray(o.inks) && o.inks.length === 2 && o.inks.every((c) => typeof c === "string" && HEX.test(c))) {
    out.inks = [String(o.inks[0]).toLowerCase(), String(o.inks[1]).toLowerCase()];
  }
  const crest = text(o.crest, 32);
  if (crest) out.crest = crest;
  if (typeof o.crestPath === "string" && o.crestPath.length <= 4000 && PATH.test(o.crestPath)) out.crestPath = o.crestPath;
  if (MOTIFS.includes(o.motif as Motif)) out.motif = o.motif as Motif;
  const motto = text(o.motto, 40);
  if (motto) out.motto = motto;
  const rec = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
  const classes = rec(o.classes);
  for (const c of CLASSES) {
    const t = text(classes[c], 18);
    if (t) (out.classes ??= {})[c] = t;
  }
  const stamps = rec(o.stamps);
  for (const k of KINDS) {
    const s = rec(stamps[k]);
    const name = text(s.name, 16);
    const shape = SHAPES.includes(s.shape as Shape) ? (s.shape as Shape) : undefined;
    if (name || shape) (out.stamps ??= {})[k] = { ...(name && { name }), ...(shape && { shape }) };
  }
  return Object.keys(out).length > 1 ? out : null;
}

/** Fill the gaps. `brandInk` is the colour found in the owner's avatar, if any. */
export function resolveDesign(repo: string, file: DesignFile | null, brandInk?: string | null): Design {
  const owner = repo.split("/")[0].toLowerCase();
  const r = rng(hash(owner));
  const pick = Math.floor(r() * INKS.length);
  const first = toInk(file?.inks?.[0] ?? brandInk ?? INKS[pick]);
  const second = toInk(file?.inks?.[1] ?? contrastInk(first, r()));
  return {
    inks: [first, second],
    crest: file?.crest ?? owner,
    crestPath: file?.crestPath ?? null,
    motif: file?.motif ?? MOTIFS[hash(`${repo.toLowerCase()}#motif`) % MOTIFS.length],
    motto: file?.motto ?? null,
    classes: Object.fromEntries(CLASSES.map((c) => [c, file?.classes?.[c] ?? CLASS_INFO[c].label])) as Design["classes"],
    stamps: Object.fromEntries(
      KINDS.map((k) => [k, { name: file?.stamps?.[k]?.name ?? KIND_INFO[k].stamp, shape: file?.stamps?.[k]?.shape ?? DEFAULT_SHAPE[k] }]),
    ) as Design["stamps"],
    custom: !!file,
  };
}

function contrastInk(a: string, roll: number) {
  const [r, g, b] = hexToRgb(a);
  const far = INKS.map((c) => {
    const [x, y, z] = hexToRgb(c);
    return { c, d: Math.hypot(x - r, y - g, z - b) };
  }).sort((p, q) => q.d - p.d);
  return far[Math.floor(roll * 4)].c;
}
