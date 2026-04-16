import { test, expect, type APIRequestContext } from "@playwright/test";
import { SOGLIA_CONFIDENZA_BASSA } from "@/lib/constants";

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

const postWithMock = (request: APIRequestContext, mockOverride: Partial<typeof BASE_AI_RESPONSE>) =>
  request.post("/api/analizza", {
    headers: {
      "x-test-mock-ai-response": JSON.stringify({ ...BASE_AI_RESPONSE, ...mockOverride }),
    },
    multipart: { text: "test" },
  });

test.describe("US-012: Gestione confidenza bassa — logica soglia (mock dev-only)", () => {
  test("confidence 65 → avviso_indicativo true (override server anche se mock dice false)", async ({ request }) => {
    const response = await postWithMock(request, { confidence: 65, avviso_indicativo: false });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.avviso_indicativo).toBe(true);
    expect(data.confidence).toBe(65);
  });

  test("confidence 69 → avviso_indicativo true", async ({ request }) => {
    const response = await postWithMock(request, { confidence: 69, avviso_indicativo: false });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.avviso_indicativo).toBe(true);
  });

  test("confidence 70 → avviso_indicativo false", async ({ request }) => {
    const response = await postWithMock(request, { confidence: 70, avviso_indicativo: true });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.avviso_indicativo).toBe(false);
  });

  test("confidence 71 → avviso_indicativo false", async ({ request }) => {
    const response = await postWithMock(request, { confidence: 71, avviso_indicativo: true });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.avviso_indicativo).toBe(false);
  });

  test("confidence 0 → avviso_indicativo true", async ({ request }) => {
    const response = await postWithMock(request, { confidence: 0 });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.avviso_indicativo).toBe(true);
  });

  test("confidence 100 → avviso_indicativo false", async ({ request }) => {
    const response = await postWithMock(request, { confidence: 100 });
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.avviso_indicativo).toBe(false);
  });
});

test.describe("US-012: Gestione confidenza bassa — coerenza relazionale via API live", () => {
  test("POST con testo → avviso_indicativo è boolean e coerente con confidence", async ({ request }) => {
    test.skip(!process.env["OPENROUTER_API_KEY"], "Richiede OPENROUTER_API_KEY");

    const response = await request.post("/api/analizza", {
      multipart: {
        text: "risotto ai funghi porcini",
      },
    });

    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(typeof data.avviso_indicativo).toBe("boolean");
    expect(data.avviso_indicativo).toBe(data.confidence < SOGLIA_CONFIDENZA_BASSA);
  });

  test("POST con immagine → avviso_indicativo è boolean e coerente con confidence", async ({ request }) => {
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

    expect(typeof data.avviso_indicativo).toBe("boolean");
    expect(data.avviso_indicativo).toBe(data.confidence < SOGLIA_CONFIDENZA_BASSA);
  });
});
