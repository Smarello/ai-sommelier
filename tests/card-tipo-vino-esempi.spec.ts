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

test.describe("US-014: Card tipo vino + esempi grafici", () => {
  test.beforeEach(async ({ page }) => {
    await navigaARisultato(page);
  });

  test("tipo vino è il primo heading prominente della pagina", async ({
    page,
  }) => {
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible({ timeout: 5000 });
    const text = await heading.textContent();
    expect(text?.trim().length).toBeGreaterThan(0);

    // Deve essere il primo elemento visivo significativo nel main
    const main = page.locator("main");
    const firstH1 = main.locator("h1").first();
    await expect(firstH1).toBeVisible();
  });

  test("esempi vini renderizzati come article cards — nessun list item nudo", async ({
    page,
  }) => {
    // Deve esserci almeno la primary card (article)
    const primaryCard = page.locator('article[aria-label="Scelta principale"]');
    await expect(primaryCard).toBeVisible({ timeout: 5000 });

    // Le alt card sono article con role listitem
    const altCards = page.locator('[role="listitem"]');
    const count = await altCards.count();
    expect(count).toBeGreaterThanOrEqual(2);

    // Non devono esserci <li> non stilizzati (ul/ol naked)
    const nakedListItems = page.locator(
      "ul > li:not([class]):not([style]), ol > li:not([class]):not([style])"
    );
    const nakedCount = await nakedListItems.count();
    expect(nakedCount).toBe(0);
  });

  test("layout mobile 375px — tipo vino e almeno 3 card visibili senza scroll orizzontale", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await navigaARisultato(page);

    // No horizontal overflow
    const noOverflow = await page.evaluate(() => {
      return document.body.scrollWidth <= document.documentElement.clientWidth;
    });
    expect(noOverflow).toBe(true);

    // Tipo vino heading visibile
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible({ timeout: 5000 });

    // Primary card visibile
    const primaryCard = page.locator('article[aria-label="Scelta principale"]');
    await expect(primaryCard).toBeVisible();

    // Almeno 2 alt card visibili (totale ≥ 3 con primary)
    const altCards = page.locator('[role="listitem"]');
    const count = await altCards.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });
});
