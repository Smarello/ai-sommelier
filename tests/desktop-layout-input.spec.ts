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

test.describe("US-021: Layout desktop a due colonne — schermata input", () => {
  test.describe("Desktop viewport (≥ 1024px)", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    test.beforeEach(async ({ page }) => {
      await page.goto("/");
    });

    test("struttura a due colonne affiancate a 1280px", async ({ page }) => {
      const colLeft = page.getByTestId("input-col-left");
      const colRight = page.getByTestId("input-col-right");

      await expect(colLeft).toBeVisible();
      await expect(colRight).toBeVisible();

      const boxLeft = await colLeft.boundingBox();
      const boxRight = await colRight.boundingBox();

      expect(boxLeft).not.toBeNull();
      expect(boxRight).not.toBeNull();
      expect(boxRight!.x).toBeGreaterThan(boxLeft!.x + boxLeft!.width / 2);
    });

    test("nessuno scroll orizzontale a 1280px", async ({ page }) => {
      const noOverflow = await page.evaluate(() => {
        return document.body.scrollWidth <= document.documentElement.clientWidth;
      });
      expect(noOverflow).toBe(true);
    });

    test("flusso completo desktop — galleria, testo, CTA abilitata", async ({ page }) => {
      await page.getByRole("button", { name: "Galleria", exact: true }).click();

      const fileInput = page.locator('input[type="file"]:not([capture])');
      await fileInput.setInputFiles(VALID_JPG_SMALL);

      const previewImg = page.locator('img[alt="Foto del piatto selezionata"]');
      await expect(previewImg).toBeVisible();

      const textarea = page.getByRole("textbox");
      await textarea.fill("risotto ai funghi porcini");

      const ctaButton = page.getByRole("button", { name: /scopri il vino/i });
      await expect(ctaButton).toBeEnabled();
    });
  });

  test.describe("Mobile viewport (< 1024px) — non-regressione US-013", () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test.beforeEach(async ({ page }) => {
      await page.goto("/");
    });

    test("layout single-column a 375px (colonne sovrapposte)", async ({ page }) => {
      const colLeft = page.getByTestId("input-col-left");
      const colRight = page.getByTestId("input-col-right");

      const boxLeft = await colLeft.boundingBox();
      const boxRight = await colRight.boundingBox();

      expect(boxLeft).not.toBeNull();
      expect(boxRight).not.toBeNull();
      expect(Math.abs(boxRight!.x - boxLeft!.x)).toBeLessThan(2);
      expect(boxRight!.y).toBeGreaterThanOrEqual(boxLeft!.y + boxLeft!.height - 2);
    });

    test("nessuno scroll orizzontale a 375px", async ({ page }) => {
      const noOverflow = await page.evaluate(() => {
        return document.body.scrollWidth <= document.documentElement.clientWidth;
      });
      expect(noOverflow).toBe(true);
    });
  });
});
