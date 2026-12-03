"use client";

import { AnimateIn } from "@/components/animate-in";
import { WaitlistForm } from "@/components/waitlist-form";

export function CTASection() {
  return (
    <section id="waitlist" className="px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-5xl">
        <div className="border-t border-rule pt-16 lg:pt-20">
          <AnimateIn>
            <p className="label-tag mb-6 block">Be first in line</p>
          </AnimateIn>

          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <AnimateIn delay={80}>
              <h2 className="max-w-sm text-4xl tracking-[-0.04em] text-ink sm:text-5xl lg:text-[clamp(2.5rem,4vw,3.5rem)]">
                Ready to take back your time?
              </h2>
            </AnimateIn>

            <AnimateIn delay={160} className="lg:max-w-md lg:flex-1">
              <p className="mb-8 text-ink-muted">
                Join the waitlist and be among the first to experience a new way
                to manage screen time — with a little help from your friends.
              </p>
              <WaitlistForm />
            </AnimateIn>
          </div>
        </div>
      </div>
    </section>
  );
}
