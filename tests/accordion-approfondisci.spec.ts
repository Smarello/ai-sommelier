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
  spiegazione_tecnica:
    "Il Vermentino sardo porta note salmastre e di macchia mediterranea che rispecchiano l'origine marina del pesce.",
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
  await page.locator("textarea").first().fill("branzino al forno");
  await page.locator("button").filter({ hasText: /scopri/i }).click();
  await page.waitForURL("**/risultato**");
}

function accordionButton(page: Page) {
  return page
    .locator("button")
    .filter({ hasText: /approfondimento|approfondisci/i });
}

test.describe("US-016: Accordion Approfondisci con spiegazione tecnica", () => {
  test.beforeEach(async ({ page }) => {
    await navigaARisultato(page);
  });

  test("accordion chiuso di default — aria-expanded false e testo tecnico non visibile", async ({
    page,
  }) => {
    const button = accordionButton(page);
    await expect(button).toBeVisible({ timeout: 5000 });
    await expect(button).toHaveAttribute("aria-expanded", "false");

    const testoTecnico = page.getByText(mockRisultato.spiegazione_tecnica, {
      exact: false,
    });
    await expect(testoTecnico).toHaveCount(0);
  });

  test("tap apre l'accordion — aria-expanded true e testo tecnico visibile", async ({
    page,
  }) => {
    const button = accordionButton(page);
    await expect(button).toBeVisible({ timeout: 5000 });
    await button.click();

    await expect(button).toHaveAttribute("aria-expanded", "true");
    const testoTecnico = page.getByText(mockRisultato.spiegazione_tecnica, {
      exact: false,
    });
    await expect(testoTecnico).toBeVisible();
  });

  test("secondo tap richiude l'accordion — aria-expanded torna false e testo sparisce", async ({
    page,
  }) => {
    const button = accordionButton(page);
    await expect(button).toBeVisible({ timeout: 5000 });

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");

    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "false");

    const testoTecnico = page.getByText(mockRisultato.spiegazione_tecnica, {
      exact: false,
    });
    await expect(testoTecnico).toHaveCount(0);
  });

  test("accordion posizionato dopo SpiegazioneSemplice nel DOM", async ({
    page,
  }) => {
    const button = accordionButton(page);
    await expect(button).toBeVisible({ timeout: 5000 });

    const spiegazioneSection = page.locator(
      'section[aria-labelledby="spiegazione-label"]'
    );
    await expect(spiegazioneSection).toBeVisible();

    const isAfter = await page.evaluate(() => {
      const spiegazione = document.querySelector(
        'section[aria-labelledby="spiegazione-label"]'
      );
      const accordionBtn = Array.from(
        document.querySelectorAll("button")
      ).find((b) => /approfondimento|approfondisci/i.test(b.textContent ?? ""));
      if (!spiegazione || !accordionBtn) return false;
      return !!(
        spiegazione.compareDocumentPosition(accordionBtn) &
        Node.DOCUMENT_POSITION_FOLLOWING
      );
    });

    expect(isAfter).toBe(true);
  });
});
