'use client';

import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function LoginContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get('error');
  const isAccessDenied = error === 'AccessDenied' || error === 'Callback';

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: 'var(--paper)' }}
    >
      <div
        style={{
          background: 'var(--paper2)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          boxShadow: 'var(--shadow)',
          padding: '3rem 2.5rem',
          width: '100%',
          maxWidth: '420px',
          textAlign: 'center',
        }}
      >
        {/* Logo */}
        <div
          style={{
            fontFamily: 'var(--font-dm-serif), DM Serif Display, serif',
            fontSize: '1.75rem',
            color: 'var(--ink)',
            marginBottom: '0.5rem',
            letterSpacing: '-0.02em',
          }}
        >
          Poster<span style={{ color: 'var(--accent2)' }}>Studio</span>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--ink3)', marginBottom: '2.5rem' }}>
          AI Product Poster Generator
        </p>

        {/* Access denied message */}
        {isAccessDenied && (
          <div
            style={{
              background: '#fdf2f0',
              border: '1px solid rgba(200,82,42,0.25)',
              borderRadius: '8px',
              padding: '0.875rem 1rem',
              marginBottom: '1.5rem',
              fontSize: '13px',
              color: 'var(--accent)',
            }}
          >
            <strong>Toegang geweigerd.</strong> Dit account heeft geen toegang tot PosterStudio.
          </div>
        )}

        {/* Sign in button */}
        <button
          onClick={() => signIn('google', { callbackUrl: '/' })}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            width: '100%',
            padding: '11px 20px',
            background: 'var(--ink)',
            color: 'var(--paper)',
            border: 'none',
            borderRadius: '8px',
            fontFamily: 'var(--font-dm-sans), DM Sans, sans-serif',
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'opacity 0.15s',
          }}
          onMouseOver={(e) => (e.currentTarget.style.opacity = '0.85')}
          onMouseOut={(e) => (e.currentTarget.style.opacity = '1')}
        >
          <GoogleIcon />
          Inloggen met Google
        </button>

        <p style={{ fontSize: '11px', color: 'var(--ink3)', marginTop: '1.5rem' }}>
          Alleen geautoriseerde accounts kunnen inloggen.
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4" />
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
