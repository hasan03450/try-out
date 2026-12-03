"use client";

import Image from "next/image";

export function Navbar() {
  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-paper/80">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <a href="#" className="flex items-center gap-2.5">
          <Image
            src="/logo-192.png"
            alt="Letme"
            width={28}  
            height={28}
            className="rounded-lg"
          />
          <span
            className="text-[1.0625rem] font-semibold tracking-tight text-ink"
            style={{ fontFamily: "var(--font-bricolage)" }}
          >
            Letme
          </span>
        </a>

        <div className="flex items-center gap-6">
          <a
            href="#features"
            className="hidden text-sm text-ink-muted transition-colors hover:text-ink sm:block"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="hidden text-sm text-ink-muted transition-colors hover:text-ink sm:block"
          >
            How it works
          </a>

          <button
            onClick={toggle}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-all duration-200 hover:bg-ink/[0.06] hover:text-ink active:scale-90 dark:hover:bg-ink/10"
            aria-label="Toggle theme"
          >
            <svg
              className="dark:hidden"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
            <svg
              className="hidden dark:block"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          </button>

          <a
            href="#waitlist"
            className="rounded-full bg-amber px-5 py-2 text-sm font-medium text-white transition-all duration-200 ease-out hover:bg-amber-deep hover:-translate-y-px hover:shadow-[0_4px_16px_rgba(232,106,60,0.30)] active:translate-y-0 active:scale-[0.97] active:shadow-none"
          >
            Join waitlist
          </a>
        </div>
      </nav>
    </header>
  );
}
