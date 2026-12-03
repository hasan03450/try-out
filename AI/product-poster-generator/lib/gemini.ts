import { buildPrompt, type PromptOptions } from './prompts';

const MODEL = 'gemini-3-pro-image-preview';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

interface GeminiOptions extends PromptOptions {
  imageBuffer: Buffer;
  mimeType: string;
  apiKey: string;
}

export async function generatePoster(options: GeminiOptions): Promise<Buffer> {
  const { imageBuffer, mimeType, apiKey, ...promptOptions } = options;

  const prompt = buildPrompt(promptOptions);
  const base64 = imageBuffer.toString('base64');

  const response = await fetch(`${API_BASE}/${MODEL}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64 } },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
        imageConfig: {
          aspectRatio: '3:4',
          imageSize: '2K',
        },
      },
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({})) as { error?: { message?: string } };
    const rawMsg = err.error?.message ?? `HTTP ${response.status}`;
    throw new Error(mapGeminiError(rawMsg, response.status));
  }

  const data = await response.json() as {
    candidates?: Array<{
      content?: { parts?: Array<{ inlineData?: { data?: string }; inline_data?: { data?: string }; text?: string }> };
      finishReason?: string;
    }>;
  };

  const parts = data.candidates?.[0]?.content?.parts ?? [];

  for (const part of parts) {
    const inline = part.inlineData ?? part.inline_data;
    if (inline?.data) {
      return Buffer.from(inline.data, 'base64');
    }
  }

  const textPart = parts.find((p) => p.text);
  const finishReason = data.candidates?.[0]?.finishReason ?? '';
  const reason = textPart?.text ?? finishReason ?? 'Geen afbeelding ontvangen';
  throw new Error(`Geen poster gegenereerd: ${reason.substring(0, 200)}`);
}

function mapGeminiError(msg: string, status: number): string {
  if (msg.includes('API key') || msg.includes('API_KEY')) {
    return 'Ongeldige Gemini API key. Controleer je sleutel op aistudio.google.com.';
  }
  if (msg.includes('quota') || msg.includes('QUOTA') || msg.includes('rate')) {
    return 'Quota of rate limit bereikt. Wacht 30 seconden of upgrade je Google AI Studio plan.';
  }
  if (msg.includes('billing') || msg.includes('BILLING')) {
    return 'Betaalmethode vereist. Stel facturering in op aistudio.google.com voor image generation met dit model.';
  }
  if (msg.includes('not found') || msg.includes('NOT_FOUND') || status === 404) {
    return 'Model niet beschikbaar in jouw regio. Controleer je Google AI Studio account.';
  }
  if (msg.includes('safety') || msg.includes('SAFETY')) {
    return 'De afbeelding is geblokkeerd door veiligheidsfilters. Probeer een andere foto.';
  }
  return `Gemini API fout: ${msg}`;
}
