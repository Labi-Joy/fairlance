import Link from "next/link";
import { NetworkToggle } from "./network-toggle";
import { WalletButton } from "./wallet-button";

export function AppNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rosybrown">
            <span className="font-display text-[16px] font-semibold leading-none text-cream">
              F
            </span>
          </span>
          <span className="font-display text-[20px] font-semibold tracking-[-0.02em] text-ink">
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
        <div className="flex items-center gap-2">
          <NetworkToggle />
          <WalletButton />
        </div>
      </div>
    </header>
  );
}
