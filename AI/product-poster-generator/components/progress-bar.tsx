interface ProgressBarProps {
  done: number;
  total: number;
  visible: boolean;
}

export function ProgressBar({ done, total, visible }: ProgressBarProps) {
  if (!visible) return null;

  const pct = total > 0 ? (done / total) * 100 : 0;
  const label =
    done === total
      ? `✓ Alle ${total} posters klaar!`
      : `Poster ${done + 1} van ${total} genereren…`;

  return (
    <div
      style={{
        background: 'var(--paper2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '1rem 1.25rem',
        marginBottom: '1.5rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '13px',
          color: 'var(--ink2)',
          marginBottom: '8px',
        }}
      >
        <span>{label}</span>
        <span>
          {done} / {total}
        </span>
      </div>
      <div
        style={{
          height: '4px',
          background: 'var(--paper3)',
          borderRadius: '2px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            background: 'var(--accent)',
            borderRadius: '2px',
            width: `${pct}%`,
            transition: 'width 0.4s ease',
          }}
        />
      </div>
    </div>
  );
}
