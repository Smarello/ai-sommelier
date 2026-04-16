import { test, expect, type Page } from "@playwright/test";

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

const mockRisultato = {
  piatto_riconosciuto: "Piatto combinato",
  confidence: 85,
  avviso_indicativo: false,
  tipo_vino: "Vino Rosso",
  esempi: ["Barolo", "Chianti Classico", "Brunello"],
  spiegazione_semplice: "Abbinamento combinato.",
  spiegazione_tecnica: "Dettagli tecnici.",
};

async function mockaApi(page: Page): Promise<void> {
  await page.route("/api/analizza", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(mockRisultato),
    });
  });
}

async function leggiPostData(
  page: Page,
  azione: () => Promise<void>,
): Promise<string> {
  const reqPromise = page.waitForRequest(
    (r) => r.url().includes("/api/analizza") && r.method() === "POST",
  );
  await azione();
  const req = await reqPromise;
  const buf = req.postDataBuffer();
  expect(buf).not.toBeNull();
  return buf!.toString("latin1");
}

test.describe("US-008: Combinazione input foto + testo aggiuntivo", () => {
  test("foto + testo — FormData contiene sia image che text", async ({ page }) => {
    await mockaApi(page);

    await page.goto("/");
    await page.getByRole("button", { name: /galleria/i }).click();
    const fileInput = page.locator('input[type="file"]:not([capture])');
    await fileInput.setInputFiles(VALID_JPG);

    await page
      .locator("textarea")
      .first()
      .fill("piccante, con molto aglio");

    const postData = await leggiPostData(page, async () => {
      await page.locator("button").filter({ hasText: /scopri/i }).click();
    });

    expect(postData).toContain('name="image"');
    expect(postData).toContain("piatto_test.jpg");
    expect(postData).toContain('name="text"');
    expect(postData).toContain("piccante, con molto aglio");
  });

  test("solo foto senza testo — FormData contiene image ma non text", async ({
    page,
  }) => {
    await mockaApi(page);

    await page.goto("/");
    await page.getByRole("button", { name: /galleria/i }).click();
    const fileInput = page.locator('input[type="file"]:not([capture])');
    await fileInput.setInputFiles(VALID_JPG);

    const postData = await leggiPostData(page, async () => {
      await page.locator("button").filter({ hasText: /scopri/i }).click();
    });

    expect(postData).toContain('name="image"');
    expect(postData).not.toContain('name="text"');
  });

  test("label contestuale — cambia in \"Aggiungi contesto\" dopo upload foto", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /galleria/i }).click();

    await expect(page.getByText("Descrivi il piatto")).toBeVisible();
    await expect(page.getByText("Aggiungi contesto")).toHaveCount(0);

    const fileInput = page.locator('input[type="file"]:not([capture])');
    await fileInput.setInputFiles(VALID_JPG);

    await expect(page.getByText("Aggiungi contesto")).toBeVisible();
    await expect(page.getByText("Descrivi il piatto")).toHaveCount(0);

    const textarea = page.locator("textarea").first();
    await expect(textarea).toHaveAttribute(
      "placeholder",
      /Cottura, ingredienti principali, occasione/,
    );
  });
});
