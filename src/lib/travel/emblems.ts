import type { Archetype } from "../passport";
import { r2 } from "../rand";

// The emblem in the middle of a traveller card, one for each type of traveller.
// Drawn in a 200x200 box: `ink` is the foil, `cut` the cloth showing through.

type Paint = { ink: string; cut: string };
const line = (d: string, c: string, w: number) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const solid = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`;
/** Draws the right half's mirror image as well. */
const both = (s: string) => `${s}<g transform="translate(200 0) scale(-1 1)">${s}</g>`;

const MARKS: Record<Archetype["mark"], (p: Paint) => string> = {
  // a beetle in the sights
  fix: ({ ink, cut }) =>
    line("M100 4V26M100 174V196M4 100H26M174 100H196", ink, 7) +
    line("M36 36A90 90 0 0 1 72 14M128 14A90 90 0 0 1 164 36M164 164A90 90 0 0 1 128 186M72 186A90 90 0 0 1 36 164", ink, 5) +
    both(line("M126 86L148 76L154 58M130 108H162M126 130L146 142L150 160M110 52Q114 36 128 32", ink, 7)) +
    solid("M100 46C116 46 123 57 122 69H78C77 57 84 46 100 46Z", ink) +
    solid("M75 75H125C135 90 136 116 127 135C120 150 110 157 100 157C90 157 80 150 73 135C64 116 65 90 75 75Z", ink) +
    line("M100 80V154", cut, 5) + both(solid("M117 92a7 7 0 1 0 .1 0ZM116 118a6 6 0 1 0 .1 0Z", cut)),
  // a bolt outrunning its own lines
  performance: ({ ink }) => solid("M126 8L58 108H98L78 192L160 80H116Z", ink) + line("M10 66H62M22 92H46M4 118H40M18 144H64", ink, 8),
  // an open book, lit from inside
  docs: ({ ink, cut }) =>
    solid("M100 88C78 70 46 66 14 70V160C46 156 78 160 100 178C122 160 154 156 186 160V70C154 66 122 70 100 88Z", ink) +
    line("M100 92V170", cut, 5) + line("M32 92Q62 90 84 102M32 114Q62 112 84 124M32 136Q62 134 84 146M168 92Q138 90 116 102M168 114Q138 112 116 124M168 136Q138 134 116 146", cut, 5) +
    line("M100 14V54M60 24L72 56M140 24L128 56", ink, 8),
  // pilot's wings with a pass mark
  tests: ({ ink, cut }) =>
    both(solid("M134 76H198C196 90 188 97 174 98H138ZM138 103H184C180 116 171 122 158 122H138ZM134 127H166C161 139 152 145 136 145H122Z", ink)) +
    `<circle cx="100" cy="106" r="45" fill="${ink}" stroke="${cut}" stroke-width="7"/>` + line("M80 107L95 122L122 91", cut, 11) + solid("M100 16l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z", ink),
  // a padlock and its keyhole
  security: ({ ink, cut }) =>
    line("M62 92V62A38 38 0 0 1 138 62V92", ink, 17) + solid("M50 86H150Q162 86 162 98V170Q162 182 150 182H50Q38 182 38 170V98Q38 86 50 86Z", ink) +
    solid("M100 108A15 15 0 0 1 108 136L114 162H86L92 136A15 15 0 0 1 100 108Z", cut),
  // a broom, and the shine it leaves
  refactor: ({ ink, cut }) =>
    line("M172 18L112 94", ink, 13) + solid("M92 80L130 110L118 126L80 96Z", ink) + solid("M75 102L113 132C108 160 88 180 58 190L16 156C42 146 62 126 75 102Z", ink) +
    line("M80 126Q66 148 44 162M96 138Q84 160 64 174", cut, 5) + solid("M46 22Q50 48 76 52Q50 56 46 82Q42 56 16 52Q42 48 46 22ZM160 126Q163 144 181 147Q163 150 160 168Q157 150 139 147Q157 144 160 126Z", ink),
  // a gear
  build: ({ ink, cut }) => {
    let d = "";
    for (let i = 0; i < 8; i++) for (const [a, r] of [[-0.25, 66], [-0.17, 92], [0.17, 92], [0.25, 66]]) { const t = (i * Math.PI) / 4 + a; d += `${d ? "L" : "M"}${r2(100 + r * Math.cos(t))} ${r2(100 + r * Math.sin(t))}`; }
    return `<path d="${d}Z" fill="${ink}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/><circle cx="100" cy="100" r="43" fill="${cut}"/>` + line("M84 82L66 100L84 118M116 82L134 100L116 118", ink, 9);
  },
  // a hammer over the wall it is building
  feature: ({ ink, cut }) =>
    `<g transform="rotate(38 104 66)">${solid("M60 26H132Q148 28 156 46L132 54H60Q54 54 54 48V32Q54 26 60 26Z", ink)}${solid("M88 58H112V146Q112 152 106 152H94Q88 152 88 146Z", ink)}</g>` +
    `<path d="M16 146H68V174H16ZM74 146H126V174H74ZM132 146H184V174H132Z" fill="${ink}" stroke="${cut}" stroke-width="7" paint-order="stroke" stroke-linejoin="round"/>`,
  // one feather
  minimalist: ({ ink, cut }) =>
    solid("M168 18C112 18 66 50 54 98C50 114 50 128 54 140C90 142 116 132 132 112L112 110L144 94C152 82 158 70 160 58L142 58L164 44C167 34 168 26 168 18Z", ink) + line("M136 52C104 74 76 108 58 142", cut, 5) + line("M56 140L34 184", ink, 8),
};

/** The emblem centred on a point; `r` is half its box. */
export const emblem = (mark: Archetype["mark"], cx: number, cy: number, r: number, ink: string, cut: string) =>
  `<g transform="translate(${r2(cx - r)} ${r2(cy - r)}) scale(${r2(r / 100)})">${MARKS[mark]({ ink, cut })}</g>`;
