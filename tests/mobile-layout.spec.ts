import { test, expect } from "@playwright/test";

const VALID_JPG_SMALL = {
  name: "piatto_test.jpg",
  mimeType: "image/jpeg" as const,
  buffer: Buffer.from(
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0a" +
    "HBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIy" +
    "MjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEB" +
    "AxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAA" +
    "AAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AJVP/9k=",
    "base64"
  ),
};

test.describe("US-013: Layout mobile-first schermata di input", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("no overflow orizzontale a 375px", async ({ page }) => {
    const overflow = await page.evaluate(() => {
      return document.body.scrollWidth <= document.documentElement.clientWidth;
    });
    expect(overflow).toBe(true);
  });

  test("touch target tab buttons — altezza ≥ 44px", async ({ page }) => {
    const tabGalleria = page.getByRole("button", { name: "Galleria", exact: true });
    const tabFotocamera = page.getByRole("button", { name: "Fotocamera", exact: true });

    const boxGalleria = await tabGalleria.boundingBox();
    const boxFotocamera = await tabFotocamera.boundingBox();

    expect(boxGalleria).not.toBeNull();
    expect(boxFotocamera).not.toBeNull();
    expect(boxGalleria!.height).toBeGreaterThanOrEqual(44);
    expect(boxFotocamera!.height).toBeGreaterThanOrEqual(44);
  });

  test("touch target bottone rimuovi foto (galleria) — 44×44px", async ({ page }) => {
    await page.getByRole("button", { name: /galleria/i }).click();

    const fileInput = page.locator('input[type="file"]:not([capture])');
    await fileInput.setInputFiles(VALID_JPG_SMALL);

    const removeBtn = page.getByRole("button", { name: "Rimuovi foto" });
    await expect(removeBtn).toBeVisible();

    const box = await removeBtn.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test("flusso completo mobile — galleria, anteprima e CTA attivo", async ({ page }) => {
    await page.getByRole("button", { name: /galleria/i }).click();

    const fileInput = page.locator('input[type="file"]:not([capture])');
    await fileInput.setInputFiles(VALID_JPG_SMALL);

    const previewImg = page.locator('img[alt="Foto del piatto selezionata"]');
    await expect(previewImg).toBeVisible();

    const ctaButton = page.getByRole("button", { name: /scopri il vino/i });
    await expect(ctaButton).toBeEnabled();
  });
});
