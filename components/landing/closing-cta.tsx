import Link from "next/link";

function SuccessMark() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden>
      <defs>
        <style>{`
          .pulse-ring { animation: ring 2.4s ease-out infinite; transform-origin: 60px 60px; }
          .check-draw { stroke-dasharray: 60; stroke-dashoffset: 60; animation: draw 1.2s ease-out forwards 0.3s; }
          @keyframes ring { 0% { transform: scale(0.8); opacity: 0.6; } 100% { transform: scale(1.5); opacity: 0; } }
          @keyframes draw { to { stroke-dashoffset: 0; } }
        `}</style>
      </defs>
      <circle cx="60" cy="60" r="44" className="pulse-ring" fill="oklch(0.42 0.09 150 / 0.2)" />
      <circle cx="60" cy="60" r="44" fill="oklch(0.42 0.09 150)" />
      <path
        d="M42 60 L55 73 L80 48"
        className="check-draw"
        fill="none"
        stroke="oklch(0.955 0.015 85)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ClosingCta() {
  return (
    <section className="relative overflow-hidden bg-butter/50 px-5 py-32 sm:px-6 sm:py-40">
      <div className="mx-auto max-w-4xl text-center">
        <div className="mx-auto h-[120px] w-[120px]">
          <SuccessMark />
        </div>
        <h2 className="mt-8 font-display font-semibold text-[48px] leading-[1.02] tracking-[-0.035em] text-ink sm:text-[72px] md:text-[88px] lg:text-[104px]">
          Your next client{" "}
          <span className="text-rosybrown">won&apos;t ghost you.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-md text-[17px] text-ink/60 sm:text-[18px]">
          Not because they got nicer.{" "}
          <span className="text-rosybrown">Because the code won&apos;t let them.</span>
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/app"
            className="inline-flex h-13 items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[15px] font-medium text-cream transition-transform hover:-translate-y-0.5"
          >
            Open a free escrow
            <span aria-hidden className="text-lg">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
