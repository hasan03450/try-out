import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { encrypt, maskKey, isMaskedKey } from '@/lib/encryption';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Niet ingelogd.' }, { status: 401 });
  }

  const settings = await prisma.settings.findUnique({
    where: { userId: session.user.id },
  });

  return NextResponse.json({
    geminiApiKey: settings?.geminiApiKey ? maskKey('placeholder') : null,
    hasApiKey: !!settings?.geminiApiKey,
    defaultLanguage: settings?.defaultLanguage ?? 'Dutch',
    defaultStyle: settings?.defaultStyle ?? 'modern minimalist with bold typography',
    defaultExtraPrompt: settings?.defaultExtraPrompt ?? '',
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Niet ingelogd.' }, { status: 401 });
  }

  const body = await req.json() as {
    geminiApiKey?: string;
    defaultLanguage?: string;
    defaultStyle?: string;
    defaultExtraPrompt?: string;
  };

  const updates: {
    defaultLanguage?: string;
    defaultStyle?: string;
    defaultExtraPrompt?: string;
    geminiApiKey?: string;
  } = {};

  if (body.defaultLanguage !== undefined) updates.defaultLanguage = body.defaultLanguage;
  if (body.defaultStyle !== undefined) updates.defaultStyle = body.defaultStyle;
  if (body.defaultExtraPrompt !== undefined) updates.defaultExtraPrompt = body.defaultExtraPrompt;

  // Only encrypt and store if the key is not the masked placeholder
  if (body.geminiApiKey && !isMaskedKey(body.geminiApiKey)) {
    updates.geminiApiKey = encrypt(body.geminiApiKey);
  }

  await prisma.settings.upsert({
    where: { userId: session.user.id },
    update: updates,
    create: {
      userId: session.user.id,
      ...updates,
    },
  });

  return NextResponse.json({ ok: true });
}
