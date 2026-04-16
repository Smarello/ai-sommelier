import { test, expect } from "@playwright/test";

const VALID_JPG_SMALL = {
  name: "piatto_test.jpg",
  mimeType: "image/jpeg" as const,
  // minimal valid JPEG bytes (1x1 white pixel)
  buffer: Buffer.from(
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0a" +
    "HBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIy" +
    "MjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEB" +
    "AxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAA" +
    "AAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AJVP/9k=",
    "base64"
  ),
};

const VALID_PNG_SMALL = {
  name: "piatto_test.png",
  mimeType: "image/png" as const,
  // minimal valid 1x1 PNG
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
  ),
};

const OVERSIZED_FILE = {
  name: "foto_pranzo_grande.jpg",
  mimeType: "image/jpeg" as const,
  buffer: Buffer.alloc(11 * 1024 * 1024, 0xff), // 11 MB
};

const UNSUPPORTED_GIF = {
  name: "animazione.gif",
  mimeType: "image/gif" as const,
  buffer: Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64"),
};

test.describe("US-004: Upload foto da galleria", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /galleria/i }).click();
  });

  test("upload valido — anteprima visibile dopo selezione JPG", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]:not([capture])');
    await fileInput.setInputFiles(VALID_JPG_SMALL);

    // Preview image must be visible
    const previewImg = page.locator('img[alt="Foto del piatto selezionata"]');
    await expect(previewImg).toBeVisible();

    // Filename visible in metadata bar
    await expect(page.getByText("piatto_test.jpg")).toBeVisible();

    // Remove button present
    await expect(page.getByRole("button", { name: "Rimuovi foto" })).toBeVisible();
  });

  test("file troppo grande — messaggio di errore visibile, nessuna anteprima", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]:not([capture])');
    await fileInput.setInputFiles(OVERSIZED_FILE);

    // Error alert visible
    const errorAlert = page.getByRole("alert").filter({ hasText: "File troppo grande" });
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText("foto_pranzo_grande.jpg");

    // No preview image
    const previewImg = page.locator('img[alt="Foto del piatto selezionata"]');
    await expect(previewImg).not.toBeVisible();
  });

  test("formato non supportato — messaggio di errore visibile", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]:not([capture])');
    await fileInput.setInputFiles(UNSUPPORTED_GIF);

    const errorAlert = page.getByRole("alert").filter({ hasText: "Formato non supportato" });
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText("animazione.gif");

    // No preview image
    const previewImg = page.locator('img[alt="Foto del piatto selezionata"]');
    await expect(previewImg).not.toBeVisible();
  });

  test("rimozione foto — anteprima scompare e torna stato vuoto", async ({ page }) => {
    const fileInput = page.locator('input[type="file"]:not([capture])');
    await fileInput.setInputFiles(VALID_PNG_SMALL);

    // Verify preview loaded
    await expect(page.locator('img[alt="Foto del piatto selezionata"]')).toBeVisible();

    // Click remove
    await page.getByRole("button", { name: "Rimuovi foto" }).click();

    // Preview gone
    await expect(page.locator('img[alt="Foto del piatto selezionata"]')).not.toBeVisible();

    // Back to empty: upload zone role=button with gallery label visible
    await expect(page.getByRole("button", { name: "Seleziona un'immagine dalla galleria" })).toBeVisible();

    // CTA button disabled again
    const ctaButton = page.getByRole("button", { name: /Scopri il vino/i });
    await expect(ctaButton).toBeDisabled();
  });
});
