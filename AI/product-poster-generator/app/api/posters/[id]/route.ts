import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { del } from '@vercel/blob';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Niet ingelogd.' }, { status: 401 });
  }

  const { id } = await params;

  const poster = await prisma.poster.findUnique({
    where: { id },
    select: { userId: true, posterUrl: true, originalUrl: true },
  });

  if (!poster) {
    return NextResponse.json({ error: 'Poster niet gevonden.' }, { status: 404 });
  }

  if (poster.userId !== session.user.id) {
    return NextResponse.json({ error: 'Geen toegang.' }, { status: 403 });
  }

  // Delete from Blob storage if token present
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    await Promise.allSettled([
      del(poster.posterUrl),
      del(poster.originalUrl),
    ]);
  }

  await prisma.poster.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
