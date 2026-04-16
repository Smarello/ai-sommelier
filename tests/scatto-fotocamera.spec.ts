import { test, expect } from "@playwright/test";

const VALID_JPG_SMALL = {
  name: "piatto_foto.jpg",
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

const OVERSIZED_FILE = {
  name: "foto_pesante.jpg",
  mimeType: "image/jpeg" as const,
  buffer: Buffer.alloc(11 * 1024 * 1024, 0xff),
};

const UNSUPPORTED_BMP = {
  name: "immagine.bmp",
  mimeType: "image/bmp" as const,
  buffer: Buffer.from("Qk0=", "base64"),
};

const VALID_PNG_SMALL = {
  name: "piatto_foto.png",
  mimeType: "image/png" as const,
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
  ),
};

function mockCameraAvailable() {
  return () => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        enumerateDevices: () =>
          Promise.resolve([
            { kind: "videoinput", deviceId: "default", groupId: "", label: "Fotocamera posteriore" },
          ]),
      },
      writable: true,
      configurable: true,
    });
  };
}

function mockCameraUnavailable() {
  return () => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: {
        enumerateDevices: () =>
          Promise.resolve([
            { kind: "audioinput", deviceId: "default", groupId: "", label: "Microfono" },
          ]),
      },
      writable: true,
      configurable: true,
    });
  };
}

test.describe("US-005: Scatto foto da fotocamera", () => {
  test("scatto valido simulato — anteprima visibile dopo selezione", async ({ page }) => {
    await page.addInitScript(mockCameraAvailable());
    await page.goto("/");

    const cameraInput = page.locator('input[type="file"][capture]');
    await cameraInput.setInputFiles(VALID_JPG_SMALL);

    // Preview image must be visible
    const previewImg = page.locator('img[alt="Foto del piatto scattata"]');
    await expect(previewImg).toBeVisible();

    // Filename visible in metadata bar
    await expect(page.getByText("piatto_foto.jpg")).toBeVisible();

    // Source badge "Fotocamera" visible
    await expect(page.getByLabel("Fonte: fotocamera")).toBeVisible();

    // Remove button present
    await expect(page.getByRole("button", { name: "Rimuovi foto fotocamera" })).toBeVisible();

    // CTA button enabled
    const ctaButton = page.getByRole("button", { name: /Scopri il vino/i });
    await expect(ctaButton).toBeEnabled();
  });

  test("file troppo grande — messaggio di errore visibile, nessuna anteprima", async ({ page }) => {
    await page.addInitScript(mockCameraAvailable());
    await page.goto("/");

    const cameraInput = page.locator('input[type="file"][capture]');
    await cameraInput.setInputFiles(OVERSIZED_FILE);

    const errorAlert = page.getByRole("alert").filter({ hasText: "File troppo grande" });
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText("foto_pesante.jpg");

    const previewImg = page.locator('img[alt="Foto del piatto scattata"]');
    await expect(previewImg).not.toBeVisible();
  });

  test("stato desktop disabled — pulsante disabilitato con messaggio esplicativo", async ({ page }) => {
    await page.addInitScript(mockCameraUnavailable());
    await page.goto("/");

    // Wait for camera detection to complete
    await expect(
      page.getByText("Fotocamera non disponibile su questo dispositivo")
    ).toBeVisible();

    // Desktop notice visible
    await expect(page.getByRole("status")).toContainText("Stai usando un desktop");

    // Camera zone has aria-disabled
    const cameraZone = page.locator('[aria-disabled="true"]');
    await expect(cameraZone).toBeVisible();

    // CTA button disabled (no file selected)
    const ctaButton = page.getByRole("button", { name: /Scopri il vino/i });
    await expect(ctaButton).toBeDisabled();
  });

  test("rimozione foto — anteprima scompare e torna stato vuoto", async ({ page }) => {
    await page.addInitScript(mockCameraAvailable());
    await page.goto("/");

    const cameraInput = page.locator('input[type="file"][capture]');
    await cameraInput.setInputFiles(VALID_PNG_SMALL);

    // Verify preview loaded
    await expect(page.locator('img[alt="Foto del piatto scattata"]')).toBeVisible();

    // Click remove
    await page.getByRole("button", { name: "Rimuovi foto fotocamera" }).click();

    // Preview gone
    await expect(page.locator('img[alt="Foto del piatto scattata"]')).not.toBeVisible();

    // Back to empty camera zone
    await expect(
      page.getByRole("button", { name: "Scatta una foto con la fotocamera" })
    ).toBeVisible();

    // CTA button disabled again
    const ctaButton = page.getByRole("button", { name: /Scopri il vino/i });
    await expect(ctaButton).toBeDisabled();
  });
});
