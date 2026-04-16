import { test, expect, type APIRequestContext } from "@playwright/test";

const BASE_AI_RESPONSE = {
  piatto_riconosciuto: "risotto ai funghi porcini",
  confidence: 90,
  avviso_indicativo: false,
  tipo_vino: "Vino rosso",
  esempi: ["Barolo DOCG", "Barbaresco DOCG", "Chianti Classico DOCG"],
  spiegazione_semplice: "Un rosso morbido che si sposa bene con i sapori terrosi dei funghi.",
  spiegazione_tecnica: "Il Barolo, con la sua struttura tannica e le note di tartufo e rosa, bilancia perfettamente l'umami dei funghi porcini.",
};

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

test.describe("US-011: Generazione consiglio di abbinamento e spiegazioni", () => {
  test("POST con testo → struttura abbinamento completa", async ({ request }) => {
    test.skip(!process.env["OPENROUTER_API_KEY"], "Richiede OPENROUTER_API_KEY");

    const response = await request.post("/api/analizza", {
      multipart: {
        text: "risotto ai funghi porcini",
      },
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(typeof data.tipo_vino).toBe("string");
    expect(data.tipo_vino.length).toBeGreaterThan(0);

    expect(Array.isArray(data.esempi)).toBe(true);
    expect(data.esempi.length).toBeGreaterThanOrEqual(3);
    data.esempi.forEach((esempio: unknown) => {
      expect(typeof esempio).toBe("string");
      expect((esempio as string).length).toBeGreaterThan(0);
    });

    expect(typeof data.spiegazione_semplice).toBe("string");
    expect(data.spiegazione_semplice.length).toBeGreaterThan(0);

    expect(typeof data.spiegazione_tecnica).toBe("string");
    expect(data.spiegazione_tecnica.length).toBeGreaterThan(0);
  });

  test("POST con immagine → struttura abbinamento completa", async ({ request }) => {
    test.skip(!process.env["OPENROUTER_API_KEY"], "Richiede OPENROUTER_API_KEY");

    const response = await request.post("/api/analizza", {
      multipart: {
        image: {
          name: VALID_JPG_SMALL.name,
          mimeType: VALID_JPG_SMALL.mimeType,
          buffer: VALID_JPG_SMALL.buffer,
        },
      },
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(typeof data.tipo_vino).toBe("string");
    expect(data.tipo_vino.length).toBeGreaterThan(0);

    expect(Array.isArray(data.esempi)).toBe(true);
    expect(data.esempi.length).toBeGreaterThanOrEqual(3);
    data.esempi.forEach((esempio: unknown) => {
      expect(typeof esempio).toBe("string");
      expect((esempio as string).length).toBeGreaterThan(0);
    });

    expect(typeof data.spiegazione_semplice).toBe("string");
    expect(data.spiegazione_semplice.length).toBeGreaterThan(0);

    expect(typeof data.spiegazione_tecnica).toBe("string");
    expect(data.spiegazione_tecnica.length).toBeGreaterThan(0);
  });
});

test.describe("US-011: Validazione abbinamento → HTTP 422 (mock dev-only)", () => {
  const postWithMock = (request: APIRequestContext, mockOverride: Partial<typeof BASE_AI_RESPONSE>) =>
    request.post("/api/analizza", {
      headers: {
        "x-test-mock-ai-response": JSON.stringify({ ...BASE_AI_RESPONSE, ...mockOverride }),
      },
      multipart: { text: "test" },
    });

  test("tipo_vino vuoto → 422", async ({ request }) => {
    const response = await postWithMock(request, { tipo_vino: "" });
    expect(response.status()).toBe(422);
    const data = await response.json();
    expect(typeof data.error).toBe("string");
    expect(data.error.length).toBeGreaterThan(0);
  });

  test("esempi con meno di 3 vini → 422", async ({ request }) => {
    const response = await postWithMock(request, { esempi: ["Barolo DOCG", "Barbaresco DOCG"] });
    expect(response.status()).toBe(422);
    const data = await response.json();
    expect(typeof data.error).toBe("string");
  });

  test("esempi con elemento vuoto → 422", async ({ request }) => {
    const response = await postWithMock(request, { esempi: ["Barolo DOCG", "", "Chianti DOCG"] });
    expect(response.status()).toBe(422);
    const data = await response.json();
    expect(typeof data.error).toBe("string");
  });

  test("spiegazione_semplice vuota → 422", async ({ request }) => {
    const response = await postWithMock(request, { spiegazione_semplice: "" });
    expect(response.status()).toBe(422);
    const data = await response.json();
    expect(typeof data.error).toBe("string");
  });

  test("spiegazione_tecnica vuota → 422", async ({ request }) => {
    const response = await postWithMock(request, { spiegazione_tecnica: "" });
    expect(response.status()).toBe(422);
    const data = await response.json();
    expect(typeof data.error).toBe("string");
  });

  test("risposta completa e valida → 200", async ({ request }) => {
    const response = await postWithMock(request, {});
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.tipo_vino).toBe("Vino rosso");
    expect(data.esempi).toHaveLength(3);
  });
});
