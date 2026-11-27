const steps = [
  {
    n: "01",
    label: "Fund",
    body: "Client deposits USDC on Solana. Scope locked on-chain.",
  },
  {
    n: "02",
    label: "Build",
    body: "You ship: a URL, a repo, a Figma, a voice note.",
  },
  {
    n: "03",
    label: "Verify",
    body: "An AI agent checks the work against signed criteria.",
  },
  {
    n: "04",
    label: "Paid",
    body: "USDC lands in your Solana Mobile wallet. Done.",
  },
];

function FlowArt() {
  return (
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden>
      <defs>
        <style>{`
          .drop-a { animation: dropA 3s ease-in-out infinite; }
          .drop-b { animation: dropB 3s ease-in-out infinite 0.5s; }
          .drop-c { animation: dropC 3s ease-in-out infinite 1s; }
          .spin { animation: spin 20s linear infinite; transform-origin: 160px 170px; }
          @keyframes dropA { 0%, 100% { transform: translateY(0); opacity: 1; } 60% { transform: translateY(70px); opacity: 0; } 70% { transform: translateY(-20px); opacity: 0; } 85% { transform: translateY(-20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
          @keyframes dropB { 0%, 100% { transform: translateY(0); opacity: 1; } 60% { transform: translateY(70px); opacity: 0; } 70% { transform: translateY(-20px); opacity: 0; } 85% { transform: translateY(-20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
          @keyframes dropC { 0%, 100% { transform: translateY(0); opacity: 1; } 60% { transform: translateY(70px); opacity: 0; } 70% { transform: translateY(-20px); opacity: 0; } 85% { transform: translateY(-20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </defs>
      {/* Jar */}
      <path
        d="M110 170 L110 220 Q110 232 122 232 L198 232 Q210 232 210 220 L210 170 Z"
        fill="oklch(0.42 0.09 150 / 0.12)"
        stroke="oklch(0.42 0.09 150)"
        strokeWidth="2.5"
      />
      <rect
        x="104"
        y="160"
        width="112"
        height="14"
        rx="7"
        fill="oklch(0.42 0.09 150)"
      />
      {/* Falling coins */}
      <g className="drop-a">
        <circle cx="140" cy="60" r="12" fill="oklch(0.42 0.09 150)" />
        <text x="134" y="65" fontSize="12" fontWeight="700" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Switzer, sans-serif" }}>$</text>
      </g>
      <g className="drop-b">
        <circle cx="170" cy="40" r="12" fill="oklch(0.42 0.09 150)" />
        <text x="164" y="45" fontSize="12" fontWeight="700" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Switzer, sans-serif" }}>$</text>
      </g>
      <g className="drop-c">
        <circle cx="200" cy="55" r="12" fill="oklch(0.42 0.09 150)" />
        <text x="194" y="60" fontSize="12" fontWeight="700" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Switzer, sans-serif" }}>$</text>
      </g>
    </svg>
  );
}

export function HowItWorks() {
  return (
    <section
      id="how"
      className="relative bg-butter/50 px-5 py-28 sm:px-6 sm:py-36"
    >
      <div className="mx-auto max-w-5xl">
        <div className="grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
          <div className="max-w-xl">
            <div className="text-[13px] font-medium uppercase tracking-[0.15em] text-forest">
              How it works
            </div>
            <h2 className="mt-5 font-display font-semibold text-[40px] leading-[1.02] tracking-[-0.03em] text-ink sm:text-[56px] md:text-[64px]">
              Four steps.
              <br />
              <span className="text-rosybrown">No trust.</span>
            </h2>
            <p className="mt-5 text-[17px] text-ink/60">
              No chasing anyone over DM.
            </p>
          </div>
          <div className="relative mx-auto h-[240px] w-full max-w-[320px]">
            <FlowArt />
          </div>
        </div>

        <ol className="mt-20 grid gap-px overflow-hidden rounded-[32px] bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li
              key={s.n}
              className="group flex min-h-[200px] flex-col justify-between bg-cream p-7 transition-colors hover:bg-forest/5"
            >
              <div className="font-mono text-[11px] text-ink/40">{s.n}</div>
              <div>
                <h3 className="font-display font-semibold text-[32px] leading-none tracking-[-0.02em] text-ink">
                  {s.label}
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-ink/60">
                  {s.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
