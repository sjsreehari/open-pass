import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { DARK_KEY } from "../src/lib/config";
import { inLang, LANG_LIST } from "../src/lib/lang";

// Every page opens without an error, nothing on it is wider than the screen, and the main ones can be read in the dark.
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

// Only text on a plain ground is measured: what is under text on a picture can't be read from the page.
for (const path of ["/", "/readme-badges", "/studio", "/verify", "/docs/badges", "/@demo", "/@demo/badges", "/@demo/embed", "/@demo/tidewater/tide/fix"]) {
  test(`${path} can be read in the dark`, async ({ page, baseURL }) => {
    await page.route((url) => url.origin !== baseURL, (route) => route.fulfill({ contentType: "image/gif", body: PIXEL }));
    await page.addInitScript((key) => localStorage.setItem(key, "yes"), DARK_KEY);
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();

    const { ground, faint } = await page.evaluate(() => {
      const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const rgba = (color: string) => {
        pen.clearRect(0, 0, 1, 1);
        pen.fillStyle = color;
        pen.fillRect(0, 0, 1, 1);
        return [...pen.getImageData(0, 0, 1, 1).data];
      };
      const light = (color: number[]) => {
        const [r, g, b] = color.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const under = (el: Element | null): number[] | null => {
        for (let up = el; up; up = up.parentElement) {
          const style = getComputedStyle(up), color = rgba(style.backgroundColor);
          if (style.backgroundImage !== "none") return null;
          if (color[3] > 200) return color;
        }
        return null;
      };
      const faint = [...document.body.querySelectorAll("*")].flatMap((el) => {
        const text = [...el.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent!.trim()).join("");
        const ground = text && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && under(el);
        if (!ground) return [];
        const [dim, bright] = [light(rgba(getComputedStyle(el).color)), light(ground)].sort((a, b) => a - b);
        const contrast = (bright + 0.05) / (dim + 0.05);
        return contrast < 4.5 ? [`${contrast.toFixed(1)} <${el.localName} class="${el.getAttribute("class") ?? ""}"> ${text.slice(0, 60)}`] : [];
      });
      return { ground: light(rgba(getComputedStyle(document.documentElement).backgroundColor)), faint };
    });
    expect(ground).toBeLessThan(0.05);
    expect(faint).toEqual([]);
  });
}

test("a page is dark only after someone switches it, and stays that way", async ({ page, viewport }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/readme-badges");
  const html = page.locator("html"), dark = "rgb(10, 12, 17)", light = "rgb(246, 248, 250)";
  const press = async () => {
    if (viewport!.width < 1024) await page.getByRole("button", { name: "Open navigation menu" }).click();
    await page.getByRole("button", { name: "Dark mode" }).click();
  };
  await expect(html).toHaveCSS("background-color", light);
  await press();
  await expect(html).toHaveCSS("background-color", dark);
  await page.goto("/verify");
  await expect(html).toHaveCSS("background-color", dark);
  await press();
  await expect(html).toHaveCSS("background-color", light);
  await page.reload();
  await expect(html).toHaveCSS("background-color", light);
});
