'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { Dropzone } from '@/components/dropzone';
import { PosterGrid } from '@/components/poster-grid';
import { ProgressBar } from '@/components/progress-bar';
import type { PosterJob } from '@/components/poster-card';

const LANGUAGES = [
  { value: 'Dutch', label: 'Nederlands' },
  { value: 'English', label: 'Engels' },
  { value: 'French', label: 'Frans' },
  { value: 'German', label: 'Duits' },
  { value: 'Spanish', label: 'Spaans' },
  { value: 'Italian', label: 'Italiaans' },
  { value: 'Portuguese', label: 'Portugees' },
  { value: 'Polish', label: 'Pools' },
  { value: 'Arabic', label: 'Arabisch (عربي)' },
];

const STYLES = [
  { value: 'modern minimalist with bold typography', label: 'Minimalistisch' },
  { value: 'luxury editorial, dark background, elegant serif fonts', label: 'Luxe / Editorial' },
  { value: 'bright and playful, lifestyle photography feel', label: 'Vrolijk & Levendig' },
  { value: 'clean e-commerce product shot on white background', label: 'Clean E-commerce' },
  { value: 'natural organic, earthy tones, handcrafted feel', label: 'Organisch / Naturel' },
  { value: 'technical and professional, industrial design', label: 'Technisch / Professioneel' },
];

let jobIdCounter = 0;

