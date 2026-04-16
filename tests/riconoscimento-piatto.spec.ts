import { test, expect } from "@playwright/test";
import { VALID_PNG_REAL } from "./fixtures/image-reale";

test.describe("US-010: Riconoscimento piatto con confidence score", () => {
  test("POST con testo → piatto_riconosciuto non vuoto e confidence intero [0, 100]", async ({ request }) => {
    test.skip(!process.env["OPENROUTER_API_KEY"], "Richiede OPENROUTER_API_KEY");

    const response = await request.post("/api/analizza", {
      multipart: {
        text: "risotto ai funghi porcini",
      },
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(typeof data.piatto_riconosciuto).toBe("string");
    expect(data.piatto_riconosciuto.length).toBeGreaterThan(0);

    expect(typeof data.confidence).toBe("number");
    expect(Number.isInteger(data.confidence)).toBe(true);
    expect(data.confidence).toBeGreaterThanOrEqual(0);
    expect(data.confidence).toBeLessThanOrEqual(100);
  });

  test("POST con immagine → struttura tipi corretta con confidence intero [0, 100]", async ({ request }) => {
    test.skip(!process.env["OPENROUTER_API_KEY"], "Richiede OPENROUTER_API_KEY");

    const response = await request.post("/api/analizza", {
      multipart: {
        image: {
          name: VALID_PNG_REAL.name,
          mimeType: VALID_PNG_REAL.mimeType,
          buffer: VALID_PNG_REAL.buffer,
        },
      },
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(typeof data.piatto_riconosciuto).toBe("string");
    expect(data.piatto_riconosciuto.length).toBeGreaterThan(0);

    expect(typeof data.confidence).toBe("number");
    expect(Number.isInteger(data.confidence)).toBe(true);
    expect(data.confidence).toBeGreaterThanOrEqual(0);
    expect(data.confidence).toBeLessThanOrEqual(100);
  });
});
