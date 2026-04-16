import { test, expect } from "@playwright/test";

test.describe("US-009: API /api/analizza", () => {
  test("POST senza body → HTTP 400 con campo error", async ({ request }) => {
    const response = await request.post("/api/analizza");

    expect(response.status()).toBe(400);

    const text = await response.text();
    const body = JSON.parse(text);

    expect(typeof body.error).toBe("string");
    expect(body.error.length).toBeGreaterThan(0);
  });

  test("POST con testo → risposta JSON conforme a RisultatoAbbinamento", async ({ request }) => {
    test.skip(!process.env["OPENROUTER_API_KEY"], "Richiede OPENROUTER_API_KEY");

    const response = await request.post("/api/analizza", {
      multipart: {
        text: "risotto ai funghi porcini",
      },
    });

    expect(response.status()).toBe(200);

    const rawText = await response.text();
    const data = JSON.parse(rawText);

    // piatto_riconosciuto: string non vuota
    expect(typeof data.piatto_riconosciuto).toBe("string");
    expect(data.piatto_riconosciuto.length).toBeGreaterThan(0);

    // confidence: numero in [0, 100]
    expect(typeof data.confidence).toBe("number");
    expect(data.confidence).toBeGreaterThanOrEqual(0);
    expect(data.confidence).toBeLessThanOrEqual(100);

    // avviso_indicativo: boolean coerente con confidence < 70
    expect(typeof data.avviso_indicativo).toBe("boolean");
    expect(data.avviso_indicativo).toBe(data.confidence < 70);

    // tipo_vino: string non vuota
    expect(typeof data.tipo_vino).toBe("string");
    expect(data.tipo_vino.length).toBeGreaterThan(0);

    // esempi: array con almeno 3 elementi
    expect(Array.isArray(data.esempi)).toBe(true);
    expect(data.esempi.length).toBeGreaterThanOrEqual(3);
    for (const esempio of data.esempi) {
      expect(typeof esempio).toBe("string");
    }

    // spiegazione_semplice: string non vuota
    expect(typeof data.spiegazione_semplice).toBe("string");
    expect(data.spiegazione_semplice.length).toBeGreaterThan(0);

    // spiegazione_tecnica: string non vuota
    expect(typeof data.spiegazione_tecnica).toBe("string");
    expect(data.spiegazione_tecnica.length).toBeGreaterThan(0);
  });
});
