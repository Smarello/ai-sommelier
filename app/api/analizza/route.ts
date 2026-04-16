import { NextRequest } from 'next/server';
import { analizzaPiatto } from '@/lib/openrouter';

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
    const mockHeader = process.env.NODE_ENV !== 'production'
      ? request.headers.get('x-test-mock-ai-response')
      : null;

    if (mockHeader !== null) {
      try {
        JSON.parse(mockHeader);
      } catch {
        return new Response(
          JSON.stringify({ error: 'Header x-test-mock-ai-response non è JSON valido.' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      const encoder = new TextEncoder();
      const mockStream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(encoder.encode(mockHeader));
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
