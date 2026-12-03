'use client';

import Image from 'next/image';
import { toast } from 'sonner';

export interface PosterJob {
  id: number;
  file: File;
  dataUrl: string;
  name: string;
  status: 'ready' | 'loading' | 'done' | 'error';
  posterUrl: string | null;
  errorMsg: string | null;
}

interface PosterCardProps {
  job: PosterJob;
  onRemove: (id: number) => void;
  onRetry: (id: number) => void;
}

export function PosterCard({ job, onRemove, onRetry }: PosterCardProps) {
  function downloadSingle() {
    if (!job.posterUrl) return;

    if (job.posterUrl.startsWith('data:')) {
      const a = document.createElement('a');
      a.href = job.posterUrl;
      a.download = `poster-${job.name}.png`;
      a.click();
    } else {
      fetch(job.posterUrl)
        .then((r) => r.blob())
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `poster-${job.name}.png`;
          a.click();
          URL.revokeObjectURL(url);
        });
    }
    toast.success('Poster gedownload');
  }

  const imgSrc = job.status === 'done' && job.posterUrl ? job.posterUrl : job.dataUrl;

  return (
    <div
      className="animate-fade-up"
      style={{
        background: 'var(--paper)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow)',
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-3px)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(26,23,20,0.12)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow)';
      }}
    >
      {/* Image area */}
      <div style={{ position: 'relative', width: '100%', aspectRatio: '3/4', background: 'var(--paper2)' }}>
        {job.status === 'loading' ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              color: 'var(--ink3)',
              fontSize: '13px',
            }}
          >
            <div
              style={{
                width: '28px',
                height: '28px',
                border: '2px solid var(--paper3)',
                borderTopColor: 'var(--accent)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            Poster genereren…
          </div>
        ) : (
          <>
            <Image
              src={imgSrc}
              alt={job.name}
              fill
              style={{ objectFit: 'cover' }}
              unoptimized={imgSrc.startsWith('data:')}
            />
            {job.status !== 'done' && (
              <span
                style={{
                  position: 'absolute',
                  top: 8,
                  left: 8,
                  background: 'rgba(26,23,20,0.7)',
                  color: 'white',
                  borderRadius: '6px',
                  padding: '3px 7px',
                  fontSize: '11px',
                  backdropFilter: 'blur(4px)',
                }}
              >
                Origineel
              </span>
            )}
          </>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid var(--border)' }}>
        <p
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--ink)',
            marginBottom: '2px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {job.name}
        </p>
        <p
          style={{
            fontSize: '12px',
            color:
              job.status === 'done'
                ? 'var(--success)'
                : job.status === 'error'
                ? '#c0392b'
                : 'var(--ink3)',
            marginBottom: '10px',
          }}
        >
          {job.status === 'ready' && 'Klaar om te genereren'}
          {job.status === 'loading' && 'Bezig met genereren…'}
          {job.status === 'done' && '✓ Poster gegenereerd'}
          {job.status === 'error' && `✗ ${job.errorMsg ?? 'Fout'}`}
        </p>

        <div style={{ display: 'flex', gap: '6px' }}>
          {job.status === 'done' && (
            <button
              onClick={downloadSingle}
              style={{
                flex: 1,
                padding: '5px 10px',
                background: 'var(--accent)',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'opacity 0.15s',
              }}
            >
              ⬇ Download
            </button>
          )}
          {job.status === 'error' && (
            <button
              onClick={() => onRetry(job.id)}
              style={{
                flex: 1,
                padding: '5px 10px',
                background: 'var(--paper2)',
                color: 'var(--ink)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              ↺ Opnieuw
            </button>
          )}
          <button
            onClick={() => onRemove(job.id)}
            style={{
              flex: job.status === 'done' || job.status === 'error' ? 'none' : 1,
              padding: '5px 10px',
              background: 'var(--paper2)',
              color: 'var(--ink)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Verwijder
          </button>
        </div>
      </div>
    </div>
  );
}
