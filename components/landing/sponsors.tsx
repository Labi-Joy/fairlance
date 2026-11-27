function SolanaMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
      <path d="M4 7.5 L17 7.5 L20 4.5 L7 4.5 Z" fill="currentColor" />
      <path d="M4 13.5 L17 13.5 L20 10.5 L7 10.5 Z" fill="currentColor" />
      <path d="M4 19.5 L17 19.5 L20 16.5 L7 16.5 Z" fill="currentColor" />
    </svg>
  );
}

function FirecrawlMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
      <path
        d="M12 3 C12 3 7 7 7 12 C7 16 9.5 19 12 19 C14.5 19 17 16 17 12 C17 9 15 7.5 14 9 C14.5 6.5 13 4 12 3 Z"
        fill="currentColor"
      />
      <path
        d="M12 12 C12 12 10 13.5 10 15.5 C10 17 10.9 18 12 18 C13.1 18 14 17 14 15.5 C14 14.3 13.3 13.6 13 14 C13.1 13 12.4 12.5 12 12 Z"
        fill="oklch(0.91 0.065 95)"
      />
    </svg>
  );
}

function ElevenLabsMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
      <rect x="7" y="4" width="4" height="16" rx="1" fill="currentColor" />
      <rect x="13" y="4" width="4" height="16" rx="1" fill="currentColor" />
    </svg>
  );
}

function SupabaseMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
      <path
        d="M13 2 L13 11 L21 11 L11 22 L11 13 L3 13 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SolanaMobileMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
      <rect
        x="6"
        y="2.5"
        width="12"
        height="19"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M9 8 L14 8 L15 7 L10 7 Z" fill="currentColor" />
      <path d="M9 11.5 L14 11.5 L15 10.5 L10 10.5 Z" fill="currentColor" />
      <path d="M9 15 L14 15 L15 14 L10 14 Z" fill="currentColor" />
      <circle cx="12" cy="19" r="0.8" fill="currentColor" />
    </svg>
  );
}

const sponsors = [
  { name: "Solana", role: "Settlement", Mark: SolanaMark },
  { name: "Firecrawl", role: "Verification", Mark: FirecrawlMark },
  { name: "ElevenLabs", role: "Voice", Mark: ElevenLabsMark },
  { name: "Supabase", role: "Data", Mark: SupabaseMark },
  { name: "Solana Mobile", role: "Wallet", Mark: SolanaMobileMark },
];

export function Sponsors() {
  return (
    <section className="relative px-5 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-rosybrown">
            Built with
          </div>
          <p className="max-w-md text-[14px] text-ink/50">
            One stack. Every sponsor doing real work in the product.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-[28px] bg-butter p-2 sm:p-3">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-ink/10 sm:grid-cols-5">
            {sponsors.map(({ name, role, Mark }) => (
              <div
                key={name}
                className="group flex flex-col items-center justify-center gap-3 bg-butter px-4 py-7 text-ink transition-colors hover:bg-cream sm:py-8"
              >
                <Mark />
                <div className="flex flex-col items-center gap-0.5">
                  <div className="font-display text-[17px] font-semibold tracking-[-0.015em] text-ink sm:text-[19px]">
                    {name}
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
                    {role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
