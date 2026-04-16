import { test, expect, type Page } from "@playwright/test";

const mockRisultato = {
  piatto_riconosciuto: "Branzino al forno con patate",
  confidence: 88,
  avviso_indicativo: false,
  tipo_vino: "Vino Bianco",
  esempi: [
    "Vermentino di Sardegna",
    "Greco di Tufo",
    "Vernaccia di San Gimignano",
  ],
  spiegazione_semplice: "Il branzino al forno ha carni delicate.",
  spiegazione_tecnica: "Il Vermentino sardo porta note salmastre.",
};

async function navigaARisultato(page: Page) {
  await page.route("/api/analizza", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(mockRisultato),
    });
  });
  await page.goto("/");
  await page.locator("textarea").first().fill("risotto ai porcini");
  await page.locator("button").filter({ hasText: /scopri/i }).click();
  await page.waitForURL("**/risultato**");
}

test.describe("US-015: Spiegazione semplice visibile immediatamente", () => {
  test.beforeEach(async ({ page }) => {
    await navigaARisultato(page);
  });

  test("spiegazione_semplice visibile senza interazione aggiuntiva", async ({
    page,
  }) => {
    const section = page.locator(
      'section[aria-labelledby="spiegazione-label"]'
    );
    await expect(section).toBeVisible({ timeout: 5000 });

    const testo = section.locator("p").last();
    await expect(testo).toBeVisible();
    const contenuto = await testo.textContent();
    expect(contenuto?.trim().length).toBeGreaterThan(0);
  });

  test("font leggibile su mobile 375px — font-size ≥ 16px e line-height ≥ 1.6", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await navigaARisultato(page);

    const testo = page
      .locator('section[aria-labelledby="spiegazione-label"] p')
      .last();
    await expect(testo).toBeVisible({ timeout: 5000 });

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

  test("sezione appare dopo gli elementi wine card nel DOM", async ({
    page,
  }) => {
    const spiegazioneSection = page.locator(
      'section[aria-labelledby="spiegazione-label"]'
    );
    const grigliaSection = page.locator(
      'section[aria-labelledby="wines-label"]'
    );

    await expect(spiegazioneSection).toBeVisible({ timeout: 5000 });
    await expect(grigliaSection).toBeVisible();

    const isAfter = await page.evaluate(() => {
      const griglia = document.querySelector(
        'section[aria-labelledby="wines-label"]'
      );
      const spiegazione = document.querySelector(
        'section[aria-labelledby="spiegazione-label"]'
      );
      if (!griglia || !spiegazione) return false;
      return !!(
        griglia.compareDocumentPosition(spiegazione) &
        Node.DOCUMENT_POSITION_FOLLOWING
      );
    });

    expect(isAfter).toBe(true);
  });
});
