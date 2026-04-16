import { NextRequest } from 'next/server';
import { analizzaPiatto } from '@/lib/openrouter';
import { SOGLIA_CONFIDENZA_BASSA } from '@/lib/constants';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function validaAbbinamento(data: unknown): string | null {
  if (!data || typeof data !== 'object') return 'Risposta AI non è un oggetto JSON valido.';
  const d = data as Record<string, unknown>;

  if (typeof d['tipo_vino'] !== 'string' || d['tipo_vino'].trim().length === 0) {
    return 'Campo "tipo_vino" mancante o vuoto.';
  }
  if (!Array.isArray(d['esempi']) || d['esempi'].length < 3) {
    return 'Campo "esempi" deve contenere almeno 3 vini.';
  }
  for (const esempio of d['esempi']) {
    if (typeof esempio !== 'string' || esempio.trim().length === 0) {
      return 'Tutti gli elementi di "esempi" devono essere stringhe non vuote.';
    }
  }
  if (typeof d['spiegazione_semplice'] !== 'string' || d['spiegazione_semplice'].trim().length === 0) {
    return 'Campo "spiegazione_semplice" mancante o vuoto.';
  }
  if (typeof d['spiegazione_tecnica'] !== 'string' || d['spiegazione_tecnica'].trim().length === 0) {
    return 'Campo "spiegazione_tecnica" mancante o vuoto.';
  }
  return null;
}

function applicaSogliaAvvisoIndicativo(data: Record<string, unknown>): Record<string, unknown> {
  const confidence = typeof data['confidence'] === 'number' ? data['confidence'] : 0;
  return { ...data, avviso_indicativo: confidence < SOGLIA_CONFIDENZA_BASSA };
}

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return new Response(
      JSON.stringify({ error: "Fornire almeno un'immagine o un testo per analizzare il piatto." }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const imageField = formData.get('image');
  const textField = formData.get('text');

  const imageFile = imageField instanceof File ? imageField : null;
  const hasImage = imageFile !== null && imageFile.size > 0;
  const hasText = typeof textField === 'string' && textField.trim().length > 0;

  if (!hasImage && !hasText) {
    return new Response(
      JSON.stringify({ error: "Fornire almeno un'immagine o un testo per analizzare il piatto." }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let imageBase64: string | undefined;
  let imageType: string | undefined;

  if (hasImage && imageFile) {
    if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
      return new Response(
        JSON.stringify({ error: 'Formato immagine non supportato. Usa JPEG, PNG o WebP.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (imageFile.size > MAX_IMAGE_BYTES) {
      return new Response(
        JSON.stringify({ error: 'Immagine troppo grande. Dimensione massima: 10 MB.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    const arrayBuffer = await imageFile.arrayBuffer();
    imageBase64 = Buffer.from(arrayBuffer).toString('base64');
    imageType = imageFile.type;
  }

  const text = hasText && typeof textField === 'string' ? textField.trim() : undefined;

  try {
    const mockHeader = process.env.NODE_ENV !== 'production'
      ? request.headers.get('x-test-mock-ai-response')
      : null;

    if (mockHeader !== null) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(mockHeader);
      } catch {
        return new Response(
          JSON.stringify({ error: 'Header x-test-mock-ai-response non è JSON valido.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const erroreValidazione = validaAbbinamento(parsed);
      if (erroreValidazione !== null) {
        return new Response(
          JSON.stringify({ error: erroreValidazione }),
          { status: 422, headers: { 'Content-Type': 'application/json' } }
        );
      }

      const normalizzato = applicaSogliaAvvisoIndicativo(parsed as Record<string, unknown>);
      const encoder = new TextEncoder();
      const mockStream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(encoder.encode(JSON.stringify(normalizzato)));
          controller.close();
        },
      });
      return new Response(mockStream, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const stream = await analizzaPiatto(imageBase64, imageType, text);
    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Errore interno';
    return new Response(
      JSON.stringify({ error: `Errore durante l'analisi: ${message}` }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
