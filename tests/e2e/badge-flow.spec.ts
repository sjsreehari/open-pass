import { test, expect } from "@playwright/test";

test.describe("Hallmark Neo-Brutalist End-to-End Flow", () => {
  test("visits landing page, audits hero, and navigates to verification", async ({
    page,
  }) => {
    // 1. Visit Landing Page
    await page.goto("/");
    await expect(page).toHaveTitle(/Hallmark/);

    // 2. Check Hero branding and neo-brutalist pitch
    const heroTitle = page.locator("h1");
    await expect(heroTitle).toContainText("THE BADGE");
    await expect(heroTitle).toContainText("IS NOT");
    await expect(heroTitle).toContainText("THE PROOF");

    // 3. Inspect Live Verification Window
    const liveWidget = page.locator("text=LIVE VERIFICATION").first();
    await expect(liveWidget).toBeVisible();

    // 4. Click 'VERIFY A BADGE →' to navigate to verification page
    const verifyLink = page.locator("text=VERIFY A BADGE →").first();
    await expect(verifyLink).toBeVisible();
    await verifyLink.click();

    // 5. Verify the destination URL is /v/:id
    await expect(page).toHaveURL(/\/v\/.+/);

    // 6. Verify the 4-check cryptographic audit banner on /v/[id]
    await expect(page.locator("text=Cryptographically Verified Credential")).toBeVisible();
    await expect(page.locator("text=Ed25519 Signature")).toBeVisible();
    await expect(page.locator("text=JCS Canonical Hash")).toBeVisible();
    await expect(page.locator("text=Live GitHub State")).toBeVisible();

    // 7. Verify the offline CLI audit command
    await expect(page.locator("text=npx hallmark-verify")).toBeVisible();
  });

  test("verifies revoked credential state on /v/revoked-demo", async ({ page }) => {
    await page.goto("/v/revoked-demo");
    await expect(page.locator("text=Credential Has Been Revoked")).toBeVisible();
    await expect(page.locator("text=REVOKED").first()).toBeVisible();
  });

  test("visits design system showcase on /design", async ({ page }) => {
    await page.goto("/design");
    await expect(page).toHaveTitle(/Hallmark/);
    await expect(page.locator("text=NEO-BRUTALIST MAXIMALISM")).toBeVisible();
    await expect(page.locator("text=Standard Window").first()).toBeVisible();
  });
});
