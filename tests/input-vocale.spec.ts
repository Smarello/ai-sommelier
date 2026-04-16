import { test, expect } from "@playwright/test";

function installMockSpeechRecognition() {
  return () => {
    class MockSpeechRecognition {
      lang = "";
      interimResults = false;
      continuous = false;
      onresult: ((event: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      onerror: ((event: unknown) => void) | null = null;
      start() {
        (window as unknown as { __mockRecognition?: MockSpeechRecognition }).__mockRecognition = this;
      }
      stop() {
        this.onend?.();
      }
      abort() {
        this.onend?.();
      }
    }
    (window as unknown as { SpeechRecognition: typeof MockSpeechRecognition }).SpeechRecognition =
      MockSpeechRecognition;
    (
      window as unknown as { webkitSpeechRecognition: typeof MockSpeechRecognition }
    ).webkitSpeechRecognition = MockSpeechRecognition;
  };
}

function removeSpeechRecognition() {
  return () => {
    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
    delete (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
  };
}

async function fireTranscript(
  page: import("@playwright/test").Page,
  testo: string,
  isFinal = true
) {
  await page.evaluate(
    ({ testo, isFinal }) => {
      const rec = (
        window as unknown as {
          __mockRecognition?: {
            onresult: ((event: unknown) => void) | null;
          };
        }
      ).__mockRecognition;
      if (!rec || !rec.onresult) throw new Error("Mock recognition non avviato");
      rec.onresult({
        resultIndex: 0,
        results: {
          0: { 0: { transcript: testo }, isFinal, length: 1 },
          length: 1,
        },
      });
    },
    { testo, isFinal }
  );
}

async function fireEnd(page: import("@playwright/test").Page) {
  await page.evaluate(() => {
    const rec = (
      window as unknown as {
        __mockRecognition?: { onend: (() => void) | null };
      }
    ).__mockRecognition;
    rec?.onend?.();
  });
}

test.describe("US-007: Input vocale", () => {
  test("browser senza Web Speech API — pulsante microfono assente", async ({ page }) => {
    await page.addInitScript(removeSpeechRecognition());
    await page.goto("/");

    await expect(page.getByPlaceholder(/descrivi il tuo piatto/i)).toBeVisible();

    const micButton = page.getByRole("button", { name: /avvia trascrizione vocale/i });
    await expect(micButton).toHaveCount(0);
  });

  test("trascrizione vocale — testo appare nel textarea e CTA si abilita", async ({ page }) => {
    await page.addInitScript(installMockSpeechRecognition());
    await page.goto("/");

    const micButton = page.getByRole("button", { name: /avvia trascrizione vocale/i });
    await expect(micButton).toBeVisible();

    const cta = page.getByRole("button", { name: /scopri il vino/i });
    await expect(cta).toBeDisabled();

    await micButton.click();

    const stopButton = page.getByRole("button", { name: /ferma trascrizione vocale/i });
    await expect(stopButton).toBeVisible();

    await fireTranscript(page, "branzino al forno con patate");

    const textarea = page.getByPlaceholder(/descrivi il tuo piatto/i);
    await expect(textarea).toHaveValue("branzino al forno con patate");
    await expect(cta).toBeEnabled();
  });

  test("stop automatico — pulsante torna a idle, testo resta nel campo", async ({ page }) => {
    await page.addInitScript(installMockSpeechRecognition());
    await page.goto("/");

    const micButton = page.getByRole("button", { name: /avvia trascrizione vocale/i });
    await micButton.click();

    await fireTranscript(page, "tagliatelle al ragù");
    await fireEnd(page);

    await expect(
      page.getByRole("button", { name: /avvia trascrizione vocale/i })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /ferma trascrizione vocale/i })
    ).toHaveCount(0);

    const textarea = page.getByPlaceholder(/descrivi il tuo piatto/i);
    await expect(textarea).toHaveValue("tagliatelle al ragù");
  });

  test("input vocale + invio — CTA porta a /risultato", async ({ page }) => {
    await page.addInitScript(installMockSpeechRecognition());
    await page.route("**/api/analizza", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          piatto_riconosciuto: "tagliatelle al ragù",
          confidence: 92,
          avviso_indicativo: false,
          tipo_vino: "Vino rosso",
          esempi: ["Barbera d'Alba", "Chianti Classico", "Montepulciano d'Abruzzo"],
          spiegazione_semplice: "Si abbina bene.",
          spiegazione_tecnica: "Tannini equilibrati.",
        }),
      });
    });
    await page.goto("/");

    await page.getByRole("button", { name: /avvia trascrizione vocale/i }).click();
    await fireTranscript(page, "tagliatelle al ragù");
    await fireEnd(page);

    const cta = page.getByRole("button", { name: /scopri il vino/i });
    await expect(cta).toBeEnabled();
    await cta.click();

    await expect(page).toHaveURL(/\/risultato/);
  });
});
