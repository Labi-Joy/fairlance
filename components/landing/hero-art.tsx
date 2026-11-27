export function HeroArt() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <svg
        viewBox="0 0 560 540"
        className="h-auto w-full"
        aria-hidden
      >
        <defs>
          <style>{`
            .float-a { animation: fa 6s ease-in-out infinite; transform-origin: center; }
            .float-b { animation: fb 7.5s ease-in-out infinite; transform-origin: center; }
            .float-c { animation: fc 5s ease-in-out infinite; transform-origin: center; }
            .pulse-dot { animation: pd 2s ease-in-out infinite; transform-origin: center; }
            .spin-slow { animation: spin 18s linear infinite; transform-origin: 490px 190px; }
            @keyframes fa { 0%, 100% { transform: translate(60px, 60px); } 50% { transform: translate(60px, 50px); } }
            @keyframes fb { 0%, 100% { transform: translate(320px, 350px); } 50% { transform: translate(320px, 338px); } }
            @keyframes fc { 0%, 100% { transform: translate(470px, 170px); } 50% { transform: translate(470px, 160px); } }
            @keyframes pd { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.55; transform: scale(1.4); } }
            @keyframes spin { to { transform: rotate(360deg); } }
          `}</style>
        </defs>

        {/* Soft nested background circles */}
        <circle cx="280" cy="280" r="230" fill="oklch(0.91 0.065 95 / 0.55)" />
        <circle cx="280" cy="280" r="170" fill="oklch(0.42 0.09 150 / 0.09)" />
        <circle cx="280" cy="280" r="110" fill="oklch(0.42 0.09 150 / 0.06)" />

        {/* Desk surface */}
        <rect
          x="110"
          y="370"
          width="340"
          height="10"
          rx="5"
          fill="oklch(0.19 0.015 60 / 0.1)"
        />

        {/* Laptop */}
        <g>
          <rect
            x="160"
            y="330"
            width="240"
            height="46"
            rx="8"
            fill="oklch(0.19 0.015 60)"
          />
          <rect
            x="160"
            y="330"
            width="240"
            height="4"
            fill="oklch(0.42 0.09 150)"
          />
          <rect
            x="178"
            y="170"
            width="204"
            height="160"
            rx="10"
            fill="oklch(0.19 0.015 60)"
          />
          <rect
            x="186"
            y="178"
            width="188"
            height="144"
            rx="4"
            fill="oklch(0.955 0.015 85)"
          />
          {/* Code lines */}
          <rect x="200" y="196" width="54" height="6" rx="3" fill="oklch(0.42 0.09 150 / 0.55)" />
          <rect x="200" y="212" width="120" height="6" rx="3" fill="oklch(0.19 0.015 60 / 0.28)" />
          <rect x="200" y="228" width="86" height="6" rx="3" fill="oklch(0.19 0.015 60 / 0.28)" />
          <rect x="216" y="244" width="110" height="6" rx="3" fill="oklch(0.19 0.015 60 / 0.28)" />
          <rect x="216" y="260" width="72" height="6" rx="3" fill="oklch(0.42 0.09 150 / 0.55)" />
          <rect x="200" y="276" width="140" height="6" rx="3" fill="oklch(0.19 0.015 60 / 0.28)" />
          <rect x="200" y="292" width="68" height="6" rx="3" fill="oklch(0.19 0.015 60 / 0.28)" />
        </g>

        {/* Floating ESCROW RECEIPT — top left, butter-tinted */}
        <g className="float-a">
          <g transform="rotate(-7 90 65)">
            <rect
              x="0"
              y="0"
              width="180"
              height="130"
              rx="20"
              fill="oklch(0.91 0.065 95)"
              stroke="oklch(0.19 0.015 60 / 0.12)"
              strokeWidth="1"
            />
            {/* subtle inner shadow bar */}
            <rect x="0" y="0" width="180" height="4" rx="20" fill="oklch(0.42 0.09 150)" />
            <circle cx="24" cy="30" r="10" fill="oklch(0.42 0.09 150)" />
            <text x="40" y="26" fontSize="12" fontWeight="700" fill="oklch(0.19 0.015 60)" style={{ fontFamily: "Satoshi, sans-serif" }}>
              Milestone #2
            </text>
            <text x="40" y="40" fontSize="9" fontWeight="500" fill="oklch(0.19 0.015 60 / 0.55)" style={{ fontFamily: "Satoshi, sans-serif", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Landing page
            </text>
            <text x="18" y="88" fontSize="32" fontWeight="600" fill="oklch(0.19 0.015 60)" style={{ fontFamily: "Satoshi, sans-serif", letterSpacing: "-0.02em" }}>
              $1,250
            </text>
            <text x="128" y="86" fontSize="12" fontWeight="500" fill="oklch(0.19 0.015 60 / 0.5)" style={{ fontFamily: "Satoshi, sans-serif" }}>
              USDC
            </text>
            <rect
              x="18"
              y="104"
              width="70"
              height="18"
              rx="9"
              fill="oklch(0.42 0.09 150)"
            />
            <text x="30" y="116" fontSize="9" fontWeight="700" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Satoshi, sans-serif", letterSpacing: "0.08em" }}>
              LOCKED
            </text>
            <text x="100" y="116" fontSize="9" fontWeight="500" fill="oklch(0.19 0.015 60 / 0.5)" style={{ fontFamily: "Satoshi, sans-serif" }}>
              Due Dec 12
            </text>
          </g>
        </g>

        {/* Floating VERDICT card — bottom right, large and bold */}
        <g className="float-b">
          <g transform="rotate(5 110 75)">
            <rect
              x="0"
              y="0"
              width="220"
              height="150"
              rx="22"
              fill="oklch(0.42 0.09 150)"
            />
            {/* status strip */}
            <circle cx="22" cy="24" r="5" fill="oklch(0.955 0.015 85)" className="pulse-dot" />
            <text x="34" y="28" fontSize="10" fontWeight="600" fill="oklch(0.955 0.015 85 / 0.85)" style={{ fontFamily: "Satoshi, sans-serif", letterSpacing: "0.12em", textTransform: "uppercase" }}>
              Agent Ruling
            </text>
            {/* HERO VERDICT TEXT — large, bold, white */}
            <text x="18" y="68" fontSize="24" fontWeight="600" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Clash Display, Satoshi, sans-serif", fontWeight: 600, letterSpacing: "-0.03em" }}>
              Verified.
            </text>
            <text x="18" y="96" fontSize="24" fontWeight="600" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Clash Display, Satoshi, sans-serif", fontWeight: 600, letterSpacing: "-0.03em" }}>
              Released.
            </text>
            {/* criteria chips */}
            <rect x="18" y="112" width="46" height="22" rx="11" fill="oklch(0.955 0.015 85 / 0.18)" />
            <text x="27" y="126" fontSize="10" fontWeight="600" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Satoshi, sans-serif" }}>
              ✓ URL
            </text>
            <rect x="70" y="112" width="72" height="22" rx="11" fill="oklch(0.955 0.015 85 / 0.18)" />
            <text x="79" y="126" fontSize="10" fontWeight="600" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Satoshi, sans-serif" }}>
              ✓ Sections
            </text>
            <rect x="148" y="112" width="58" height="22" rx="11" fill="oklch(0.955 0.015 85 / 0.18)" />
            <text x="157" y="126" fontSize="10" fontWeight="600" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Satoshi, sans-serif" }}>
              ✓ 94/100
            </text>
          </g>
        </g>

        {/* Floating rosybrown coin — top right */}
        <g className="float-c">
          <circle cx="0" cy="0" r="24" fill="oklch(0.68 0.065 25)" />
          <circle cx="0" cy="0" r="24" fill="none" stroke="oklch(0.955 0.015 85)" strokeWidth="2.5" strokeDasharray="3 5" />
          <text x="-10" y="7" fontSize="20" fontWeight="700" fill="oklch(0.955 0.015 85)" style={{ fontFamily: "Satoshi, sans-serif" }}>
            ◎
          </text>
        </g>
      </svg>
    </div>
  );
}
