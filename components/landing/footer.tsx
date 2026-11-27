export function Footer() {
  return (
    <footer className="bg-ink px-5 py-14 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-butter">
            <span className="text-[14px] font-semibold text-ink">F</span>
          </span>
          <span className="font-display text-[20px] font-semibold text-cream">
            FairLance
          </span>
          <span className="hidden text-[12px] text-cream/50 sm:inline">
            A hackathon build for Dev3pack 2026.
          </span>
        </div>
        <div className="flex items-center gap-5 text-[12px] font-medium uppercase tracking-[0.1em] text-cream/60">
          <a className="transition-colors hover:text-butter" href="#">
            Docs
          </a>
          <a className="transition-colors hover:text-butter" href="#">
            Contract
          </a>
          <a className="transition-colors hover:text-butter" href="#">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
