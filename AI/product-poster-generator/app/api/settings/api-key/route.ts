import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Niet ingelogd.' }, { status: 401 });
  }

  await prisma.settings.upsert({
    where: { userId: session.user.id },
    update: { geminiApiKey: null },
    create: { userId: session.user.id, geminiApiKey: null },
  });

  return NextResponse.json({ ok: true });
}
