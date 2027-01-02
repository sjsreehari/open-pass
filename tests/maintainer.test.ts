import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { GET as badge } from "@/app/badge/[login]/[kind]/route";
import { GET as visa } from "@/app/visa/[login]/[owner]/route";
import { maintainerBadge } from "@/lib/badge/achievements";
import { careerSvg } from "@/lib/badge/badges";
import { demoMaintained } from "@/lib/demo";
import { FORMATS, type Format } from "@/lib/formats";
import { maintained, UPKEEP, upkeepNext, upkeepStep, type Maintained } from "@/lib/maintainer";
import { careerPoster, posterSvg, toPoster } from "@/lib/poster";
import { diplomaticSvg } from "@/lib/visa/diplomatic";
import { pull } from "./people";

/** A pull request into ana's own project. */
const into = (author: string, over: Parameters<typeof pull>[0] = {}) => pull({ repo: "ana/kite", owner: "ana", ownerType: "User", stars: 12, author, mergedBy: "ana", ...over });
const work = (people: number, merges = people, stars = 0): Maintained => ({ people, merges, stars, projects: [{ repo: "ana/kite", stars, people, merges }], complete: true });

describe("what a maintainer gets credit for", () => {
  it("is each person once, however much they did and wherever", () => {
    const m = maintained([into("bo"), into("Bo"), into("cy"), into("cy", { repo: "ana/string", stars: 3 })], 4, true);
    expect(m).toEqual({ people: 2, merges: 4, stars: 15, complete: true, projects: [{ repo: "ana/kite", stars: 12, people: 2, merges: 3 }, { repo: "ana/string", stars: 3, people: 1, merges: 1 }] });
  });

  it("is only what would earn the contributor a stamp", () => {
    // their own work, a two-line change, a change someone waved through themselves, and a deleted account
    expect(maintained([into("ana"), into("bo", { additions: 1, deletions: 1 }), into("cy", { mergedBy: "cy" }), into("ghost")], 4, true).people).toBe(0);
  });

  it("uses GitHub's own count of merges when there are more than we read", () => {
    expect(maintained([into("bo")], 9000, false)).toMatchObject({ merges: 9000, people: 1, complete: false });
    expect(maintainerBadge({ ...work(212, 9000), complete: false }).value).toBe("212+");
  });
});

describe("the maintainer badge", () => {
  it("takes five contributors, whatever the stars say", () => {
    expect(upkeepStep(work(4, 9000, 90000))).toBe(-1);
    expect(maintainerBadge(work(4))).toMatchObject({ earned: false, next: { level: "copper", need: "5 contributors", progress: 0.8 } });
    expect(maintainerBadge(work(5))).toMatchObject({ earned: true, level: "copper", value: "5", label: "contributors" });
  });

  it("climbs by contributors, merges or stars", () => {
    UPKEEP.forEach((u, i) => {
      expect(upkeepStep(work(u.people))).toBe(i);
      if (u.merges) expect(upkeepStep(work(5, u.merges))).toBe(i);
      if (u.stars) expect(upkeepStep(work(5, 5, u.stars))).toBe(i);
    });
  });

  it("says what comes next, until there is nothing left", () => {
    expect(maintainerBadge(work(20, 150, 300)).next).toMatchObject({ level: "gold", need: "40 contributors, 200 merged PRs or 1k stars", progress: 0.75 });
    expect(upkeepNext(work(250))).toBeNull();
    expect(maintainerBadge(work(250)).next).toBeNull();
  });

  it.each(Object.keys(FORMATS) as Format[])("makes a %s picture", async (format) => {
    const png = await toPoster(await posterSvg(careerPoster("ana", maintainerBadge(work(52))), format));
    expect(await sharp(png).metadata()).toMatchObject({ width: FORMATS[format].w, height: FORMATS[format].h });
  });

  it("says whose it is, large enough to read", async () => {
    const pixels = (login: string) => sharp(Buffer.from(careerSvg(login, maintainerBadge(work(5)), "", 400, false))).flatten({ background: "#fff" }).greyscale().raw().toBuffer({ resolveWithObject: true });
    const [x, y] = await Promise.all([pixels("hhhh"), pixels("nnnn")]), { width, height } = x.info;
    const rows = Array.from({ length: height }, (_, r) => r).filter((r) => x.data.subarray(r * width, (r + 1) * width).some((v, i) => Math.abs(v - y.data[r * width + i]) > 60));
    expect(rows.length).toBeGreaterThanOrEqual(16);
  });

  it("is an error, not a missing badge, when GitHub can't be asked", async () => {
    const res = await badge(new Request("http://localhost/badge/ana/maintainer.svg"), { params: Promise.resolve({ login: "ana", kind: "maintainer.svg" }) });
    expect(res.status).toBeGreaterThanOrEqual(500);
  });
});

describe("the maintainer visa", () => {
  const open = (login: string, owner: string) => visa(new Request(`http://localhost/visa/${login}/${owner}`), { params: Promise.resolve({ login, owner }) });

  it("opens for the sample person, and nothing else lives at that address", async () => {
    const res = await open("demo", "diplomatic.svg"), body = await res.text();
    expect(res.status).toBe(200);
    expect(body).toMatch(/^<svg/);
    expect(body).toContain("Maintainer visa held by @demo");
    expect(body).toContain(`${demoMaintained.people} contributors to ${demoMaintained.projects.length} projects`);
    expect((await open("demo", "tidewater")).status).toBe(404);
  });

  it.each([5, 15, 40, 100, 250, 500])("renders cleanly for %i contributors with matching upgrade tiers", (n) => {
    const svg = diplomaticSvg({ login: "ana", work: work(n) });
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    expect(svg).toMatch(/^<svg[^>]+viewBox="0 0 710 1000"/);
    expect(svg).not.toContain("<text");
    expect(svg).toContain(`aria-label="Maintainer visa held by @ana: ${n} contributors to 1 project"`);
  });

  it("escalates visual printing upgrades across all five steps", () => {
    const at = (n: number) => diplomaticSvg({ login: "ana", work: work(n) });
    const [consul, general, envoy, ambassador, head] = [5, 15, 40, 100, 250].map(at);
    // single border on Consul, double border from Consul general on
    expect(consul.match(/<rect x="32" y="32"/g)).toBeNull();
    expect(general.match(/<rect x="32" y="32"/g)).toHaveLength(1);
    // gold foil border starts at Envoy
    expect(general).not.toContain('stroke="url(#');
    expect(envoy).toContain('stroke="url(#');
    // dark reversed paper starts at Ambassador, aurora wash only at Head of state
    expect(envoy).toContain('fill="#ffffff" opacity=".5"');
    expect(ambassador).toContain('fill="#05071a" opacity=".5"');
    expect(ambassador).not.toContain('opacity=".09"');
    expect(head).toContain('opacity=".09"');
  });
});
