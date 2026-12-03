"use client";

import { useState, type FormEvent } from "react";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("Something went wrong. Try again.");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || status === "loading") return;

    setStatus("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data?.error ?? "Something went wrong. Try again.");
        setStatus("error");
        return;
      }

      setStatus("success");
      setEmail("");
    } catch {
      setErrorMsg("Something went wrong. Try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        className="animate-fade-up inline-flex items-start gap-3.5"
        style={{ animationDuration: "0.45s" }}
        role="status"
        aria-live="polite"
      >
        <span
          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green"
          style={{ animation: "scale-in 0.4s cubic-bezier(0.16,1,0.3,1) both" }}
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 12 12"
            fill="none"
            stroke="white"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="20"
            strokeDashoffset="0"
            style={{ animation: "check-draw 0.35s cubic-bezier(0.16,1,0.3,1) 0.2s both" }}
          >
            <polyline points="10 3 5 9 2 6" />
          </svg>
        </span>
        <div>
          <p className="text-sm font-semibold text-ink">You&apos;re on the list.</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            We&apos;ll be in touch when Letme is ready.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-w-md flex-col gap-4 sm:flex-row sm:items-end"
      noValidate
    >
      <div className="flex-1">
        <input
          type="email"
          required
          placeholder="your@email.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          aria-label="Email address"
          aria-invalid={status === "error"}
          className="w-full border-b border-rule bg-transparent pb-3 text-sm text-ink placeholder:text-ink-faint transition-colors focus:border-amber focus:outline-none"
        />
        {status === "error" && (
          <p className="mt-2 text-xs text-red" role="alert">
            {errorMsg}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="shrink-0 rounded-full bg-amber px-6 py-3 text-sm font-medium text-white transition-all duration-200 ease-out hover:bg-amber-deep hover:-translate-y-px hover:shadow-[0_4px_20px_rgba(232,106,60,0.32)] active:translate-y-0 active:scale-[0.97] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
      >
        {status === "loading" ? (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
            Joining…
          </span>
        ) : (
          "Join waitlist"
        )}
      </button>
    </form>
  );
}
