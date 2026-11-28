import { LogoMark } from "@/components/app/logo-mark";

export function Footer() {
  return (
    <footer className="bg-ink px-5 py-14 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <LogoMark size={32} bg="oklch(0.91 0.065 95)" fg="oklch(0.19 0.015 60)" />
          <span className="font-display text-[20px] font-semibold text-cream">
            FairLance
          </span>
          <span className="hidden text-[12px] text-cream/50 sm:inline">
            A hackathon build for Dev3pack 2026.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-[12px] font-medium uppercase tracking-[0.1em] text-cream/60">
          <a
            className="transition-colors hover:text-butter"
            href="https://github.com/Labi-Joy/fairlance"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <a
            className="transition-colors hover:text-butter"
            href="https://github.com/Labi-Joy/fairlance#how-it-works-technically"
            target="_blank"
            rel="noreferrer"
          >
            Docs
          </a>
          <a
            className="transition-colors hover:text-butter"
            href="https://explorer.solana.com/address/FhYkW1ex1dKGRZWLeLpnaF1LPRaRCAnJUTmXj9iBFfRt?cluster=devnet"
            target="_blank"
            rel="noreferrer"
          >
            Mint
          </a>
          <a
            className="transition-colors hover:text-butter"
            href="mailto:joyeden325@gmail.com"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
