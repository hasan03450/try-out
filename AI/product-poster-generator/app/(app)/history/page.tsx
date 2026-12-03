import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Image from 'next/image';

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const posters = await prisma.poster.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1
          style={{
            fontFamily: 'var(--font-dm-serif), DM Serif Display, serif',
            fontSize: '1.6rem',
            color: 'var(--ink)',
            letterSpacing: '-0.02em',
            marginBottom: '4px',
          }}
        >
          Geschiedenis
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--ink3)' }}>
          {posters.length === 0
            ? 'Nog geen posters gegenereerd.'
            : `${posters.length} poster${posters.length !== 1 ? 's' : ''} opgeslagen`}
        </p>
      </div>

      {posters.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--ink3)', fontSize: '14px' }}>
          Ga naar het dashboard om je eerste poster te genereren.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {posters.map((poster) => (
            <div
              key={poster.id}
              style={{
                background: 'var(--paper)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow)',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
            >
              <div style={{ position: 'relative', width: '100%', aspectRatio: '3/4' }}>
                <Image
                  src={poster.posterUrl}
                  alt={poster.productName ?? 'Poster'}
                  fill
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid var(--border)' }}>
                <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink)', marginBottom: '2px' }}>
                  {poster.productName ?? 'Product'}
                </p>
                <p style={{ fontSize: '11px', color: 'var(--ink3)' }}>
                  {poster.language} · {new Date(poster.createdAt).toLocaleDateString('nl-NL')}
                </p>
                <a
                  href={poster.posterUrl}
                  download={`poster-${poster.id}.png`}
                  style={{
                    display: 'inline-block',
                    marginTop: '10px',
                    padding: '5px 10px',
                    background: 'var(--accent)',
                    color: 'white',
                    borderRadius: '6px',
                    fontSize: '12px',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  ⬇ Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
