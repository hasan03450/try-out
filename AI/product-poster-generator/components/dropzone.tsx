'use client';

import { useRef, useState } from 'react';

interface DropzoneProps {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}

export function Dropzone({ onFiles, disabled }: DropzoneProps) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    if (disabled) return;
    const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    if (files.length) onFiles(files);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    if (files.length) onFiles(files);
    e.target.value = '';
  }

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      style={{
        border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--paper3)'}`,
        borderRadius: 'var(--radius)',
        padding: '3rem 2rem',
        textAlign: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s',
        background: dragOver ? '#fdf6f2' : 'var(--paper2)',
        marginBottom: '1.5rem',
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={handleChange}
        disabled={disabled}
      />

      <div
        style={{
          width: '48px',
          height: '48px',
          background: 'var(--paper3)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1rem',
          fontSize: '22px',
        }}
      >
        📸
      </div>
      <p
        style={{
          fontFamily: 'var(--font-dm-serif), DM Serif Display, serif',
          fontSize: '1.15rem',
          marginBottom: '0.3rem',
          color: 'var(--ink)',
        }}
      >
        Sleep productfoto&apos;s hierheen
      </p>
      <p style={{ fontSize: '13px', color: 'var(--ink3)' }}>
        Of klik om te bladeren · JPG, PNG, WEBP · Meerdere tegelijk · Max 10 MB
      </p>
    </div>
  );
}
