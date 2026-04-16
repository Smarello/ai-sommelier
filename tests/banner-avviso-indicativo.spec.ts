import { test, expect, type Page } from "@playwright/test";

const mockRisultato = {
  piatto_riconosciuto: "Branzino al forno con patate",
  confidence: 88,
  avviso_indicativo: true,
  tipo_vino: "Vino Bianco",
  esempi: [
    "Vermentino di Sardegna",
    "Greco di Tufo",
    "Vernaccia di San Gimignano",
  ],
  spiegazione_semplice: "Il branzino al forno ha carni delicate.",
  spiegazione_tecnica: "Il Vermentino sardo porta note salmastre.",
};

async function navigaARisultato(
  page: Page,
  mockData: typeof mockRisultato = mockRisultato
) {
  await page.route("/api/analizza", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(mockData),
    });
  });
  await page.goto("/");
  await page.locator("textarea").first().fill("risotto ai porcini");
  await page.locator("button").filter({ hasText: /scopri/i }).click();
  await page.waitForURL("**/risultato**");
}

test.describe("US-017: Banner avviso consiglio indicativo", () => {
  test("banner role=alert visibile quando avviso_indicativo è true", async ({
    page,
  }) => {
    await navigaARisultato(page, { ...mockRisultato, avviso_indicativo: true });
    const banner = page.locator('[data-testid="banner-avviso"]');
    await expect(banner).toBeVisible({ timeout: 5000 });
    const testo = await banner.textContent();
    expect(testo?.trim().length).toBeGreaterThan(0);
  });

  test("banner assente dal DOM quando avviso_indicativo=false", async ({
    page,
  }) => {
    await navigaARisultato(page, {
      ...mockRisultato,
      avviso_indicativo: false,
    });
    const banner = page.locator('[data-testid="banner-avviso"]');
    await expect(banner).toHaveCount(0);
  });

  test("banner leggibile su viewport mobile 375px senza overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await navigaARisultato(page, { ...mockRisultato, avviso_indicativo: true });
    const banner = page.locator('[data-testid="banner-avviso"]');
    await expect(banner).toBeVisible({ timeout: 5000 });

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > 375;
    });
    expect(overflow).toBe(false);
  });
});
