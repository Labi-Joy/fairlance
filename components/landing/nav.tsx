import Link from "next/link";

export function Nav() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-5 z-50 flex justify-center px-4 sm:top-6">
      <div className="pointer-events-auto flex h-16 w-full max-w-[1040px] items-center justify-between rounded-full border border-ink/10 bg-cream/90 pl-5 pr-2.5 shadow-[0_8px_24px_-10px_rgba(50,30,15,0.12)] backdrop-blur-xl sm:h-[68px] sm:pl-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rosybrown">
            <span className="font-display text-[18px] font-semibold leading-none text-cream">
              F
            </span>
          </span>
          <span className="font-display text-[22px] font-semibold tracking-[-0.02em] text-ink sm:text-[24px]">
            FairLance
          </span>
        </Link>
        <nav className="hidden items-center gap-1 text-[15px] text-ink/70 md:flex">
          <Link
            href="#pain"
            className="rounded-full px-5 py-2 transition-colors hover:text-ink"
          >
            Problem
          </Link>
          <Link
            href="#how"
            className="rounded-full px-5 py-2 transition-colors hover:text-ink"
          >
            How it works
          </Link>
        </nav>
        <Link
          href="/app"
          className="inline-flex h-12 items-center gap-1.5 rounded-full bg-ink px-5 text-[15px] font-medium text-cream transition-opacity hover:opacity-90"
        >
          Open app
          <span aria-hidden className="text-base">→</span>
        </Link>
      </div>
    </header>
  );
}
