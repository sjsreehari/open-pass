import { describe, expect, it } from "vitest";
import { findStamp, loadPassport } from "@/lib/documents";
import { passportOg, stampOg } from "@/lib/share";
import { forPaint } from "@/lib/svg";

// What makes a PNG slow for our server to paint. If one of these fails, the
// pictures still look fine, but the site's CPU bill goes up by several times.

const slowSquares = (svg: string) => (svg.match(/<rect [^>]* opacity="/g) ?? []).length;

describe("drawings our server paints", () => {
  it("leave out the torn edge of a stamp's ink, and nothing else", async () => {
    const svg = stampOg((await findStamp("demo", "tidewater", "tide", "fix"))!);
    expect(svg).toContain("<feDisplacementMap");
    const ready = forPaint(svg).toString();
    expect(ready).not.toMatch(/feDisplacementMap|"warp"|"rough"/);
    expect(ready).toContain('result="grain"');
    expect(ready).toContain('<feComposite in="SourceGraphic" in2="mask" operator="in"/>');
  });

  it("don't give every square of the background a layer of its own", async () => {
    expect(slowSquares(await passportOg(await loadPassport("demo")))).toBeLessThan(10);
  });
});
