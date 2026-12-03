'use client';

import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { signOut } from 'next-auth/react';
import Image from 'next/image';

interface SettingsData {
  hasApiKey: boolean;
  defaultLanguage: string;
  defaultStyle: string;
  defaultExtraPrompt: string;
}

interface SettingsFormProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
  initialSettings: SettingsData;
}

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

export function SettingsForm({ user, initialSettings }: SettingsFormProps) {
  const [hasApiKey, setHasApiKey] = useState(initialSettings.hasApiKey);
  const [editingKey, setEditingKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [testingKey, setTestingKey] = useState(false);

  const [defaultLanguage, setDefaultLanguage] = useState(initialSettings.defaultLanguage);
  const [defaultStyle, setDefaultStyle] = useState(initialSettings.defaultStyle);
  const [defaultExtraPrompt, setDefaultExtraPrompt] = useState(initialSettings.defaultExtraPrompt);
  const [saving, setSaving] = useState(false);

  const settingsDirty = useRef(false);

  useEffect(() => {
    settingsDirty.current = true;
  }, [defaultLanguage, defaultStyle, defaultExtraPrompt]);

  // Keyboard shortcut: Cmd+S to save
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        saveDefaults();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  async function saveApiKey() {
    if (!apiKeyInput.trim()) {
      toast.error('Vul een API key in.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geminiApiKey: apiKeyInput.trim() }),
      });
      if (!res.ok) throw new Error();
      setHasApiKey(true);
      setEditingKey(false);
      setApiKeyInput('');
      toast.success('API key opgeslagen');
    } catch {
      toast.error('Kon de API key niet opslaan. Probeer opnieuw.');
    } finally {
      setSaving(false);
    }
  }

  async function removeApiKey() {
    if (!confirm('Weet je zeker dat je de API key wilt verwijderen?')) return;
    const res = await fetch('/api/settings/api-key', { method: 'DELETE' });
    if (res.ok) {
      setHasApiKey(false);
      toast.success('API key verwijderd');
    } else {
      toast.error('Kon de key niet verwijderen.');
    }
  }

  async function testApiKey() {
    const keyToTest = apiKeyInput.trim() || (hasApiKey ? '__saved__' : '');
    if (!keyToTest) {
      toast.error('Vul eerst een API key in.');
      return;
    }

    setTestingKey(true);
    try {
      const res = await fetch('/api/settings/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKeyInput.trim() || 'TEST_SAVED' }),
      });
      const data = await res.json() as { valid?: boolean; error?: string };
      if (data.valid) {
        toast.success('API key is geldig ✓');
      } else {
        toast.error(data.error ?? 'Ongeldige key');
      }
    } catch {
      toast.error('Kon de key niet testen. Controleer je internetverbinding.');
    } finally {
      setTestingKey(false);
    }
  }

  async function saveDefaults() {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ defaultLanguage, defaultStyle, defaultExtraPrompt }),
      });
      if (!res.ok) throw new Error();
      toast.success('Instellingen opgeslagen');
      settingsDirty.current = false;
    } catch {
      toast.error('Kon de instellingen niet opslaan.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteAllPosters() {
    if (!confirm('Weet je zeker dat je ALLE posters wilt verwijderen? Dit kan niet ongedaan worden gemaakt.')) return;
    const res = await fetch('/api/posters', { method: 'GET' });
    const data = await res.json() as { posters?: Array<{ id: string }> };
    const posters = data.posters ?? [];
    await Promise.all(posters.map((p) => fetch(`/api/posters/${p.id}`, { method: 'DELETE' })));
    toast.success(`${posters.length} posters verwijderd`);
  }

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '2.5rem 1.5rem 4rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1
          style={{
            fontFamily: 'var(--font-dm-serif), DM Serif Display, serif',
            fontSize: '1.6rem',
            color: 'var(--ink)',
            letterSpacing: '-0.02em',
            marginBottom: '4px',
          }}
        >
          Instellingen
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--ink3)' }}>
          Beheer je API key en standaardinstellingen · Cmd+S om op te slaan
        </p>
      </div>

      {/* API Key section */}
      <section style={sectionStyle}>
        <h2 style={sectionTitle}>API Key</h2>
        <p style={sectionDesc}>
          Gebruikt server-side, versleuteld opgeslagen met AES-256-GCM. Nooit zichtbaar in je browser na opslaan.{' '}
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--accent)', textDecoration: 'none' }}
          >
            Haal je key op via aistudio.google.com
          </a>
          .
        </p>

        {hasApiKey && !editingKey ? (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginTop: '1rem' }}>
            <div style={maskedKeyStyle}>AIza••••••••••••••••</div>
            <button onClick={() => setEditingKey(true)} style={btnSmallSecondary}>Bewerken</button>
            <button onClick={removeApiKey} style={{ ...btnSmallSecondary, color: '#c0392b' }}>Verwijderen</button>
          </div>
        ) : (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="AIza..."
                  style={{ ...inputStyle, width: '100%', paddingRight: '44px' }}
                  autoComplete="off"
                />
                <button
                  onClick={() => setShowKey((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--ink3)',
                    fontSize: '13px',
                  }}
                >
                  {showKey ? '🙈' : '👁'}
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button onClick={saveApiKey} disabled={saving} style={btnPrimary}>
                {saving ? 'Opslaan…' : 'Opslaan'}
              </button>
              <button onClick={testApiKey} disabled={testingKey || !apiKeyInput.trim()} style={btnSecondary}>
                {testingKey ? 'Testen…' : 'Test verbinding'}
              </button>
              {editingKey && (
                <button onClick={() => { setEditingKey(false); setApiKeyInput(''); }} style={btnSecondary}>
                  Annuleren
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Defaults section */}
      <section style={sectionStyle}>
        <h2 style={sectionTitle}>Standaardinstellingen</h2>
        <p style={sectionDesc}>Deze waarden worden automatisch ingevuld op het dashboard.</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <div>
            <label style={labelStyle}>Standaard taal</label>
            <select value={defaultLanguage} onChange={(e) => setDefaultLanguage(e.target.value)} style={selectStyle}>
              {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Standaard stijl</label>
            <select value={defaultStyle} onChange={(e) => setDefaultStyle(e.target.value)} style={selectStyle}>
              {STYLES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Standaard extra instructie</label>
            <textarea
              value={defaultExtraPrompt}
              onChange={(e) => setDefaultExtraPrompt(e.target.value)}
              placeholder="bijv. focus op duurzaamheid"
              rows={2}
              style={{ ...inputStyle, width: '100%', resize: 'vertical' }}
            />
          </div>

          <button onClick={saveDefaults} disabled={saving} style={{ ...btnPrimary, alignSelf: 'flex-start' }}>
            {saving ? 'Opslaan…' : 'Instellingen opslaan'}
          </button>
        </div>
      </section>

      {/* Account section */}
      <section style={sectionStyle}>
        <h2 style={sectionTitle}>Account</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '1rem', marginBottom: '1.25rem' }}>
          {user.image ? (
            <Image src={user.image} alt={user.name ?? ''} width={48} height={48} style={{ borderRadius: '50%' }} />
          ) : (
            <div style={{
              width: 48, height: 48, borderRadius: '50%', background: 'var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', color: 'white', fontWeight: 500,
            }}>
              {user.name?.[0] ?? user.email?.[0] ?? '?'}
            </div>
          )}
          <div>
            <div style={{ fontWeight: 500, color: 'var(--ink)' }}>{user.name ?? 'Gebruiker'}</div>
            <div style={{ fontSize: '13px', color: 'var(--ink3)' }}>{user.email}</div>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          style={btnSecondary}
        >
          Uitloggen
        </button>
      </section>

      {/* Danger zone */}
      <section style={{ ...sectionStyle, borderColor: 'rgba(192,57,43,0.3)' }}>
        <h2 style={{ ...sectionTitle, color: '#c0392b' }}>Gevaarlijke zone</h2>
        <p style={sectionDesc}>Deze acties kunnen niet ongedaan worden gemaakt.</p>
        <button
          onClick={deleteAllPosters}
          style={{ ...btnSecondary, marginTop: '1rem', borderColor: 'rgba(192,57,43,0.4)', color: '#c0392b' }}
        >
          Verwijder alle gegenereerde posters
        </button>
      </section>
    </div>
  );
}

