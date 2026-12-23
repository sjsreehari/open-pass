import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

describe("npm run keygen", () => {
  let home = "";
  const env = () => readFileSync(join(home, ".env.local"), "utf8");
  const keygen = () => execFileSync(process.execPath, [join(home, "scripts/keygen.mjs")], { encoding: "utf8" });
  const seeds = () => [...env().matchAll(/^UPSTREAM_SIGNING_SEED=(.*?)\r?$/gm)].map((m) => m[1]);

  beforeEach(() => {
    home = mkdtempSync(join(tmpdir(), "open-pass-"));
    mkdirSync(join(home, "scripts"));
    copyFileSync("scripts/keygen.mjs", join(home, "scripts/keygen.mjs"));
  });
  afterEach(() => rmSync(home, { recursive: true, force: true }));

  it("fills in the copy of .env.example the readme asks for", () => {
    copyFileSync(".env.example", join(home, ".env.local"));
    keygen();
    expect(seeds()).toHaveLength(1);
    expect(Buffer.from(seeds()[0], "base64url")).toHaveLength(32);
    expect(env().match(/^UPSTREAM_KEY_ID=key-1\r?$/gm)).toHaveLength(1);
    // and touches nothing else
    const rest = (s: string) => s.replace(/^UPSTREAM_SIGNING_SEED=.*$/m, "");
    expect(rest(env())).toBe(rest(readFileSync(".env.example", "utf8")));
  });

  it("works with no file at all", () => {
    keygen();
    expect(seeds()[0]).toMatch(/^[\w-]{43}$/);
  });

  it("never replaces a key that is there", () => {
    writeFileSync(join(home, ".env.local"), "UPSTREAM_SIGNING_SEED=mine\r\nGITHUB_TOKEN=\r\n");
    expect(keygen()).toMatch(/already exists/);
    expect(seeds()).toEqual(["mine"]);
  });
});
