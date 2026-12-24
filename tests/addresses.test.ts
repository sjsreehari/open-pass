import { readFileSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import * as row from "@/app/badge/[login]/route";
import * as career from "@/app/badge/[login]/[kind]/route";
import * as project from "@/app/badge/[login]/[kind]/[repo]/[work]/route";
import * as passport from "@/app/passport/[file]/route";
import * as stamp from "@/app/stamp/[login]/[owner]/[repo]/[file]/route";
import * as card from "@/app/travel-back/[login]/card/[look]/[file]/route";
import * as visa from "@/app/visa/[login]/[owner]/[file]/route";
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
  ["travel-back/[login]/card/[look]/[file]", card],
  ["visa/[login]/[owner]/[file]", visa],
];

/** Opens an address the way Next would. */
function open(address: string): Promise<Response> {
  const parts = address.split("?")[0].split("/");
  for (const [folder, route] of ROUTES) {
    const names = folder.split("/");
    if (names.length !== parts.length || !names.every((n, i) => n.startsWith("[") || n === parts[i])) continue;
    const params = Object.fromEntries(names.flatMap((n, i) => (n.startsWith("[") ? [[n.slice(1, -1), parts[i]]] : [])));
    return (route as Route).GET(new Request(`http://localhost/${address}`), { params: Promise.resolve(params as never) });
  }
  throw new Error(`No route for ${address}`);
}

const CAREER = ["merged", "projects", "top", "issues", "reviews", "landmark", "years"];

describe("addresses in people's READMEs", () => {
  it.each(["badge/demo.svg", ...CAREER.map((k) => `badge/demo/${k}.svg`), "badge/demo/merged.svg?size=160&still=1", "badge/demo/tidewater/tide/fix.svg", "passport/demo.svg", "stamp/demo/tidewater/tide/fix.svg", "visa/demo/tidewater/tide.svg"])("/%s is a picture", async (address) => {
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

it("keeps the key address written into old credentials", async () => {
  const rewrites = (await nextConfig.rewrites!()) as { source: string; destination: string }[];
  for (const source of ["/.well-known/open-pass-keys.json", "/.well-known/upstream-keys.json"]) expect(rewrites).toContainEqual({ source, destination: "/api/keys" });
});
