import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Niet ingelogd.' }, { status: 401 });
  }

  const posters = await prisma.poster.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: {
      id: true,
      posterUrl: true,
      originalUrl: true,
      language: true,
      style: true,
      productName: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ posters });
}
