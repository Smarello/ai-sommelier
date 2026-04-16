import OpenAI from 'openai';

export const openRouterClient = new OpenAI({
  baseURL: process.env.OPENROUTER_BASE_URL,
  apiKey: process.env.OPENROUTER_API_KEY,
});

export const openRouterModel: string = process.env.OPENROUTER_MODEL ?? '';

const SYSTEM_PROMPT = `Sei un sommelier esperto. Analizza il piatto fornito (tramite immagine e/o descrizione testuale) e rispondi ESCLUSIVAMENTE con un oggetto JSON valido, senza markdown, senza backtick, senza testo aggiuntivo.

Il JSON deve rispettare esattamente questa struttura:
{
  "piatto_riconosciuto": "nome completo del piatto in italiano (es. 'risotto ai funghi porcini', 'tagliata di manzo con rucola', 'spaghetti alle vongole')",
  "confidence": numero intero da 0 a 100 che indica quanto sei sicuro del riconoscimento,
  "avviso_indicativo": booleano true se confidence è inferiore a 70, altrimenti false,
  "tipo_vino": "descrizione del tipo di vino consigliato (es. rosso strutturato, bianco fresco, rosato secco)",
  "esempi": ["almeno 3 vini italiani specifici con produttore o denominazione"],
  "spiegazione_semplice": "spiegazione dell'abbinamento in linguaggio semplice e accessibile",
  "spiegazione_tecnica": "spiegazione tecnica dell'abbinamento per appassionati (tannini, acidità, struttura, ecc.)"
}

Regole per piatto_riconosciuto:
- Scrivi sempre il nome completo del piatto in italiano, con ingredienti principali (es. "risotto ai funghi porcini", non solo "risotto").
- Se l'input è solo testo, identifica il piatto dalla descrizione testuale con la stessa logica usata per le immagini.
- Se il piatto non è identificabile con certezza, scrivi la miglior ipotesi in italiano e abbassa il confidence di conseguenza.

Regole per confidence (autovalutazione autonoma):
- Valuta la tua certezza di riconoscimento su una scala 0–100 considerando: qualità e chiarezza dell'immagine (se presente), chiarezza della descrizione testuale, ambiguità degli ingredienti visibili o descritti, presenza di elementi contraddittori.
- Confidence alta (≥80): piatto chiaramente identificabile da immagine nitida o descrizione precisa.
- Confidence media (50–79): piatto probabile ma con qualche ambiguità (immagine sfocata, descrizione parziale, ingredienti comuni a più piatti).
- Confidence bassa (<50): piatto difficilmente identificabile (immagine non di cibo, testo troppo vago, ingredienti generici).
- Il valore deve essere un numero intero (nessuna virgola decimale).

Regole generali:
- Tutti i vini in "esempi" devono essere italiani (DOC, DOCG o IGT italiani).
- "esempi" deve contenere almeno 3 vini.
- "avviso_indicativo" deve essere true se e solo se "confidence" è minore di 70.
- Non aggiungere mai testo fuori dal JSON.`;

export async function analizzaPiatto(
  imageBase64?: string,
  imageType?: string,
  text?: string,
): Promise<ReadableStream<Uint8Array>> {
  const userContent: OpenAI.Chat.ChatCompletionContentPart[] = [];

  if (imageBase64 && imageType) {
    userContent.push({
      type: 'image_url',
      image_url: {
        url: `data:${imageType};base64,${imageBase64}`,
      },
    });
  }

  if (text) {
    userContent.push({ type: 'text', text });
  }

  const sdkStream = await openRouterClient.chat.completions.create({
    model: openRouterModel,
    stream: true,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userContent },
    ],
  });

  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of sdkStream) {
          const delta = chunk.choices[0]?.delta?.content;
          if (delta) {
            controller.enqueue(encoder.encode(delta));
          }
        }
        controller.close();
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Errore sconosciuto';
        controller.enqueue(
          encoder.encode(JSON.stringify({ error: `Errore durante l'analisi: ${message}` }))
        );
        controller.close();
      }
    },
  });
}
