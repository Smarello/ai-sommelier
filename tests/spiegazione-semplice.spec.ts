import { test, expect } from "@playwright/test";

test.describe("US-015: Spiegazione semplice visibile immediatamente", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/risultato");
  });

  test("spiegazione_semplice visibile senza interazione aggiuntiva", async ({ page }) => {
    const section = page.locator('section[aria-labelledby="spiegazione-label"]');
    await expect(section).toBeVisible();

    const testo = section.locator("p").last();
    await expect(testo).toBeVisible();
    const contenuto = await testo.textContent();
    expect(contenuto?.trim().length).toBeGreaterThan(0);
  });

  test("font leggibile su mobile 375px — font-size ≥ 16px e line-height ≥ 1.6", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/risultato");

    const testo = page.locator('section[aria-labelledby="spiegazione-label"] p').last();
    await expect(testo).toBeVisible();

    const styles = await testo.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        fontSizePx: parseFloat(computed.fontSize),
        lineHeight: computed.lineHeight,
        fontFamily: computed.fontFamily,
      };
    });

    expect(styles.fontSizePx).toBeGreaterThanOrEqual(16);

    const lineHeightPx = parseFloat(styles.lineHeight);
    const lineHeightRatio = lineHeightPx / styles.fontSizePx;
    expect(lineHeightRatio).toBeGreaterThanOrEqual(1.6);

    expect(styles.fontFamily.toLowerCase()).toMatch(/georgia|serif/);
  });

  test("sezione appare dopo gli elementi wine card nel DOM", async ({ page }) => {
    const spiegazioneSection = page.locator('section[aria-labelledby="spiegazione-label"]');
    const grigliaSection = page.locator('section[aria-labelledby="wines-label"]');

    await expect(spiegazioneSection).toBeVisible();
    await expect(grigliaSection).toBeVisible();

    const isAfter = await page.evaluate(() => {
      const griglia = document.querySelector('section[aria-labelledby="wines-label"]');
      const spiegazione = document.querySelector('section[aria-labelledby="spiegazione-label"]');
      if (!griglia || !spiegazione) return false;
      return !!(griglia.compareDocumentPosition(spiegazione) & Node.DOCUMENT_POSITION_FOLLOWING);
    });

    expect(isAfter).toBe(true);
  });
});
