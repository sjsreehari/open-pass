import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { inLang, LANG_LIST } from "../src/lib/lang";

// Every page opens without an error, and nothing on it is wider than the screen.
// Nothing here may depend on a real person: @demo is always the same.

const WRITTEN = ["/", "/readme-badges", "/github-profile-readme", "/how-it-works", "/studio", "/verify"];
const DOCS = readdirSync("docs").filter((file) => file.endsWith(".md")).map((file) => (file === "README.md" ? "/docs" : `/docs/${file.slice(0, -3)}`));
const DEMO = ["/@demo", "/@demo/badges", "/@demo/tidewater/tide", "/@demo/embed", "/@demo/travel-back", "/@demo/travel-back/2025", "/@demo/travel-back/2023"];
const PAGES = [...LANG_LIST.flatMap((lang) => WRITTEN.map((path) => inLang(lang, path))), "/travel-back", ...DOCS, ...DEMO];

const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

for (const path of PAGES) {
  test(path, async ({ page, baseURL }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(`${m.text()} ${m.location().url}`); });
    page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    // the only things from elsewhere are profile pictures
    await page.route((url) => url.origin !== baseURL, (route) => route.fulfill({ contentType: "image/gif", body: PIXEL }));

    const answer = await page.goto(path);
    expect(answer?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();

    // down to the end, so that what waits to be seen shows too. A lazy picture in a sideways strip would never load.
    await page.evaluate(async () => {
      for (const img of document.images) img.loading = "eager";
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((next) => setTimeout(next, 50));
      }
      await Promise.all([...document.images].map((img) => img.complete || new Promise((done) => { img.onload = img.onerror = done; })));
    });

    const tooWide = await page.evaluate(() => {
      // Shell cuts off what is too wide, so the page itself never gets wider
      const shell = document.querySelector("#main-content")?.parentElement;
      if (shell) shell.style.overflowX = "visible";
      const screen = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth <= screen) return [];
      const cutOff = (el: Element) => {
        for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) if (getComputedStyle(up).overflowX !== "visible") return true;
        return false;
      };
      const wide = [...document.body.querySelectorAll("*")].filter((el) => el.getBoundingClientRect().right > screen && !cutOff(el));
      return [`the page is ${document.documentElement.scrollWidth} wide on a screen of ${screen}`, ...wide.map((el) => `<${el.localName} class="${el.getAttribute("class") ?? ""}"> ${el.textContent?.slice(0, 60)}`)];
    });
    expect(tooWide).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("another year can be picked on the trip", async ({ page }) => {
  await page.goto("/@demo/travel-back");
  const years = page.getByRole("navigation", { name: "Year" });
  await expect(years.getByRole("link")).toHaveText(["2026", "2025", "2024"]);
  await expect(years.locator("[aria-current]")).toHaveText("2026");
  await years.getByRole("link", { name: "2024" }).click();
  await expect(page).toHaveURL(/\/@demo\/travel-back\/2024$/);
  await expect(page.locator("h1")).toHaveText(/^Travel Back 2024:/);
  await expect(years.locator("[aria-current]")).toHaveText("2024");
  await years.getByRole("link", { name: "2026" }).click();
  await expect(page).toHaveURL(/\/@demo\/travel-back$/);
});

test("projects can be picked for the row in a README", async ({ page }) => {
  await page.goto("/readme-badges");
  const code = page.locator(".maker code");
  // again if the page wasn't listening yet
  await expect(async () => {
    await page.locator("#maker-login").fill("demo");
    await page.getByRole("button", { name: "Show my badges" }).click();
    await expect(code).toContainText("/badge/demo/", { timeout: 2000 });
  }).toPass();
  await page.getByRole("button", { name: "Project badges" }).click();
  await expect(code).toContainText("/badge/demo.svg)");
  for (const repo of ["paperplane/pp-cli", "tidewater/tide"]) await page.getByRole("button", { name: repo }).click();
  await expect(code).toContainText("/badge/demo.svg?show=paperplane/pp-cli,tidewater/tide)");
  await expect(page.locator(".maker-readme img")).toHaveJSProperty("complete", true);
  await page.getByRole("button", { name: "paperplane/pp-cli" }).click();
  await expect(code).toContainText("/badge/demo.svg?show=tidewater/tide)");
});
