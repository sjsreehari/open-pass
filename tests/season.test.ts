import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { festive } from "@/lib/season";
import { firstSun, isLook, LIGHTS, SUN, SUNS } from "@/lib/travel/looks";

describe("Christmas on the site", () => {
  it.each([[2026, 11, 23, false], [2026, 11, 24, true], [2026, 11, 31, true], [2027, 0, 1, true], [2027, 0, 2, false], [2027, 6, 24, false], [2027, 11, 25, true]])("%i-%i-%i: %s", (y, m, d, on) => {
    expect(festive(new Date(y, m, d))).toBe(on);
    expect(festive(new Date(y, m, d, 23, 59, 59))).toBe(on);
  });
});

describe("the Christmas year card", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("comes first at Christmas and steps back after it", () => {
    vi.setSystemTime(new Date(2026, 11, 25));
    expect(firstSun()).toBe("yule");
    vi.setSystemTime(new Date(2027, 0, 2));
    expect(firstSun()).toBe(SUNS[0]);
  });
  it("keeps its address all year, so a posted picture still opens", () => {
    vi.setSystemTime(new Date(2027, 6, 1));
    expect(isLook("year-yule")).toBe(true);
  });
  it("has a colour for every bulb", () => expect(SUN.yule.lights).toHaveLength(LIGHTS));
});
