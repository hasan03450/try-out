"use client";

import { AnimateIn } from "@/components/animate-in";

const steps = [
  {
    number: "01",
    title: "Choose your apps",
    description:
      "Select the apps you want to restrict. Set daily time limits or schedule-based blocks.",
  },
  {
    number: "02",
    title: "Add an accountability friend",
    description:
      "Search by username, send a friend request, and assign them as your accountability partner.",
  },
  {
    number: "03",
    title: "Live with intention",
    description:
      "When you hit a limit, request access from your friend — or use your One Chance for the day.",
  },
  {
    number: "04",
    title: "Your friend decides",
    description:
      "They get a notification with quick Accept or Deny actions. No app-switching needed.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="px-6 pt-12 pb-20 lg:pt-16 lg:pb-28">
      <div className="mx-auto max-w-5xl">

        <AnimateIn className="mb-16">
          <p className="label-mono mb-4">How it works</p>
          <h2 className="text-4xl tracking-[-0.04em] text-ink sm:text-5xl">
            Simple by design
          </h2>
        </AnimateIn>

        {/* 2×2 panel grid — large ghost numerals as background */}
        <div
          className="grid gap-px sm:grid-cols-2"
          style={{ background: "var(--rule)" }}
        >
          {steps.map((step, i) => (
            <AnimateIn key={step.number} delay={i * 70} className="h-full">
              <div className="relative h-full overflow-hidden bg-paper px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
                {/* Ghost numeral */}
                <span
                  className="pointer-events-none absolute right-4 top-2 select-none text-[5.5rem] font-bold leading-none text-amber/[0.09] sm:text-[7rem] lg:text-[8.5rem]"
                  style={{ fontFamily: "var(--font-bricolage)" }}
                  aria-hidden
                >
                  {step.number}
                </span>

                <p className="label-tag mb-5">
                  Step {step.number}
                </p>
                <h3 className="mb-3 text-xl font-semibold tracking-tight text-ink">
                  {step.title}
                </h3>
                <p className="max-w-[30ch] text-sm leading-relaxed text-ink-muted">
                  {step.description}
                </p>
              </div>
            </AnimateIn>
          ))}
        </div>

      </div>
    </section>
  );
}
