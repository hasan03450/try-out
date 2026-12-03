"use client";

import { useState, useRef, useEffect } from "react";
import { AnimateIn } from "./animate-in";

const features = [
  {
    title: "App Restrictions",
    description:
      "Choose which apps to block. Set schedule-based restrictions or daily usage quotas — just like Screen Time, but with real accountability.",
  },
  {
    title: "Accountability Friend",
    description:
      "Assign a trusted friend per restricted app. When you want access, they get notified and decide whether to grant it.",
  },
  {
    title: "One Chance",
    description:
      "One daily self-override. Use it wisely — once it's gone, you're waiting until tomorrow or asking your friend.",
  },
  {
    title: "Instant Notifications",
    description:
      "Push notifications with quick Accept / Deny actions. Support for urgent requests that break through Focus mode.",
  },
  {
    title: "Smart Scheduling",
    description:
      "Block apps during work hours, study sessions, or whenever you need focus. Flexible schedules that fit your life.",
  },
  {
    title: "Usage Insights",
    description:
      "Track daily usage, streak days, and patterns. Understand your habits with clear, minimal analytics.",
  },
];

// Pixels of scroll budget per feature.
// Container height = PX_PER_FEATURE * n + 100vh so the full range is reachable.
const PX_PER_FEATURE = 250;

export function Features() {
  const [activeIndex, setActiveIndex] = useState(0);
  const outerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const onScroll = () => {
      if (window.innerWidth >= 640) return;
      // getBoundingClientRect().top is negative once we've scrolled past the element.
      // That negative value is exactly how many px we've scrolled into the section.
      const scrolled = -el.getBoundingClientRect().top;

      setActiveIndex(
        scrolled <= 0
          ? 0
          : Math.min(features.length - 1, Math.floor(scrolled / PX_PER_FEATURE))
      );
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="features" className="px-6 pt-20 pb-12 lg:pt-28 lg:pb-16">
      <div className="mx-auto max-w-5xl">
        <AnimateIn className="mb-16">
          <p className="label-mono mb-4">Features</p>
          <h2 className="max-w-xs text-4xl tracking-[-0.04em] text-ink sm:text-5xl">
            Take back control
          </h2>
        </AnimateIn>

        {/* ── Desktop: static editorial list ── */}
        <div className="hidden sm:block">
          {features.map((feature, i) => (
            <AnimateIn key={feature.title} delay={i * 50}>
              <div className="grid grid-cols-[2rem_1fr_1fr] gap-x-10 border-t border-rule py-7">
                <span className="label-mono mt-0.5 tabular-nums text-ink-faint">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[1.0625rem] font-semibold tracking-tight text-ink">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {feature.description}
                </p>
              </div>
            </AnimateIn>
          ))}
        </div>

        {/* ── Mobile: sticky + scroll-driven accordion ── */}
        {/*
          The outer div is tall enough to give us scroll budget
          (features × PX_PER_FEATURE), so the inner sticky card
          stays fixed while the user scrolls through it.
        */}
        <div
          ref={outerRef}
          className="sm:hidden"
          style={{ height: `calc(${(features.length - 1) * PX_PER_FEATURE}px + 70svh)` }}
        >
          <div className="sticky top-[20svh]">
            <div className="flex flex-col border-y border-rule bg-paper">
              {features.map((feature, i) => {
                const isOpen = activeIndex === i;
                return (
                  <div key={feature.title} className="border-b border-rule last:border-b-0">
                    {/* Row */}
                    <div className="flex items-baseline gap-3.5 py-4">
                      <span className="label-mono tabular-nums text-ink-faint">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className="text-base font-semibold tracking-tight transition-colors duration-300"
                        style={{ color: isOpen ? "var(--ink)" : "var(--ink-muted)" }}
                      >
                        {feature.title}
                      </span>
                    </div>

                    {/* Description – animated open/close */}
                    <div
                      className="overflow-hidden"
                      style={{
                        maxHeight: isOpen ? "200px" : "0px",
                        opacity: isOpen ? 1 : 0,
                        transition:
                          "max-height 0.4s cubic-bezier(0.16,1,0.3,1), opacity 0.3s ease",
                      }}
                    >
                      <p className="pb-5 text-sm leading-relaxed text-ink-muted">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
