import { NextRequest } from 'next/server';
import { analizzaPiatto } from '@/lib/openrouter';
import type { RisultatoAbbinamento } from '@/types';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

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
    const stream = await analizzaPiatto(imageBase64, imageType, text);
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    const chunks: string[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
    const rawJson = chunks.join('');

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      return new Response(
        JSON.stringify({ error: 'Risposta AI non valida: JSON malformato.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (typeof parsed !== 'object' || parsed === null || 'error' in parsed) {
      return new Response(
        JSON.stringify({ error: 'Errore durante l\'analisi AI.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const data = parsed as RisultatoAbbinamento;

    data.confidence = Math.round(Math.max(0, Math.min(100, data.confidence)));

    return new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Errore interno';
    return new Response(
      JSON.stringify({ error: `Errore durante l'analisi: ${message}` }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
