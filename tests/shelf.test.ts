import { describe, expect, it } from "vitest";
import { achievements } from "@/lib/badge/achievements";
import { careerReadme, shelf } from "@/lib/badge/shelf";
import { pull } from "./people";

describe("the badges inside a passport's front cover", () => {
  it("are all there and in order, however many were earned", () => {
    for (let n = 0; n <= 8; n++) {
      const badges = Array.from({ length: n }, (_, i) => i);
      expect(shelf(badges).rows.flat()).toEqual(badges);
    }
  });

  it("fit the page: no wider than it, and no taller than the room between the title and the button", () => {
    for (let n = 1; n <= 8; n++) {
      const { rows, width } = shelf(Array.from({ length: n }, () => 0));
      expect(Math.max(...rows.map((r) => r.length)) * width).toBeLessThanOrEqual(92);
      expect(rows.length * width * (412 / 400)).toBeLessThanOrEqual(100);
    }
  });

  it("copy as README code, one line each, that links to the badge", () => {
    const earned = achievements([pull()], { topRank: null, issuesResolved: 0, reviews: 0 }).filter((b) => b.earned && b.kind !== "years");
    const lines = careerReadme("https://getopenpass.dev", "ada", earned).split("\n");
    expect(lines).toHaveLength(earned.length);
    expect(lines[0]).toBe('<a href="https://getopenpass.dev/@ada/badges?badge=merged"><img src="https://getopenpass.dev/badge/ada/merged.svg" alt="1 PR merged" width="180"></a>');
  });
});
