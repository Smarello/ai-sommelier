import { test, expect, type Page } from "@playwright/test";

type MockRisultato = {
  piatto_riconosciuto: string;
  confidence: number;
  avviso_indicativo: boolean;
  tipo_vino: string;
  esempi: string[];
  spiegazione_semplice: string;
  spiegazione_tecnica: string;
};

const mockAltaConfidenza: MockRisultato = {
  piatto_riconosciuto: "Risotto ai funghi porcini",
  confidence: 88,
  avviso_indicativo: false,
  tipo_vino: "Vino Rosso",
  esempi: ["Barolo", "Brunello di Montalcino", "Amarone"],
  spiegazione_semplice: "Il risotto ai funghi richiede un rosso strutturato.",
  spiegazione_tecnica: "I tannini del Barolo si sposano con i funghi.",
};

const mockMediaConfidenza: MockRisultato = {
  ...mockAltaConfidenza,
  piatto_riconosciuto: "Spaghetti alle vongole",
  confidence: 60,
  tipo_vino: "Vino Bianco",
};

const mockBassaConfidenza: MockRisultato = {
  ...mockAltaConfidenza,
  piatto_riconosciuto: "Pasta al forno",
  confidence: 38,
  avviso_indicativo: true,
};

async function navigaARisultato(page: Page, mockData: MockRisultato) {
  await page.route("/api/analizza", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(mockData),
    });
  });
  await page.goto("/");
  await page.locator("textarea").first().fill("piatto di prova");
  await page.locator("button").filter({ hasText: /scopri/i }).click();
  await page.waitForURL("**/risultato**");
}

test.describe("US-020: CardPiattoRiconosciuto + confidence", () => {
  test("piatto riconosciuto e percentuale confidenza sono visibili", async ({
    page,
  }) => {
    await navigaARisultato(page, mockAltaConfidenza);

    const piattoHeading = page.getByRole("heading", {
      level: 1,
      name: "Risotto ai funghi porcini",
    });
    await expect(piattoHeading).toBeVisible({ timeout: 5000 });

    const percentuale = page.locator('[data-testid="confidence-percentuale"]');
    await expect(percentuale).toBeVisible();
    await expect(percentuale).toHaveText("88%");
  });

  test("ordine DOM — CardPiattoRiconosciuto precede CardTipoVino", async ({
    page,
  }) => {
    await navigaARisultato(page, mockAltaConfidenza);

    const piatto = page.locator('[data-testid="card-piatto-riconosciuto"]');
    const tipoVino = page.getByRole("heading", { level: 1, name: "Vino Rosso" });
    await expect(piatto).toBeVisible({ timeout: 5000 });
    await expect(tipoVino).toBeVisible();

    const precede = await page.evaluate(() => {
      const cardPiatto = document.querySelector(
        '[data-testid="card-piatto-riconosciuto"]',
      );
      const headings = Array.from(document.querySelectorAll("main h1"));
      const headingVino = headings.find((h) => h.textContent?.trim() === "Vino Rosso");
      if (!cardPiatto || !headingVino) return false;
      const pos = cardPiatto.compareDocumentPosition(headingVino);
      return (pos & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    });
    expect(precede).toBe(true);
  });

  test("etichetta 'Confidenza' visibile a destra del titolo 'Piatto riconosciuto'", async ({
    page,
  }) => {
    await navigaARisultato(page, mockAltaConfidenza);

    const indicatore = page.locator('[data-testid="confidence-indicatore"]');
    await expect(indicatore).toBeVisible({ timeout: 5000 });
    await expect(indicatore).toContainText(/confidenza/i);
    await expect(indicatore).toContainText("88%");
  });

  test("alta confidenza (88%) — percentuale in verde-salvia discreto", async ({
    page,
  }) => {
    await navigaARisultato(page, mockAltaConfidenza);

    const percentuale = page.locator('[data-testid="confidence-percentuale"]');
    await expect(percentuale).toBeVisible({ timeout: 5000 });

    const colore = await percentuale.evaluate(
      (el) => window.getComputedStyle(el).color,
    );
    // rgba(154,184,154,0.85)
    expect(colore).toBe("rgba(154, 184, 154, 0.85)");
  });

  test("media confidenza (60%) — percentuale in muted", async ({ page }) => {
    await navigaARisultato(page, mockMediaConfidenza);

    const percentuale = page.locator('[data-testid="confidence-percentuale"]');
    await expect(percentuale).toBeVisible({ timeout: 5000 });

    const colore = await percentuale.evaluate(
      (el) => window.getComputedStyle(el).color,
    );
    // rgba(155,139,114,0.9)
    expect(colore).toBe("rgba(155, 139, 114, 0.9)");
  });

  test("bassa confidenza (38%) — percentuale in terra + BannerAvviso", async ({
    page,
  }) => {
    await navigaARisultato(page, mockBassaConfidenza);

    const percentuale = page.locator('[data-testid="confidence-percentuale"]');
    await expect(percentuale).toBeVisible({ timeout: 5000 });

    const colore = await percentuale.evaluate(
      (el) => window.getComputedStyle(el).color,
    );
    // rgba(181,92,40,0.8)
    expect(colore).toBe("rgba(181, 92, 40, 0.8)");

    // Banner avviso sopra CardPiattoRiconosciuto
    const banner = page.locator('[data-testid="banner-avviso"]');
    const cardPiatto = page.locator(
      '[data-testid="card-piatto-riconosciuto"]',
    );
    await expect(banner).toBeVisible();
    await expect(cardPiatto).toBeVisible();

    const bannerPrimo = await page.evaluate(() => {
      const b = document.querySelector('[data-testid="banner-avviso"]');
      const c = document.querySelector(
        '[data-testid="card-piatto-riconosciuto"]',
      );
      if (!b || !c) return false;
      const pos = b.compareDocumentPosition(c);
      return (pos & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    });
    expect(bannerPrimo).toBe(true);
  });

  test("mobile 375px — card piatto e tipo vino visibili senza overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await navigaARisultato(page, mockAltaConfidenza);

    const cardPiatto = page.locator(
      '[data-testid="card-piatto-riconosciuto"]',
    );
    await expect(cardPiatto).toBeVisible({ timeout: 5000 });

    const cardTipoVino = page.getByRole("heading", {
      level: 1,
      name: "Vino Rosso",
    });
    await expect(cardTipoVino).toBeVisible();

    const noOverflow = await page.evaluate(() => {
      return document.body.scrollWidth <= document.documentElement.clientWidth;
    });
    expect(noOverflow).toBe(true);
  });
});
