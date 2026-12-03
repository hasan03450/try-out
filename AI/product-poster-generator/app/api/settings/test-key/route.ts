import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Niet ingelogd.' }, { status: 401 });
  }

  const { apiKey } = await req.json() as { apiKey?: string };
  if (!apiKey?.trim()) {
    return NextResponse.json({ error: 'Geen API key opgegeven.' }, { status: 400 });
  }

  // Use models.list endpoint — no charge, just validates the key
  const response = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1',
    {
      headers: { 'x-goog-api-key': apiKey.trim() },
    }
  );

  if (response.ok) {
    return NextResponse.json({ valid: true });
  }

  const err = await response.json().catch(() => ({})) as { error?: { message?: string } };
  const msg = err.error?.message ?? `HTTP ${response.status}`;

  if (msg.includes('API key') || msg.includes('API_KEY') || response.status === 400 || response.status === 403) {
    return NextResponse.json({ valid: false, error: 'Ongeldige API key.' });
  }

  return NextResponse.json({ valid: false, error: `Kon key niet verifiëren: ${msg}` });
}
