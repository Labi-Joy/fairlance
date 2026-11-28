import Link from "next/link";
import { NetworkToggle } from "./network-toggle";
import { WalletButton } from "./wallet-button";

export function AppNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rosybrown sm:h-9 sm:w-9">
            <span className="font-display text-[14px] font-semibold leading-none text-cream sm:text-[16px]">
              F
            </span>
          </span>
          <span className="font-display text-[18px] font-semibold tracking-[-0.02em] text-ink sm:text-[20px]">
            FairLance
          </span>
        </Link>
        <nav className="hidden items-center gap-1 text-[14px] text-ink/70 md:flex">
          <Link
            href="/app"
            className="rounded-full px-4 py-2 transition-colors hover:text-ink"
          >
            Dashboard
          </Link>
          <Link
            href="/app/new"
            className="rounded-full px-4 py-2 transition-colors hover:text-ink"
          >
            New escrow
          </Link>
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <NetworkToggle />
          <WalletButton />
        </div>
      </div>
      <nav className="flex items-center gap-1 overflow-x-auto border-t border-ink/10 bg-cream/70 px-4 py-2 text-[13px] text-ink/70 md:hidden">
        <Link
          href="/app"
          className="shrink-0 rounded-full px-3 py-1 transition-colors hover:text-ink"
        >
          Dashboard
        </Link>
        <Link
          href="/app/new"
          className="shrink-0 rounded-full bg-ink px-3 py-1 text-cream"
        >
          + New escrow
        </Link>
      </nav>
    </header>
  );
}
