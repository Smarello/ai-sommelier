import { test, expect, type Page } from "@playwright/test";

const mockRisultato = {
  piatto_riconosciuto: "Risotto ai porcini",
  confidence: 90,
  avviso_indicativo: false,
  tipo_vino: "Vino Rosso",
  esempi: ["Barolo", "Barbaresco", "Brunello di Montalcino"],
  spiegazione_semplice: "Il risotto ai porcini richiede un rosso strutturato.",
  spiegazione_tecnica:
    "I tannini del Barolo si abbinano alla texture del risotto.",
};

async function compilaENaviga(page: Page) {
  await page.goto("/");
  await page.locator("textarea").first().fill("risotto ai porcini");
  await page.locator("button").filter({ hasText: /scopri/i }).click();
  await page.waitForURL("**/risultato**");
}

test.describe("US-018: Rendering progressivo pagina risultato", () => {
  test("Scenario 1 — flusso completo con mock stream", async ({ page }) => {
    // Intercetta /api/analizza con delay di 200ms
    await page.route("/api/analizza", async (route) => {
      await new Promise((r) => setTimeout(r, 200));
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

    // Skeleton visibile prima che lo stream completi
    const skeleton = page.locator(".sk-pulse").first();
    await expect(skeleton).toBeVisible({ timeout: 2000 });

    // Attende che il titolo h1 del tipo_vino diventi visibile
    const heading = page.getByRole("heading", { level: 1, name: "Vino Rosso" });
    await expect(heading).toBeVisible({ timeout: 5000 });
    const headingText = await heading.textContent();
    expect(headingText?.trim().length).toBeGreaterThan(0);

    // Primary card esempi visibile
    const primaryCard = page.locator('article[aria-label="Scelta principale"]');
    await expect(primaryCard).toBeVisible({ timeout: 5000 });
  });

  test("Scenario 2 — errore di rete con retry", async ({ page }) => {
    // Prima chiamata → 500
    let chiamate = 0;
    await page.route("/api/analizza", async (route) => {
      chiamate++;
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Errore server" }),
      });
    });

    await compilaENaviga(page);

    // Verifica che btn-riprova sia visibile
    const btnRiprova = page.locator('[data-testid="btn-riprova"]');
    await expect(btnRiprova).toBeVisible({ timeout: 5000 });

    // Click su btn-riprova → deve navigare verso /
    await btnRiprova.click();
    await page.waitForURL("/");
    expect(page.url()).toContain("/");
  });

  test("Scenario 3 — navigazione diretta senza dati (store vuoto)", async ({
    page,
  }) => {
    // Goto diretto a /risultato senza passare per home
    await page.goto("/risultato");

    // VuotoView deve essere visibile
    const vuotoView = page.locator('[data-testid="vuoto-view"]');
    await expect(vuotoView).toBeVisible({ timeout: 5000 });

    // Testo "Nessun piatto da analizzare" presente
    await expect(
      page.getByText("Nessun piatto da analizzare")
    ).toBeVisible();

    // Link/bottone verso home visibile
    const linkHome = page.locator('a[href="/"]');
    await expect(linkHome.first()).toBeVisible();
  });
});
