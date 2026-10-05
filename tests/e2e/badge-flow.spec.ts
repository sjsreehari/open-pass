import { test, expect } from "@playwright/test";

test.describe("Hallmark End-to-End Flow", () => {
  test("visits landing page, navigates to verification, and audits cryptographic checks", async ({
    page,
  }) => {
    // 1. Visit Landing Page
    await page.goto("/");
    await expect(page).toHaveTitle(/Hallmark/);

    // 2. Check Hero branding and pitch
    const heroTitle = page.locator("h1");
    await expect(heroTitle).toContainText("Verified proof of your");

    // 3. Inspect the live demo widget
    const demoWidget = page.locator("text=Interactive Live Demo");
    await expect(demoWidget).toBeVisible();

    // 4. Click a sample badge to navigate to verification page
    const verifyLink = page.locator("text=Verify Signature").first();
    await expect(verifyLink).toBeVisible();
    await verifyLink.click();

    // 5. Verify the destination URL is /v/:id
    await expect(page).toHaveURL(/\/v\/.+/);

    // 6. Verify the 3-check cryptographic audit banner
    await expect(page.locator("text=Cryptographically Verified Credential")).toBeVisible();
    await expect(page.locator("text=Ed25519 Signature")).toBeVisible();
    await expect(page.locator("text=JCS Canonical Hash")).toBeVisible();
    await expect(page.locator("text=Live GitHub State")).toBeVisible();

    // 7. Verify the technical panel with CLI command
    await expect(page.locator("text=npx hallmark-verify")).toBeVisible();
  });
});
