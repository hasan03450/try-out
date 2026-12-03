"use client";

import Image from "next/image";
import { AnimateIn, FadeIn } from "@/components/animate-in";
import { WaitlistForm } from "@/components/waitlist-form";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pt-24 pb-16 lg:min-h-screen">
      <div className="mx-auto flex max-w-5xl flex-col gap-12 py-10 lg:min-h-[calc(100vh-6rem)] lg:flex-row lg:items-center lg:justify-between lg:py-0">

        {/* Content — left column */}
        <div className="lg:max-w-[520px]">
          <AnimateIn>
            <span className="label-tag mb-7 block">Coming soon to iOS</span>
          </AnimateIn>

          <AnimateIn delay={80}>
            <h1 className="mb-6 text-[clamp(2.6rem,5.5vw,4.75rem)] leading-[1.0] tracking-[-0.04em] text-ink">
              Stay focused.<br />
              <span className="text-amber">Stay accountable.</span>
            </h1>
          </AnimateIn>

          <AnimateIn delay={160}>
            <p className="mb-10 max-w-[42ch] text-[1.0625rem] leading-[1.7] text-ink-muted">
              Restrict app access on your terms. When temptation hits, your
              accountability friend decides — not you.
            </p>
          </AnimateIn>

          <AnimateIn delay={240}>
            <WaitlistForm />
          </AnimateIn>
        </div>

        {/* Phone mockup — right column */}
        <FadeIn
          delay={360}
          className="flex justify-center lg:w-[300px] lg:shrink-0 lg:justify-end"
        >
          <PhoneScreen />
        </FadeIn>

      </div>
    </section>
  );
}

function PhoneScreen() {
  return (
    <div className="w-[258px] sm:w-[278px]">
      {/* Minimal phone frame — no heavy chrome */}
      <div
        className="overflow-hidden rounded-[38px] bg-paper"
        style={{
          border: "1px solid var(--rule)",
          boxShadow: "0 6px 40px oklch(0 0 0 / 0.09), 0 1px 2px oklch(0 0 0 / 0.04)",
        }}
      >
        {/* Dynamic island */}
        <div className="flex justify-center pt-4 pb-1">
          <div className="h-[11px] w-[90px] rounded-full bg-ink/[0.12]" />
        </div>

        <div className="px-5 pt-3 pb-7">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="label-mono mb-0.5">Dashboard</p>
              <p
                className="text-[1.125rem] font-semibold tracking-tight text-ink"
                style={{ fontFamily: "var(--font-bricolage)" }}
              >
                Today
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green/10">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#3FA168"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>

          {/* App rows */}
          <div className="space-y-2.5">
            <div className="rounded-2xl bg-cream p-3.5">
              <div className="mb-2 flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-amber/40" />
                <p className="text-xs font-medium text-ink">Instagram</p>
              </div>
              <div className="mb-1 h-1.5 overflow-hidden rounded-full bg-rule">
                <div className="h-full w-3/4 rounded-full bg-amber" />
              </div>
              <p className="text-[10px] text-ink-faint">22 of 30 min used</p>
            </div>

            <div className="rounded-2xl bg-cream p-3.5">
              <div className="mb-2 flex items-center gap-2">
                <div className="h-3 w-3 rounded bg-red/40" />
                <p className="text-xs font-medium text-ink">TikTok</p>
              </div>
              <div className="mb-1 h-1.5 overflow-hidden rounded-full bg-rule">
                <div className="h-full w-full rounded-full bg-red" />
              </div>
              <p className="text-[10px] text-ink-faint">Blocked until 17:00</p>
            </div>

            <div
              className="flex items-center gap-3 rounded-2xl p-3.5"
              style={{ border: "1px solid var(--rule)" }}
            >
              <Image
                src="/logo-192.png"
                alt="Letme"
                width={26}
                height={26}
                className="rounded-full"
              />
              <div>
                <p className="text-xs font-medium text-ink">One Chance</p>
                <p className="text-[10px] text-green">Available today</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
