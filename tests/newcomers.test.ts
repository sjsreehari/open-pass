import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/badges/[login]/route";
import { achievements } from "@/lib/badge/achievements";
import { badgeTitle } from "@/lib/badge/shelf";
import { careerPoster } from "@/lib/poster";
import { tally, type Passport } from "@/lib/passport";
import { pull } from "./people";

// People open this before anybody has merged their work. It must never greet them with a row of zeros.
const passport = (over: Partial<Passport>) => ({ visas: [], total: 0, ...over }) as Passport;
const year = { total: 1745, commits: 1396, active: 317 };

describe("the big numbers on the first page of a passport", () => {
  it("come from the year on GitHub until the first merge", () => {
    expect(tally(passport({}), year)).toEqual([[1745, "contributions"], [1396, "commits"], [317, "active days"]]);
  });

  it("leave out anything that is zero", () => {
    expect(tally(passport({}), { total: 1, commits: 0, active: 1 })).toEqual([[1, "contribution"], [1, "active day"]]);
    expect(tally(passport({}), { total: 0, commits: 0, active: 0 })).toEqual([]);
  });

  it("say nothing when GitHub won't give us the year", () => expect(tally(passport({}), null)).toEqual([]));

  it("are merges, visas and stamps as soon as there are any", () => {
    const visas = [{ work: [{}, {}] }, { work: [{}] }] as unknown as Passport["visas"];
    expect(tally(passport({ visas, total: 1 }), year)).toEqual([[1, "merge"], [2, "visas"], [3, "stamps"]]);
  });
});

describe("the badges someone is offered", () => {
  const none = { topRank: null, issuesResolved: 0, reviews: 0 };
  const earned = (pulls: Parameters<typeof achievements>[0], stats = none) => achievements(pulls, stats, undefined, new Date("2026-06-01T00:00:00Z")).filter((b) => b.earned).map((b) => b.kind);

  it("are none at all before the first merge", () => expect(earned([])).toEqual([]));
  it("leave out years until the first one is over", () => expect(earned([pull()])).toEqual(["merged", "projects"]));
  it("can start with a review", () => expect(earned([], { ...none, reviews: 1 })).toEqual(["reviews"]));

  it("labels project and landmark badges when the merge history is partial", () => {
    const recent = [
      pull({ repo: "acme/rocket", stars: 1200 }),
      pull({ repo: "tools/planet", owner: "tools", stars: 900, number: 2 }),
    ];
    const badges = achievements(recent, none, { total: 850, since: "2018-01-01T00:00:00Z", partial: true });
    const projects = badges.find((b) => b.kind === "projects")!;
    const landmark = badges.find((b) => b.kind === "landmark")!;

    expect(projects.title).toBe("Projects (latest 2)");
    expect(projects.short).toBe("Latest 2");
    expect(projects.how).toContain("newest 2 merged pull requests");
    expect(badgeTitle(projects)).toContain("latest 2");
    expect(careerPoster("sam", projects).words).toContain("among latest 2 merged PRs");
    expect(landmark.title).toBe("Landmark (latest 2)");
    expect(landmark.short).toBe("Latest 2");
    expect(landmark.how).toContain("newest 2 merged pull requests");
    expect(badgeTitle(landmark)).toContain("latest 2");
    expect(careerPoster("sam", landmark).words).toContain("among latest 2 merged PRs");
  });

  it("keeps complete project badges unqualified", () => {
    const projects = achievements([pull()], none, { total: 1, since: null, partial: false })
      .find((b) => b.kind === "projects")!;
    expect(projects.title).toBe("Projects");
    expect(projects.short).toBe("Projects");
  });

  const ask = (login: string) => GET(new Request("http://localhost/"), { params: Promise.resolve({ login }) });
  it("are listed for the badge maker", async () => {
    const res = await ask("demo"), body = await res.json();
    expect(res.status).toBe(200);
    expect(body.stamps).toBeGreaterThan(0);
    expect(body.earned).toContain("merged");
  });
  it("are not looked up for something that isn't a username", async () => expect((await ask("not--valid")).status).toBe(400));
});
