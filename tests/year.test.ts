import { describe, expect, it, vi } from "vitest";
import { GitHubError } from "@/lib/github-error";
import { getActivity, getMerges, getProfile } from "@/lib/github";
import { loadTrip } from "@/lib/travel/load";
import { daysIn, heatMap, summarise } from "@/lib/travel/ring";
import { facts, type YearOf } from "@/lib/travel/year-card";
import { pull } from "./people";

vi.mock("@/lib/github", async (original) => ({ ...(await original<object>()), getProfile: vi.fn(), getMerges: vi.fn(), getActivity: vi.fn() }));

/** A year with one contribution on each of these days. */
const active = (days: number[], commits = days.length) => summarise(Array.from({ length: 365 }, (_, i) => (days.includes(i) ? 1 : 0)), days.length, commits);
const year = (over: Partial<YearOf> = {}): YearOf => ({ login: "sam", year: 2026, sample: false, until: "2026-12-20", merges: 0, landed: [], added: 0, removed: 0, activity: active([3, 40, 90]), ...over });

describe("what the year card says", () => {
  it("leaves pull requests out when there are none", () => {
    const said = facts(year()).flat().join(" ");
    expect(said).toBe("3 commits 3 active days");
  });

  it("never shows a zero", () => {
    for (const commits of [0, 1, 9]) for (const merges of [0, 1, 4]) for (const added of [0, 25]) for (const days of [[5], [5, 6, 7]]) {
      const said = facts(year({ merges, added, activity: active(days, commits) }));
      expect(said.length).toBeGreaterThan(0);
      expect(said.map(([n]) => n)).not.toContain("0");
    }
  });

  it("says one of something properly", () => {
    expect(facts(year({ merges: 1, added: 1, activity: active([8], 1) }))).toEqual([["1", "commit"], ["1", "pull request merged"], ["1", "line changed"]]);
  });
});

describe("the heat map behind it", () => {
  it.each([[2026, 1080, 1920], [2026, 1200, 627], [2028, 390, 844], [2027, 2560, 1080]])("%i in %i by %i has every square in its place", (y, w, h) => {
    const { size, cells } = heatMap(y, w, h), days = cells.filter((c) => c.day >= 0), at = new Map(days.map((c) => [c.day, c]));
    expect(at.size, "no day twice").toBe(days.length);
    expect(at.has(0) || at.has(6), "starts in January").toBe(true);
    const weekday = (day: number) => new Date(Date.UTC(y, 0, 1 + day)).getUTCDay();
    for (const c of days) {
      expect(c.day).toBeLessThan(daysIn(y));
      // one row holds one weekday, and the next column is a week later
      const next = cells.find((o) => o.y === c.y && Math.abs(o.x - c.x - size) < 1);
      if (next && next.day >= 0) expect(next.day).toBe(c.day + 7);
      const below = cells.find((o) => o.x === c.x && Math.abs(o.y - c.y - size) < 1);
      if (below && below.day >= 0 && weekday(c.day) < 6) expect(below.day).toBe(c.day + 1);
    }
    // the squares reach every edge
    expect(Math.min(...cells.map((c) => c.y))).toBeLessThanOrEqual(0);
    expect(Math.max(...cells.map((c) => c.y + size))).toBeGreaterThanOrEqual(h);
    expect(Math.max(...cells.map((c) => c.x + size))).toBeCloseTo(w);
  });
});

describe("whose year gets a card", () => {
  const profile = { login: "sam", name: null, avatarUrl: "", createdAt: "2020-01-01T00:00:00Z", bio: null, location: null };
  const merged = (pulls = [pull()]) => vi.mocked(getMerges).mockResolvedValue({ pulls, total: pulls.length, complete: true });

  it("someone nobody has merged still gets their year, but no trip", async () => {
    vi.mocked(getProfile).mockResolvedValue(profile);
    vi.mocked(getActivity).mockResolvedValue(active([1, 2]));
    // their own repository, and a year too early
    merged([pull({ owner: "sam", repo: "sam/own" }), pull({ mergedAt: "2025-05-05T00:00:00Z" })]);
    const { trip, own } = await loadTrip("sam", 2026);
    expect(trip).toBeNull();
    expect(own).toMatchObject({ merges: 0, landed: [], added: 0, removed: 0 });
  });

  it("a trip goes ahead without the contribution graph", async () => {
    vi.mocked(getProfile).mockResolvedValue(profile);
    vi.mocked(getActivity).mockRejectedValue(new GitHubError("GitHub didn't answer in time.", "upstream"));
    merged([]);
    expect(await loadTrip("sam", 2026)).toEqual({ login: "sam", trip: null, own: null });
  });
});
