"use client";

import { AnimateIn } from "@/components/animate-in";

export function AppPreview() {
  return (
    <section className="px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-5xl">

        <AnimateIn className="mb-16">
          <p className="label-mono mb-4">The experience</p>
          <h2 className="text-4xl tracking-[-0.04em] text-ink sm:text-5xl">
            Designed to keep
            <br />
            you honest
          </h2>
        </AnimateIn>

        {/* Two panels separated by a 1px rule — no nested cards */}
        <div
          className="grid gap-px overflow-hidden rounded-2xl sm:grid-cols-2"
          style={{ background: "var(--rule)" }}
        >
          <AnimateIn>
            <BlockedScreenPanel />
          </AnimateIn>
          <AnimateIn delay={120}>
            <ApprovalPanel />
          </AnimateIn>
        </div>

      </div>
    </section>
  );
}

function BlockedScreenPanel() {
  return (
    <div className="bg-cream px-6 py-8 sm:px-8 sm:py-10">
      <p className="label-mono mb-8">Blocked screen</p>

      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red/10">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#D64545"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>

        <p className="mb-1 text-[1.0625rem] font-semibold tracking-tight text-ink">
          Instagram is restricted
        </p>
        <p className="mb-8 text-sm text-ink-muted">
          Daily limit reached &middot; 0 min remaining
        </p>

        <div className="space-y-3">
          <div className="rounded-full bg-amber px-5 py-3 text-sm font-medium text-white">
            Request access from Sarah
          </div>
          <div
            className="rounded-full px-5 py-3 text-sm font-medium text-ink"
            style={{ border: "1px solid var(--rule)" }}
          >
            Use One Chance
          </div>
        </div>
      </div>
    </div>
  );
}

function ApprovalPanel() {
  return (
    <div className="bg-paper px-6 py-8 sm:px-8 sm:py-10">
      <p className="label-mono mb-8">Friend&apos;s notification</p>

      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber/10 text-sm font-semibold text-amber">
          A
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">Alex</p>
          <p className="text-xs text-ink-muted">wants to use Instagram</p>
        </div>
      </div>

      <div
        className="mb-6 rounded-xl p-4"
        style={{ border: "1px solid var(--rule)" }}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs text-ink-muted">Duration</span>
          <span className="text-xs font-medium text-ink">15 minutes</span>
        </div>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs text-ink-muted">Urgency</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber/10 px-2 py-0.5 text-[10px] font-medium text-amber">
            Urgent
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-ink-muted">Message</span>
          <span className="text-xs text-ink">&quot;Quick work thing&quot;</span>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="flex-1 rounded-full bg-green px-5 py-3 text-center text-sm font-medium text-white">
          Accept
        </div>
        <div
          className="flex-1 rounded-full px-5 py-3 text-center text-sm font-medium text-ink"
          style={{ border: "1px solid var(--rule)" }}
        >
          Deny
        </div>
      </div>
    </div>
  );
}
