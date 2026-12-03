'use client';

import { PosterCard, type PosterJob } from './poster-card';

interface PosterGridProps {
  jobs: PosterJob[];
  onRemove: (id: number) => void;
  onRetry: (id: number) => void;
}

export function PosterGrid({ jobs, onRemove, onRetry }: PosterGridProps) {
  if (jobs.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '3rem 1rem',
          color: 'var(--ink3)',
          fontSize: '14px',
        }}
      >
        Geen posters nog. Sleep een productfoto hierheen om te beginnen.
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '1.5rem',
      }}
    >
      {jobs.map((job) => (
        <PosterCard key={job.id} job={job} onRemove={onRemove} onRetry={onRetry} />
      ))}
    </div>
  );
}
