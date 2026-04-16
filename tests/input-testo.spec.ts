import { test, expect } from "@playwright/test";

test.describe("US-006: Input testo", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("CTA disabilitato al caricamento senza input", async ({ page }) => {
    const cta = page.getByRole("button", { name: /scopri il vino/i });
    await expect(cta).toBeDisabled();
  });

  test("CTA abilitato con solo testo", async ({ page }) => {
    const cta = page.getByRole("button", { name: /scopri il vino/i });
    await expect(cta).toBeDisabled();

    const textarea = page.getByPlaceholder(/descrivi il tuo piatto/i);
    await textarea.fill("risotto ai funghi porcini");

    await expect(cta).toBeEnabled();
  });

  test("CTA abilitato con solo foto (regressione US-004)", async ({ page }) => {
    const cta = page.getByRole("button", { name: /scopri il vino/i });
    await expect(cta).toBeDisabled();

    // Switch to galleria tab to upload a photo
    await page.getByRole("button", { name: /galleria/i }).click();

    const minimalJpeg = Buffer.from(
      "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0a" +
        "HBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIy" +
        "MjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEB" +
        "AxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAA" +
        "AAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AJVP/9k=",
      "base64"
    );

    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: "piatto_test.jpg",
      mimeType: "image/jpeg",
      buffer: minimalJpeg,
    });

    await expect(cta).toBeEnabled();
  });

  test("CTA si ridisabilita dopo svuotamento testo senza foto", async ({ page }) => {
    const cta = page.getByRole("button", { name: /scopri il vino/i });
    const textarea = page.getByPlaceholder(/descrivi il tuo piatto/i);

    await textarea.fill("pasta al pomodoro");
    await expect(cta).toBeEnabled();

    await textarea.clear();
    await expect(cta).toBeDisabled();
  });
});
