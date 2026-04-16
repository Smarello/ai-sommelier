import { test, expect, type Page } from "@playwright/test";

const mockRisultato = {
  piatto_riconosciuto: "Risotto al tartufo",
  confidence: 90,
  avviso_indicativo: false,
  tipo_vino: "Vino Rosso",
  esempi: ["Barolo", "Barbaresco", "Amarone"],
  spiegazione_semplice: "Il risotto al tartufo richiede un rosso strutturato.",
  spiegazione_tecnica: "Il Barolo Nebbiolo offre tannini eleganti.",
};

const VALID_JPG = {
  name: "piatto_test.jpg",
  mimeType: "image/jpeg" as const,
  buffer: Buffer.from(
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0a" +
      "HBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIy" +
      "MjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEB" +
      "AxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAA" +
      "AAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AJVP/9k=",
    "base64",
  ),
};

async function navigaConTesto(
  page: Page,
  testo: string,
  mockData: typeof mockRisultato = mockRisultato,
) {
  await page.route("/api/analizza", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(mockData),
    });
  });
  await page.goto("/");
  await page.locator("textarea").first().fill(testo);
  await page.locator("button").filter({ hasText: /scopri/i }).click();
  await page.waitForURL("**/risultato**");
}

async function navigaConFoto(
  page: Page,
  mockData: typeof mockRisultato = mockRisultato,
) {
  await page.route("/api/analizza", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(mockData),
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /galleria/i }).click();
  const fileInput = page.locator('input[type="file"]:not([capture])');
  await fileInput.setInputFiles(VALID_JPG);
  await page.locator("button").filter({ hasText: /scopri/i }).click();
  await page.waitForURL("**/risultato**");
}

test.describe("US-019: Riepilogo input nella pagina risultato", () => {
  test("solo testo — sezione riepilogo mostra testo verbatim", async ({
    page,
  }) => {
    await navigaConTesto(page, "branzino al forno con patate");

    const riepilogo = page.locator('[data-testid="riepilogo-input"]');
    await expect(riepilogo).toBeVisible({ timeout: 5000 });

    const testo = page.locator('[data-testid="riepilogo-testo"]');
    await expect(testo).toHaveText("branzino al forno con patate");
  });

  test("ordine DOM — riepilogo precede la card tipo vino", async ({ page }) => {
    await navigaConTesto(page, "risotto ai porcini");

    const riepilogo = page.locator('[data-testid="riepilogo-input"]');
    await expect(riepilogo).toBeVisible({ timeout: 5000 });

    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();

    const precede = await page.evaluate(() => {
      const riep = document.querySelector(
        '[data-testid="riepilogo-input"]',
      );
      const h1 = document.querySelector("main h1");
      if (!riep || !h1) return false;
      const pos = riep.compareDocumentPosition(h1);
      return (pos & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    });
    expect(precede).toBe(true);
  });

  test("foto — thumbnail visibile e apre lightbox al click", async ({
    page,
  }) => {
    await navigaConFoto(page);

    const thumb = page.locator('[data-testid="thumbnail-foto"]');
    await expect(thumb).toBeVisible({ timeout: 5000 });

    await thumb.click();

    const lightbox = page.locator('[data-testid="lightbox-foto"]');
    await expect(lightbox).toBeVisible();
  });

  test("lightbox chiude tramite pulsante ✕", async ({ page }) => {
    await navigaConFoto(page);

    await page.locator('[data-testid="thumbnail-foto"]').click();
    const lightbox = page.locator('[data-testid="lightbox-foto"]');
    await expect(lightbox).toBeVisible();

    await page.locator('[data-testid="btn-chiudi-lightbox"]').click();
    await expect(lightbox).toHaveCount(0);

    const thumb = page.locator('[data-testid="thumbnail-foto"]');
    await expect(thumb).toBeVisible();
  });

  test("lightbox chiude con tasto ESC e restituisce focus alla thumbnail", async ({
    page,
  }) => {
    await navigaConFoto(page);

    await page.locator('[data-testid="thumbnail-foto"]').click();
    const lightbox = page.locator('[data-testid="lightbox-foto"]');
    await expect(lightbox).toBeVisible();

    const closeFocused = await page.evaluate(() => {
      const btn = document.querySelector(
        '[data-testid="btn-chiudi-lightbox"]',
      );
      return document.activeElement === btn;
    });
    expect(closeFocused).toBe(true);

    await page.keyboard.press("Escape");
    await expect(lightbox).toHaveCount(0);

    const thumbFocused = await page.evaluate(() => {
      const btn = document.querySelector('[data-testid="thumbnail-foto"]');
      return document.activeElement === btn;
    });
    expect(thumbFocused).toBe(true);
  });

  test("mobile 375px — sezione visibile senza overflow orizzontale", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await navigaConTesto(page, "tagliata di manzo con rucola");

    const riepilogo = page.locator('[data-testid="riepilogo-input"]');
    await expect(riepilogo).toBeVisible({ timeout: 5000 });

    const noOverflow = await page.evaluate(() => {
      return document.body.scrollWidth <= document.documentElement.clientWidth;
    });
    expect(noOverflow).toBe(true);
  });
});
