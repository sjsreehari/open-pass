import { readFileSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { GET as badge } from "@/app/badge/[login]/[kind]/route";
import { GET as press } from "@/app/press/[what]/route";
import { wingsBadge, wingsInput } from "@/lib/badge/badges";
import { wingsSvg } from "@/lib/badge/wings";
import { CREW_RANKS, crewRank, crewRoll, isFounder, TEAM, type CrewChange } from "@/lib/crew";
import { parseDesign } from "@/lib/design/schema";
import { FORMATS, type Format } from "@/lib/formats";
import { careerPoster, posterSvg, toPoster } from "@/lib/poster";

const change = (author: string, day: number, over: Partial<CrewChange> = {}): CrewChange => ({
  repo: "sjsreehari/open-pass", owner: "sjsreehari", author, mergedBy: "Xer0oo7", stars: 5, additions: 20, deletions: 4, title: "fix: a thing", number: day, mergedAt: `2026-12-${String(day).padStart(2, "0")}T00:00:00Z`, ...over,
});
const open = (login: string, kind = "crew.svg") => badge(new Request(`http://localhost/badge/${login}/${kind}`), { params: Promise.resolve({ login, kind }) });

describe("crew numbers", () => {
  it("go by who was merged first, however GitHub lists them", () => {
    expect(crewRoll([change("bo", 9), change("ana", 3), change("Bo", 4), change("cy", 6)])).toEqual([
      { login: "ana", merges: 1, number: 1 }, { login: "Bo", merges: 2, number: 2 }, { login: "cy", merges: 1, number: 3 },
    ]);
  });

  it("never move when the project gets popular", () => {
    // from 50 stars on, a passport starts to count changes people merged themselves
    const roll = (stars: number) => crewRoll([change("sly", 1, { mergedBy: "sly", stars }), change("ana", 2, { stars })]);
    expect(roll(9000)).toEqual(roll(5));
    expect(roll(9000)).toEqual([{ login: "ana", merges: 1, number: 1 }]);
  });

  it("stay put when someone deletes their account", () => {
    expect(crewRoll([change("ghost", 1), change("ghost", 2), change("ana", 3)]).at(-1)).toEqual({ login: "ana", merges: 1, number: 2 });
  });

  it("aren't given for tiny changes, or to the founding crew", () => {
    expect(crewRoll([change("ana", 1, { additions: 1, deletions: 1 }), ...TEAM.map((m) => change(m.login!, 2, { mergedBy: "someone" }))])).toEqual([]);
  });
});

describe("crew ranks", () => {
  it.each([[1, "Ground crew"], [2, "Ground crew"], [3, "Cabin crew"], [5, "First officer"], [9, "First officer"], [10, "Captain"], [24, "Captain"], [25, "Commander"], [400, "Commander"]])("%i merges is %s", (n, name) => expect(CREW_RANKS[crewRank(n)].name).toBe(name));

  it("are the ones the contributing guide promises", () => {
    const listed = [...readFileSync("CONTRIBUTING.md", "utf8").matchAll(/^\| (\d+) \| (.+?) \|/gm)].map((m) => ({ name: m[2], min: Number(m[1]) }));
    expect(listed).toEqual(CREW_RANKS);
  });
});

describe("crew wings", () => {
  it("say the rank and the number, and what comes next", () => {
    const b = wingsBadge("ana", { login: "ana", merges: 3, number: 7 });
    expect(b.sentence).toBe("Cabin crew of Open Pass, crew no. 007");
    expect(b.next).toMatchObject({ need: "5 merges, as first officer", progress: 0.6 });
    expect(wingsInput("ana", b.crew!).plate).toBe("Crew no. 007");
    expect(wingsBadge("ana", { login: "ana", merges: 25, number: 7 }).next).toBeNull();
  });

  it("are founding wings for the people who started it, whatever GitHub says", async () => {
    for (const login of ["sjsreehari", "xer0oo7", "VCVK2006"]) {
      expect(isFounder(login)).toBe(true);
      const res = await open(login), body = await res.text();
      expect(res.status).toBe(200);
      expect(body).toMatch(/^<svg[^]*Founding crew of Open Pass/);
    }
  });

  it("aren't for the sample person", async () => expect((await open("demo")).status).toBe(404));
  it("are an error, not a missing badge, when GitHub can't be asked", async () => expect((await open("ana")).status).toBeGreaterThanOrEqual(500));

  it.each(CREW_RANKS.map((r) => [r.name, r.min]))("%s can be previewed, with no number made up", async (name, count) => {
    const body = await (await press(new Request(`http://localhost/press/crew.svg?count=${count}`), { params: Promise.resolve({ what: "crew.svg" }) })).text();
    expect(body).toContain(`Crew wings preview: ${name}`);
    expect(body).not.toMatch(/<script|NaN|undefined/);
  });

  it("can't be broken out of by a name", () => expect(wingsSvg({ login: "ana", name: "Captain", plate: "x", step: 3 }, "<script>")).not.toContain("<script>"));

  it.each(Object.keys(FORMATS) as Format[])("make a %s picture", async (format) => {
    const png = await toPoster(await posterSvg(careerPoster("ana", wingsBadge("ana", { login: "ana", merges: 12, number: 7 })), format));
    expect(await sharp(png).metadata()).toMatchObject({ width: FORMATS[format].w, height: FORMATS[format].h });
  });
});

it("Open Pass's own stamp design is one the studio would accept", () => {
  const file = JSON.parse(readFileSync(".github/open-pass.json", "utf8"));
  expect(parseDesign(file)).toEqual(file);
});
