import { test, expect, type Page } from "@playwright/test";

const mockRisultato = {
  piatto_riconosciuto: "Risotto ai funghi porcini",
  confidence: 88,
  avviso_indicativo: false,
  tipo_vino: "Vino Rosso",
  esempi: ["Barolo", "Barbaresco", "Brunello di Montalcino"],
  spiegazione_semplice:
    "Il risotto ai funghi porcini richiede un rosso strutturato.",
  spiegazione_tecnica:
    "I tannini del Barolo si abbinano alla texture del risotto e ai toni terrosi dei porcini.",
};

const mockRisultatoConAvviso = {
  ...mockRisultato,
  confidence: 45,
  avviso_indicativo: true,
};

async function mockApi(page: Page, payload: object) {
  await page.route("/api/analizza", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  });
}

async function compilaENaviga(page: Page) {
  await page.goto("/");
  await page.locator("textarea").first().fill("risotto ai funghi porcini");
  await page.locator("button").filter({ hasText: /scopri/i }).click();
  await page.waitForURL("**/risultato**");
}

async function attendiRenderCompleto(page: Page) {
  await expect(
    page.getByRole("heading", { level: 1, name: "Vino Rosso" })
  ).toBeVisible({ timeout: 5000 });
}

test.describe("US-022: Layout desktop due colonne — pagina risultato", () => {
  test.describe("Desktop 1280px — due colonne", () => {
    test.use({ viewport: { width: 1280, height: 900 } });

    test("colonne affiancate a 1280px", async ({ page }) => {
      await mockApi(page, mockRisultato);
      await compilaENaviga(page);
      await attendiRenderCompleto(page);

      const colLeft = page.getByTestId("col-left");
      const colRight = page.getByTestId("col-right");

      await expect(colLeft).toBeVisible();
      await expect(colRight).toBeVisible();

      const boxLeft = await colLeft.boundingBox();
      const boxRight = await colRight.boundingBox();

      expect(boxLeft).not.toBeNull();
      expect(boxRight).not.toBeNull();
      expect(boxRight!.x).toBeGreaterThan(boxLeft!.x + boxLeft!.width / 2);
      expect(Math.abs(boxRight!.y - boxLeft!.y)).toBeLessThan(8);
    });

    test("nessuno scroll orizzontale a 1280px", async ({ page }) => {
      await mockApi(page, mockRisultato);
      await compilaENaviga(page);
      await attendiRenderCompleto(page);

      const noOverflow = await page.evaluate(() => {
        return document.body.scrollWidth <= document.documentElement.clientWidth;
      });
      expect(noOverflow).toBe(true);
    });

    test("banner avviso full-width sopra entrambe le colonne", async ({ page }) => {
      await mockApi(page, mockRisultatoConAvviso);
      await compilaENaviga(page);
      await attendiRenderCompleto(page);

      const banner = page.getByTestId("banner-avviso");
      await expect(banner).toBeVisible();

      const boxBanner = await banner.boundingBox();
      const boxLeft = await page.getByTestId("col-left").boundingBox();
      const boxRight = await page.getByTestId("col-right").boundingBox();

      expect(boxBanner).not.toBeNull();
      expect(boxLeft).not.toBeNull();
      expect(boxRight).not.toBeNull();

      // Banner sopra le colonne
      expect(boxBanner!.y + boxBanner!.height).toBeLessThanOrEqual(boxLeft!.y + 2);
      // Banner copre la larghezza delle due colonne
      const destraColonne = boxRight!.x + boxRight!.width;
      expect(boxBanner!.x).toBeLessThanOrEqual(boxLeft!.x + 2);
      expect(boxBanner!.x + boxBanner!.width).toBeGreaterThanOrEqual(destraColonne - 2);
    });
  });

  test.describe("Desktop 1024px — breakpoint trigger", () => {
    test.use({ viewport: { width: 1024, height: 900 } });

    test("layout a due colonne attivo a 1024px", async ({ page }) => {
      await mockApi(page, mockRisultato);
      await compilaENaviga(page);
      await attendiRenderCompleto(page);

      const boxLeft = await page.getByTestId("col-left").boundingBox();
      const boxRight = await page.getByTestId("col-right").boundingBox();

      expect(boxLeft).not.toBeNull();
      expect(boxRight).not.toBeNull();
      expect(boxRight!.x).toBeGreaterThan(boxLeft!.x + boxLeft!.width / 2);
    });

    test("nessuno scroll orizzontale a 1024px", async ({ page }) => {
      await mockApi(page, mockRisultato);
      await compilaENaviga(page);
      await attendiRenderCompleto(page);

      const noOverflow = await page.evaluate(() => {
        return document.body.scrollWidth <= document.documentElement.clientWidth;
      });
      expect(noOverflow).toBe(true);
    });
  });

  test.describe("Tablet 1023px — single-column", () => {
    test.use({ viewport: { width: 1023, height: 900 } });

    test("colonne impilate verticalmente a 1023px", async ({ page }) => {
      await mockApi(page, mockRisultato);
      await compilaENaviga(page);
      await attendiRenderCompleto(page);

      const boxLeft = await page.getByTestId("col-left").boundingBox();
      const boxRight = await page.getByTestId("col-right").boundingBox();

      expect(boxLeft).not.toBeNull();
      expect(boxRight).not.toBeNull();
      expect(Math.abs(boxRight!.x - boxLeft!.x)).toBeLessThan(2);
      expect(boxRight!.y).toBeGreaterThanOrEqual(boxLeft!.y + boxLeft!.height - 2);
    });

    test("nessuno scroll orizzontale a 1023px", async ({ page }) => {
      await mockApi(page, mockRisultato);
      await compilaENaviga(page);
      await attendiRenderCompleto(page);

      const noOverflow = await page.evaluate(() => {
        return document.body.scrollWidth <= document.documentElement.clientWidth;
      });
      expect(noOverflow).toBe(true);
    });
  });

  test.describe("Mobile 375px — non-regressione", () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test("layout single-column a 375px", async ({ page }) => {
      await mockApi(page, mockRisultato);
      await compilaENaviga(page);
      await attendiRenderCompleto(page);

      const boxLeft = await page.getByTestId("col-left").boundingBox();
      const boxRight = await page.getByTestId("col-right").boundingBox();

      expect(boxLeft).not.toBeNull();
      expect(boxRight).not.toBeNull();
      expect(Math.abs(boxRight!.x - boxLeft!.x)).toBeLessThan(2);
      expect(boxRight!.y).toBeGreaterThanOrEqual(boxLeft!.y + boxLeft!.height - 2);
    });

    test("nessuno scroll orizzontale a 375px", async ({ page }) => {
      await mockApi(page, mockRisultato);
      await compilaENaviga(page);
      await attendiRenderCompleto(page);

      const noOverflow = await page.evaluate(() => {
        return document.body.scrollWidth <= document.documentElement.clientWidth;
      });
      expect(noOverflow).toBe(true);
    });
  });
});
