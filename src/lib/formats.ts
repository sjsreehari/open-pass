// The canvases we draw share images for. Pure: the share sheet uses it too.

export const FORMATS = {
  story: { w: 1080, h: 1920, label: "Story", where: "Instagram story" },
  post: { w: 1080, h: 1350, label: "Post", where: "Instagram post" },
  linkedin: { w: 1200, h: 627, label: "LinkedIn", where: "LinkedIn" },
  x: { w: 1600, h: 900, label: "X", where: "X" },
} as const;
export type Format = keyof typeof FORMATS;
export const isFormat = (s: string): s is Format => Object.hasOwn(FORMATS, s);
