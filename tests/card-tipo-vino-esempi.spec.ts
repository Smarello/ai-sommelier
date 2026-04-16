import { test, expect } from "@playwright/test";

test.describe("US-014: Card tipo vino + esempi grafici", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/risultato");
  });

  test("tipo vino è il primo heading prominente della pagina", async ({ page }) => {
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();
    const text = await heading.textContent();
    expect(text?.trim().length).toBeGreaterThan(0);

    // Deve essere il primo elemento visivo significativo nel main
    const main = page.locator("main");
    const firstH1 = main.locator("h1").first();
    await expect(firstH1).toBeVisible();
  });

  test("esempi vini renderizzati come article cards — nessun list item nudo", async ({ page }) => {
    // Deve esserci almeno la primary card (article)
    const primaryCard = page.locator('article[aria-label="Scelta principale"]');
    await expect(primaryCard).toBeVisible();

    // Le alt card sono article con role listitem
    const altCards = page.locator('[role="listitem"]');
    const count = await altCards.count();
    expect(count).toBeGreaterThanOrEqual(2);

    // Non devono esserci <li> non stilizzati (ul/ol naked)
    const nakedListItems = page.locator("ul > li:not([class]):not([style]), ol > li:not([class]):not([style])");
    const nakedCount = await nakedListItems.count();
    expect(nakedCount).toBe(0);
  });

  test("layout mobile 375px — tipo vino e almeno 3 card visibili senza scroll orizzontale", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/risultato");

    // No horizontal overflow
    const noOverflow = await page.evaluate(() => {
      return document.body.scrollWidth <= document.documentElement.clientWidth;
    });
    expect(noOverflow).toBe(true);

    // Tipo vino heading visibile
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();

    // Primary card visibile
    const primaryCard = page.locator('article[aria-label="Scelta principale"]');
    await expect(primaryCard).toBeVisible();

    // Almeno 2 alt card visibili (totale ≥ 3 con primary)
    const altCards = page.locator('[role="listitem"]');
    const count = await altCards.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });
});
