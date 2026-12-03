import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { checkRateLimit } from '@/lib/rate-limit';
import { decrypt } from '@/lib/encryption';
import { generatePoster } from '@/lib/gemini';
import { prisma } from '@/lib/prisma';
import sharp from 'sharp';
import { put } from '@vercel/blob';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Niet ingelogd.' }, { status: 401 });
  }

  const { allowed, resetIn } = checkRateLimit(session.user.id);
  if (!allowed) {
    const seconds = Math.ceil(resetIn / 1000);
    return NextResponse.json(
      { error: `Te veel aanvragen. Probeer het over ${seconds} seconden opnieuw.` },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Ongeldige aanvraag.' }, { status: 400 });
  }

  const imageFile = formData.get('image');
  if (!(imageFile instanceof File)) {
    return NextResponse.json({ error: 'Geen afbeelding gevonden in de aanvraag.' }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.has(imageFile.type)) {
    return NextResponse.json(
      { error: 'Bestandstype niet ondersteund. Gebruik JPG, PNG of WEBP.' },
      { status: 400 }
    );
  }

  if (imageFile.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Bestand is te groot. Maximum is 10 MB.' }, { status: 400 });
  }

  const language = String(formData.get('language') || 'Dutch');
  const style = String(formData.get('style') || 'modern minimalist with bold typography');
  const extraPrompt = String(formData.get('extraPrompt') || '');

  // Strip EXIF and validate image with sharp
  let processedBuffer: Buffer;
  let outputMime: string;
  try {
    const rawBuffer = Buffer.from(await imageFile.arrayBuffer());
    const sharpInstance = sharp(rawBuffer).rotate(); // auto-rotate strips EXIF orientation
    const metadata = await sharpInstance.metadata();
    if (!metadata.width || !metadata.height) {
      return NextResponse.json({ error: 'Ongeldige afbeelding.' }, { status: 400 });
    }
    // Re-encode to strip all EXIF
    processedBuffer = await sharpInstance.jpeg({ quality: 90 }).toBuffer();
    outputMime = 'image/jpeg';
  } catch {
    return NextResponse.json({ error: 'Kon de afbeelding niet verwerken.' }, { status: 400 });
  }

  // Fetch encrypted API key from DB
  const settings = await prisma.settings.findUnique({
    where: { userId: session.user.id },
    select: { geminiApiKey: true },
  });

  if (!settings?.geminiApiKey) {
    return NextResponse.json(
      { error: 'Geen Gemini API key ingesteld. Ga naar Instellingen om je key toe te voegen.' },
      { status: 400 }
    );
  }

  let apiKey: string;
  try {
    apiKey = decrypt(settings.geminiApiKey);
  } catch {
    return NextResponse.json(
      { error: 'Fout bij het ontsleutelen van de API key. Sla de key opnieuw op in Instellingen.' },
      { status: 500 }
    );
  }

  let posterBuffer: Buffer;
  try {
    posterBuffer = await generatePoster({
      imageBuffer: processedBuffer,
      mimeType: outputMime,
      language,
      style,
      extraPrompt,
      apiKey,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Onbekende fout bij het genereren.';
    return NextResponse.json({ error: message }, { status: 500 });
  }

  // Dev fallback: no Blob token → return base64 directly
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    const b64 = posterBuffer.toString('base64');
    return NextResponse.json({ posterUrl: `data:image/png;base64,${b64}` });
  }

  // Upload orignal + poster to Vercel Blob
  const timestamp = Date.now();
  const [originalBlob, posterBlob] = await Promise.all([
    put(`originals/${session.user.id}/${timestamp}.jpg`, processedBuffer, {
      access: 'public',
      contentType: 'image/jpeg',
    }),
    put(`posters/${session.user.id}/${timestamp}.png`, posterBuffer, {
      access: 'public',
      contentType: 'image/png',
    }),
  ]);

  const poster = await prisma.poster.create({
    data: {
      userId: session.user.id,
      originalUrl: originalBlob.url,
      posterUrl: posterBlob.url,
      language,
      style,
    },
  });

  return NextResponse.json({ posterUrl: posterBlob.url, posterId: poster.id });
}
