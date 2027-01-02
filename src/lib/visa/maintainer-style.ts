import { mix, resolveDesign, type Design } from "../design/schema";
import { upkeepStep, type Maintained } from "../maintainer";

// Shared colour scheme and 5-step tier upgrade mapping for the Maintainer visa
// (left page) and the Own projects page (right page). Pure, so both server and
// client/test callers stay in sync without duplicating hex values.

export type MaintainerStyle = {
  step: number;
  design: Design;
  /** True from Consul general (step 1) onward: uses both resolved inks. */
  two: boolean;
  /** True from Envoy (step 2) onward: gold foil borders, seal rings, and accents. */
  foil: boolean;
  /** True from Ambassador (step 3) onward: dark reversed page. */
  dark: boolean;
  /** True at Head of state (step 4): adds the subtle aurora sheen. */
  aurora: boolean;
  /** Resolved primary and secondary ink (secondary equals primary at step 0). */
  inks: [string, string];
  /** Background gradient stops matching render.ts. */
  bg: string[];
  /** Primary text colour. */
  text: string;
  /** Muted label/subtitle colour. */
  soft: string;
  /** Engraved line tones matching render.ts. */
  line: [string, string];
  /** Primary CSS accent for HTML stats/bars (high-contrast on the page background). */
  accent: string;
  /** Subtle divider colour for HTML rows. */
  rule: string;
  /** Progress bar track colour on the right page. */
  track: string;
  /** Dark base tone used for reversed pages and inner seal fill. */
  night: string;
};

export function maintainerStyle(login: string, work: Pick<Maintained, "people" | "merges" | "stars">): MaintainerStyle {
  const step = Math.max(0, upkeepStep(work));
  const design = resolveDesign(`${login}/maintainer`, null);
  const two = step >= 1;
  const foil = step >= 2;
  const dark = step >= 3;
  const aurora = step >= 4;
  const [a, b] = [design.inks[0], two ? design.inks[1] : design.inks[0]];
  const night = mix(a, "#070a1c", 0.72);
  const text = dark ? "#f6f1e2" : mix(a, "#0d1024", 0.62);
  const soft = dark ? mix(night, "#ffffff", 0.6) : mix(a, "#6d7288", 0.62);
  const line: [string, string] = dark ? [mix(a, "#ffffff", 0.52), "#e2c26c"] : [a, b];
  const bg = dark
    ? [night, mix(b, "#070a1c", 0.74)]
    : [mix(a, "#ffffff", 0.87), "#f7f8fb", mix(b, "#ffffff", 0.84)];
  const accent = dark ? "#e8c670" : foil ? "#9c7014" : a;
  const rule = dark ? "rgba(226, 194, 108, 0.28)" : foil ? "rgba(194, 151, 53, 0.35)" : "rgba(18, 21, 46, 0.14)";
  const track = dark ? "rgba(255, 255, 255, 0.16)" : mix(a, "#e8e9f0", 0.78);
  return { step, design, two, foil, dark, aurora, inks: [a, b], bg, text, soft, line, accent, rule, track, night };
}
