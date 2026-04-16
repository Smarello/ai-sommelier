import { test, expect } from "@playwright/test";

test.describe("US-017: Banner avviso consiglio indicativo", () => {
  test("banner role=alert visibile quando avviso_indicativo è true", async ({ page }) => {
    await page.goto("/risultato");
    const banner = page.locator('[data-testid="banner-avviso"]');
    await expect(banner).toBeVisible();
    const testo = await banner.textContent();
    expect(testo?.trim().length).toBeGreaterThan(0);
  });

  test("banner assente dal DOM quando avviso_indicativo=false", async ({ page }) => {
    await page.goto("/risultato?avviso_indicativo=false");
    const banner = page.locator('[data-testid="banner-avviso"]');
    await expect(banner).toHaveCount(0);
  });

  test("banner leggibile su viewport mobile 375px senza overflow", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/risultato");
    const banner = page.locator('[data-testid="banner-avviso"]');
    await expect(banner).toBeVisible();

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > 375;
    });
    expect(overflow).toBe(false);
  });
});
