import { readFileSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import * as row from "@/app/badge/[login]/route";
import * as career from "@/app/badge/[login]/[kind]/route";
import * as project from "@/app/badge/[login]/[kind]/[repo]/[work]/route";
import * as passport from "@/app/passport/[file]/route";
import * as stamp from "@/app/stamp/[login]/[owner]/[repo]/[file]/route";
import * as share from "@/app/share/[login]/[...what]/route";
import * as piece from "@/app/travel-back/[login]/[piece]/route";
import * as earlier from "@/app/travel-back/[login]/[piece]/[...what]/route";
import * as card from "@/app/travel-back/[login]/card/[look]/[file]/route";
import * as visa from "@/app/visa/[login]/[owner]/[file]/route";
import * as diplomatic from "@/app/visa/[login]/[owner]/route";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import nextConfig from "../next.config";

// These addresses are in people's READMEs. If a test here fails, don't change
// the test: make the old address work again.

type Route = { GET: (req: Request, ctx: { params: Promise<never> }) => Promise<Response> };
/** `folder` is where the route lives, so moving one breaks its test. */
const ROUTES: [folder: string, route: unknown][] = [
  ["badge/[login]", row],
  ["badge/[login]/[kind]", career],
  ["badge/[login]/[kind]/[repo]/[work]", project],
  ["passport/[file]", passport],
  ["stamp/[login]/[owner]/[repo]/[file]", stamp],
  ["share/[login]/[...what]", share],
  ["travel-back/[login]/[piece]", piece],
  ["travel-back/[login]/card/[look]/[file]", card],
  ["travel-back/[login]/[piece]/[...what]", earlier],
  ["visa/[login]/[owner]/[file]", visa],
  ["visa/[login]/[owner]", diplomatic],
];

/** Opens an address the way Next would. */
function open(address: string): Promise<Response> {
  const parts = address.split("?")[0].split("/");
  for (const [folder, route] of ROUTES) {
    const names = folder.split("/"), rest = names.at(-1)!.startsWith("[...");
    if ((rest ? names.length > parts.length : names.length !== parts.length) || !names.every((n, i) => n.startsWith("[") || n === parts[i])) continue;
    const params = Object.fromEntries(names.flatMap((n, i): [string, string | string[]][] => (n.startsWith("[...") ? [[n.slice(4, -1), parts.slice(i)]] : n.startsWith("[") ? [[n.slice(1, -1), parts[i]]] : [])));
    return (route as Route).GET(new Request(`http://localhost/${address}`), { params: Promise.resolve(params as never) });
  }
  throw new Error(`No route for ${address}`);
}

const CAREER = ["merged", "projects", "top", "issues", "reviews", "landmark", "years", "maintainer"];

describe("addresses in people's READMEs", () => {
  it.each(["badge/demo.svg", ...CAREER.map((k) => `badge/demo/${k}.svg`), "badge/demo/merged.svg?size=160&still=1", "badge/demo/tidewater/tide/fix.svg", "passport/demo.svg", "stamp/demo/tidewater/tide/fix.svg", "visa/demo/tidewater/tide.svg", "visa/demo/diplomatic.svg"])("/%s is a picture", async (address) => {
    const res = await open(address), body = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toMatch(/svg/);
    expect(body).toMatch(/^<svg/);
    expect(body).not.toMatch(/<script|NaN|undefined/);
  });

  it("works with and without .svg", async () => expect((await open("badge/demo/merged")).status).toBe(200));

  it.each(["badge/demo/nonsense.svg", "badge/demo/tidewater/tide/security.svg", "badge/not--valid.svg"])("/%s is not a badge", async (address) => {
    expect((await open(address)).status).toBe(404);
  });

  describe("the row of project badges", () => {
    const row = async (query: string) => [...(await (await open(`badge/demo.svg${query}`)).text()).split("<title>")[1].split("</title>")[0].matchAll(/badge from ([^:]+):/g)].map((m) => m[1]);

    it.each([
      ["in the order asked for", "paperplane/pp-cli,tidewater/tide", ["paperplane/pp-cli", "tidewater/tide"]],
      ["in any letter case, each once", "Paperplane/PP-CLI,paperplane/pp-cli", ["paperplane/pp-cli"]],
      ["without one they have no badge for", "torvalds/linux,fernwood/docs-kit", ["fernwood/docs-kit"]],
      ["at most five", "paperplane/pp-cli,torvalds/linux,fernwood/docs-kit,orbital-labs/flightdeck,quill-js/quill-core,lumen-org/lumen,tidewater/tide", ["paperplane/pp-cli", "fernwood/docs-kit", "orbital-labs/flightdeck", "quill-js/quill-core", "lumen-org/lumen"]],
    ])("shows the projects in the address, %s", async (_, show, repos) => expect(await row(`?show=${show}`)).toEqual(repos));

    it("shows a project's best badge", async () => {
      const all = await (await open("badge/demo.svg")).text(), one = await (await open("badge/demo.svg?show=tidewater/tide")).text();
      expect(one.match(/<title>[^:]+: ([^<]+)</)![1]).toBe(all.match(/<title>[^:]+: ([^<]+?)(?:, \w+ badge from|<)/)![1]);
    });

    it("is the same as ever without a list", async () => {
      const plain = await (await open("badge/demo.svg")).text();
      expect(await row("")).toHaveLength(5);
      for (const query of ["?show=", "?v=8"]) expect(await (await open(`badge/demo.svg${query}`)).text()).toBe(plain);
    });

    it("is nothing when they have no badge from any of them", async () => expect((await open("badge/demo.svg?show=torvalds/linux,nonsense")).status).toBe(404));
  });

  it("shows every badge the readme lists", () => {
    const listed = [...readFileSync("README.md", "utf8").matchAll(/^\| [^|]+ \| `\/(\w+)\.svg` \|/gm)].map((m) => m[1]);
    expect(listed.sort()).toEqual([...CAREER].sort());
  });
});

describe("year cards people have shared", () => {
  it.each([["story", 1080, 1920], ["post", 1080, 1350], ["linkedin", 1200, 627], ["x", 1600, 900]])("%s has the right size", async (name, width, height) => {
    const res = await open(`travel-back/demo/card/year-meadow/${name}.png`);
    expect(res.status).toBe(200);
    expect(await sharp(Buffer.from(await res.arrayBuffer())).metadata()).toMatchObject({ width, height });
  });

  it.each(["lagoon", "sky", "poster", "blush", "eclipse", "tangerine", "yule", "night", "violet"])("year-%s opens, old colours too", async (colour) => {
    expect((await open(`travel-back/demo/card/year-${colour}/x.png`)).status).toBe(200);
  });

  it("refuses a colour that never was", async () => expect((await open("travel-back/demo/card/year-beige/x.png")).status).toBe(404));
});

describe("pictures of an earlier year", () => {
  const words = async (address: string) => {
    const res = await open(address);
    return res.status === 200 ? res.text() : res.status;
  };

  it("an address without a year is the current one's, with a year it is that year's", async () => {
    for (const p of ["ticket", "postcard", "globe", "id"]) {
      expect(await words(`travel-back/demo/${p}.svg`), p).toContain(`Travel Back ${TRAVEL_YEAR}`);
      expect(await words(`travel-back/demo/2025/${p}.svg`), p).toContain("Travel Back 2025");
    }
  });

  it.each(["travel-back/demo/2025/card/year-meadow/story.png", "travel-back/demo/2025/card/passport-mint/post.webp", "share/demo/travel-back/2025/ticket/story.png"])("/%s is not the current year's picture", async (address) => {
    const [then, now] = await Promise.all([open(address), open(address.replace("/2025", ""))]);
    expect([then.status, now.status]).toEqual([200, 200]);
    expect(Buffer.from(await then.arrayBuffer()).equals(Buffer.from(await now.arrayBuffer()))).toBe(false);
  });

  it.each(["2007", String(TRAVEL_YEAR + 1), "025", "20255", "card", "2023"])("has nothing for %s", async (y) => {
    expect((await open(`travel-back/demo/${y}/ticket.svg`)).status).toBe(404);
    expect((await open(`share/demo/travel-back/${y}/ticket/story.png`)).status).toBe(404);
  });
});

it("keeps the key address written into old credentials", async () => {
  const rewrites = (await nextConfig.rewrites!()) as { source: string; destination: string }[];
  for (const source of ["/.well-known/open-pass-keys.json", "/.well-known/upstream-keys.json"]) expect(rewrites).toContainEqual({ source, destination: "/api/keys" });
});
