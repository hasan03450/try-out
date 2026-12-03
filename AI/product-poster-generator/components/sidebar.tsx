'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import Image from 'next/image';

interface SidebarProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

const navItems = [
  { href: '/', label: 'Dashboard', icon: '◈' },
  { href: '/history', label: 'Geschiedenis', icon: '◷' },
  { href: '/settings', label: 'Instellingen', icon: '◎' },
];

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        style={{
          width: '220px',
          minHeight: '100vh',
          background: 'var(--ink)',
          color: 'var(--paper)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.5rem 0',
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
        className="hidden md:flex"
      >
        {/* Logo */}
        <div style={{ padding: '0 1.25rem 2rem' }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            <div
              style={{
                fontFamily: 'var(--font-dm-serif), DM Serif Display, serif',
                fontSize: '1.2rem',
                color: 'var(--paper)',
                letterSpacing: '-0.01em',
              }}
            >
              Poster<span style={{ color: 'var(--accent2)' }}>Studio</span>
            </div>
            <div style={{ fontSize: '11px', color: 'rgba(250,248,245,0.4)', marginTop: '2px' }}>
              AI Poster Generator
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0 0.75rem' }}>
          {navItems.map(({ href, label, icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: isActive ? 500 : 400,
                  color: isActive ? 'var(--accent2)' : 'rgba(250,248,245,0.7)',
                  background: isActive ? 'rgba(232,115,58,0.12)' : 'transparent',
                  textDecoration: 'none',
                  marginBottom: '2px',
                  transition: 'all 0.15s',
                  borderLeft: isActive ? '2px solid var(--accent2)' : '2px solid transparent',
                }}
              >
                <span style={{ fontSize: '16px', opacity: 0.9 }}>{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div
          style={{
            padding: '1rem 1.25rem 0',
            borderTop: '1px solid rgba(250,248,245,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name ?? ''}
                width={32}
                height={32}
                style={{ borderRadius: '50%' }}
              />
            ) : (
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  color: 'white',
                  fontWeight: 500,
                }}
              >
                {user.name?.[0] ?? user.email?.[0] ?? '?'}
              </div>
            )}
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--paper)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.name ?? 'Gebruiker'}
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(250,248,245,0.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.email}
              </div>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            style={{
              width: '100%',
              padding: '7px 12px',
              background: 'rgba(250,248,245,0.06)',
              border: '1px solid rgba(250,248,245,0.1)',
              borderRadius: '6px',
              color: 'rgba(250,248,245,0.6)',
              fontSize: '12px',
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'all 0.15s',
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(250,248,245,0.1)'; e.currentTarget.style.color = 'var(--paper)'; }}
            onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(250,248,245,0.06)'; e.currentTarget.style.color = 'rgba(250,248,245,0.6)'; }}
          >
            Uitloggen
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav
        className="flex md:hidden"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'var(--ink)',
          borderTop: '1px solid rgba(250,248,245,0.1)',
          zIndex: 50,
          padding: '0.5rem 0',
          justifyContent: 'space-around',
        }}
      >
        {navItems.map(({ href, label, icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '3px',
                padding: '6px 16px',
                color: isActive ? 'var(--accent2)' : 'rgba(250,248,245,0.5)',
                textDecoration: 'none',
                fontSize: '10px',
              }}
            >
              <span style={{ fontSize: '20px' }}>{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