export default function DashboardPage() {
  const [jobs, setJobs] = useState<PosterJob[]>([]);
  const [language, setLanguage] = useState('Dutch');
  const [style, setStyle] = useState('modern minimalist with bold typography');
  const [extraPrompt, setExtraPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, visible: false });
  const settingsLoaded = useRef(false);

  // Load default settings from server
  useEffect(() => {
    if (settingsLoaded.current) return;
    settingsLoaded.current = true;
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.defaultLanguage) setLanguage(data.defaultLanguage);
        if (data.defaultStyle) setStyle(data.defaultStyle);
        if (data.defaultExtraPrompt) setExtraPrompt(data.defaultExtraPrompt);
      })
      .catch(() => {});
  }, []);

  // Keyboard shortcut: Cmd+Enter → generate
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        if (!generating) generateAll();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  function handleFiles(files: File[]) {
    const newJobs: PosterJob[] = [];
    let pending = files.length;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const id = ++jobIdCounter;
        newJobs.push({
          id,
          file,
          dataUrl: ev.target!.result as string,
          name: file.name.replace(/\.[^.]+$/, ''),
          status: 'ready',
          posterUrl: null,
          errorMsg: null,
        });
        pending--;
        if (pending === 0) {
          setJobs((prev) => [...prev, ...newJobs]);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function removeJob(id: number) {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  }

  function retryJob(id: number) {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, status: 'ready', errorMsg: null } : j))
    );
  }

  function clearAll() {
    setJobs([]);
    setProgress({ done: 0, total: 0, visible: false });
  }

  const generateAll = useCallback(async () => {
    const pending = jobs.filter((j) => j.status === 'ready' || j.status === 'error');
    if (!pending.length) {
      toast.error('Geen foto\'s om te verwerken.');
      return;
    }

    setGenerating(true);
    setProgress({ done: 0, total: pending.length, visible: true });

    let done = 0;

    for (const job of pending) {
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, status: 'loading' } : j)));

      try {
        const form = new FormData();
        form.append('image', job.file);
        form.append('language', language);
        form.append('style', style);
        form.append('extraPrompt', extraPrompt);

        const res = await fetch('/api/generate', { method: 'POST', body: form });
        const data = await res.json() as { posterUrl?: string; error?: string };

        if (!res.ok || data.error) {
          throw new Error(data.error ?? 'Onbekende fout');
        }

        setJobs((prev) =>
          prev.map((j) =>
            j.id === job.id ? { ...j, status: 'done', posterUrl: data.posterUrl! } : j
          )
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Onbekende fout';
        setJobs((prev) =>
          prev.map((j) => (j.id === job.id ? { ...j, status: 'error', errorMsg: msg } : j))
        );
      }

      done++;
      setProgress({ done, total: pending.length, visible: true });
      await new Promise((r) => setTimeout(r, 800));
    }

    setGenerating(false);
  }, [jobs, language, style, extraPrompt]);

  async function downloadAll() {
    const done = jobs.filter((j) => j.status === 'done' && j.posterUrl);
    if (!done.length) {
      toast.error('Geen klare posters om te downloaden.');
      return;
    }

    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    const folder = zip.folder('posters')!;

    await Promise.all(
      done.map(async (job) => {
        const url = job.posterUrl!;
        let blob: Blob;
        if (url.startsWith('data:')) {
          const res = await fetch(url);
          blob = await res.blob();
        } else {
          const res = await fetch(url);
          blob = await res.blob();
        }
        folder.file(`poster-${job.name}.png`, blob);
      })
    );

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const objUrl = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = `posters-${new Date().toISOString().slice(0, 10)}.zip`;
    a.click();
    URL.revokeObjectURL(objUrl);
    toast.success('ZIP gedownload');
  }

  const pendingCount = jobs.filter((j) => j.status === 'ready' || j.status === 'error').length;
  const doneCount = jobs.filter((j) => j.status === 'done').length;

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>
      {/* Page title */}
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
          Poster Generator
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--ink3)' }}>
          Upload productfoto&apos;s en genereer professionele marketing posters met Gemini AI
        </p>
      </div>

      {/* Settings row */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '150px' }}>
          <label style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Taal poster
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={selectStyle}
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '200px' }}>
          <label style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Poster stijl
          </label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            style={selectStyle}
          >
            {STYLES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '150px' }}>
          <label style={{ fontSize: '11px', fontWeight: 500, color: 'var(--ink3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Extra instructie (optioneel)
          </label>
          <input
            type="text"
            value={extraPrompt}
            onChange={(e) => setExtraPrompt(e.target.value)}
            placeholder="bijv. focus op duurzaamheid"
            style={{ ...selectStyle, backgroundImage: 'none', paddingRight: '12px' }}
          />
        </div>
      </div>

      {/* Dropzone */}
      <Dropzone onFiles={handleFiles} disabled={generating} />

      {/* Action bar */}
      {jobs.length > 0 && (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={generateAll}
            disabled={generating || pendingCount === 0}
            style={btnPrimary}
          >
            ✨ Genereer posters
            {pendingCount > 0 && (
              <span
                style={{
                  background: 'var(--ink)',
                  color: 'var(--paper)',
                  borderRadius: '20px',
                  padding: '1px 8px',
                  fontSize: '12px',
                  marginLeft: '4px',
                }}
              >
                {pendingCount}
              </span>
            )}
          </button>

          {doneCount > 0 && (
            <button onClick={downloadAll} style={btnSuccess}>
              ⬇ Download alle als ZIP
            </button>
          )}

          <button onClick={clearAll} disabled={generating} style={btnSecondary}>
            🗑 Verwijder alles
          </button>

          <span style={{ fontSize: '12px', color: 'var(--ink3)', marginLeft: 'auto' }}>
            Cmd+Enter om te genereren
          </span>
        </div>
      )}

      {/* Progress */}
      <ProgressBar done={progress.done} total={progress.total} visible={progress.visible} />

      {/* Grid */}
      <PosterGrid jobs={jobs} onRemove={removeJob} onRetry={retryJob} />
    </div>
  );
}

const selectStyle: React.CSSProperties = {
  padding: '8px 28px 8px 12px',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  fontFamily: 'var(--font-dm-sans), DM Sans, sans-serif',
  fontSize: '14px',
  background: 'var(--paper)',
  color: 'var(--ink)',
  outline: 'none',
  cursor: 'pointer',
  appearance: 'none' as const,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%239a948e' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 10px center',
};

const btnBase: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  padding: '9px 18px',
  borderRadius: '8px',
  fontFamily: 'var(--font-dm-sans), DM Sans, sans-serif',
  fontSize: '14px',
  fontWeight: 500,
  cursor: 'pointer',
  border: 'none',
  transition: 'all 0.15s',
};

const btnPrimary: React.CSSProperties = { ...btnBase, background: 'var(--accent)', color: 'white' };
const btnSuccess: React.CSSProperties = { ...btnBase, background: 'var(--success)', color: 'white' };
const btnSecondary: React.CSSProperties = { ...btnBase, background: 'var(--paper2)', color: 'var(--ink)', border: '1px solid var(--border)' };