const sectionStyle: React.CSSProperties = {
  background: 'var(--paper2)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius)',
  padding: '1.5rem',
  marginBottom: '1.5rem',
};

const sectionTitle: React.CSSProperties = {
  fontFamily: 'var(--font-dm-serif), DM Serif Display, serif',
  fontSize: '1.1rem',
  color: 'var(--ink)',
  marginBottom: '6px',
  fontWeight: 400,
};

const sectionDesc: React.CSSProperties = {
  fontSize: '13px',
  color: 'var(--ink3)',
  lineHeight: 1.5,
};

const maskedKeyStyle: React.CSSProperties = {
  fontFamily: 'monospace',
  fontSize: '14px',
  background: 'var(--paper)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  padding: '7px 12px',
  color: 'var(--ink2)',
  letterSpacing: '0.05em',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 500,
  color: 'var(--ink3)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: '6px',
};

const inputStyle: React.CSSProperties = {
  padding: '8px 12px',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  fontFamily: 'var(--font-dm-sans), DM Sans, sans-serif',
  fontSize: '14px',
  background: 'var(--paper)',
  color: 'var(--ink)',
  outline: 'none',
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  width: '100%',
  paddingRight: '28px',
  cursor: 'pointer',
  appearance: 'none' as const,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%239a948e' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 10px center',
};

const btnBase: React.CSSProperties = {
  padding: '8px 16px',
  borderRadius: '8px',
  fontFamily: 'var(--font-dm-sans), DM Sans, sans-serif',
  fontSize: '13px',
  fontWeight: 500,
  cursor: 'pointer',
  border: 'none',
  transition: 'all 0.15s',
};

const btnPrimary: React.CSSProperties = { ...btnBase, background: 'var(--accent)', color: 'white' };
const btnSecondary: React.CSSProperties = { ...btnBase, background: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--border)' };
const btnSmallSecondary: React.CSSProperties = { ...btnBase, padding: '5px 10px', fontSize: '12px', background: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--border)' };
