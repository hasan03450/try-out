import Image from "next/image";

export function Footer() {
  return (
    <footer className="border-t border-rule px-6 py-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2">
          <Image
            src="/logo-192.png"
            alt="Letme"
            width={24}
            height={24}
            className="rounded-md"
          />
          <span className="text-sm font-medium text-ink">Letme</span>
        </div>
        <p className="text-xs text-ink-faint">
          &copy; {new Date().getFullYear()} Letme. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
