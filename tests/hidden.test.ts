import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/souvenir/[file]/route";
import { FORMATS, type Format } from "@/lib/formats";
import { TEAM, wholeCrew } from "@/lib/crew";
import { isLand, SECRET } from "@/lib/hidden";

describe("the map in secret ink", () => {
  it.each([["Paris", 2, 48], ["Nairobi", 37, -1], ["Delhi", 77, 28], ["Brasilia", -48, -16], ["Alice Springs", 134, -24], ["Denver", -105, 40]])("%s is on land", (_, lon, lat) => expect(isLand(lon, lat)).toBe(true));
  it.each([["the Atlantic", -35, 30], ["the Pacific", -150, 0], ["the Indian Ocean", 80, -30], ["the Caspian Sea", 51, 42]])("%s is water", (_, lon, lat) => expect(isLand(lon, lat)).toBe(false));
});

describe("the souvenir", () => {
  const open = (file: string) => GET(new Request("http://localhost/"), { params: Promise.resolve({ file }) });

  it.each(Object.keys(FORMATS) as Format[])("comes as a %s", async (format) => {
    const res = await open(`${format}.png`), { width, height } = await sharp(Buffer.from(await res.arrayBuffer())).metadata();
    expect([width, height]).toEqual([FORMATS[format].w, FORMATS[format].h]);
  });

  it("is a stamp for the page too", async () => expect(await (await open("stamp.svg")).text()).toMatch(/^<svg(?!.*(NaN|undefined))/));
  it("is nothing else", async () => {
    for (const file of ["story.gif", "stamp.png", "demo", "toString.png"]) expect((await open(file)).status, file).toBe(404);
  });
  it("has something to say", () => expect(SECRET.split(" ").length).toBeGreaterThan(5));
});

describe("the whole crew", () => {
  it("is the team, even when GitHub names nobody", () => expect(wholeCrew([])).toEqual(TEAM));
  it("shows the team once when GitHub names them too", () => expect(wholeCrew(TEAM.flatMap((m) => (m.login ? [m.login.toLowerCase()] : [])))).toEqual(TEAM));
  it("counts nobody twice, however their name is written", () => {
    expect(wholeCrew(["SJSreehari", "ana"])).toEqual([...TEAM, { name: "ana", login: "ana" }]);
  });
});

describe("the names under the page", () => {
  const offline = globalThis.fetch;
  const people = [{ login: "Ana", type: "User" }, { login: "renovate[bot]", type: "Bot" }, { login: "sly[bot]", type: "User" }, { type: "Anonymous" }, { login: "bo", type: "User" }];
  const answer = (project: object | number, list: object[] | number) => {
    globalThis.fetch = (async (url) => {
      const say = String(url).includes("/contributors") ? list : project;
      return typeof say === "number" ? new Response("{}", { status: say }) : Response.json(say);
    }) as typeof fetch;
  };
  // the list is remembered for an hour, so every test starts a new server
  const ask = async () => (await import("@/lib/github")).getCrew();
  beforeEach(() => { vi.resetModules(); for (const k of Object.keys(globalThis)) if (/open-pass|upstream/i.test(k)) delete (globalThis as Record<string, unknown>)[k]; });
  afterEach(() => { globalThis.fetch = offline; });

  it("are people, not bots", async () => {
    answer({ private: false }, people);
    expect(await ask()).toEqual(["Ana", "bo"]);
  });

  it("stay secret while the project is private, even if our own token can read them", async () => {
    answer({ private: true }, people);
    expect(await ask()).toEqual([]);
  });

  it("are left out when there is no such project", async () => {
    answer(404, people);
    expect(await ask()).toEqual([]);
  });

  it("are never guessed when GitHub is down", async () => {
    answer({ private: false }, 500);
    await expect(ask()).rejects.toThrow(/500/);
  });
});
