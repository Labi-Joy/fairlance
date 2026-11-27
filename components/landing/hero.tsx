import Link from "next/link";
import { HeroArt } from "./hero-art";
import TypewriterTitle from "@/components/kokonutui/type-writer";

export function Hero() {
  return (
    <section className="relative px-5 pb-20 pt-32 sm:px-6 sm:pt-40 lg:pt-48">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-butter px-3 py-1.5 text-[11px] font-semibold text-ink/80">
            <span className="h-1.5 w-1.5 rounded-full bg-rosybrown" />
            For freelancers &amp; students on Solana
          </div>

          <h1 className="mt-7 font-display text-[56px] font-semibold leading-[0.95] tracking-[-0.035em] text-ink sm:text-[72px] md:text-[88px] lg:text-[104px]">
            Get paid.
          </h1>
          <div className="font-display font-semibold text-rosybrown text-[48px] leading-[1] tracking-[-0.035em] sm:text-[60px] md:text-[76px] lg:text-[88px]">
            <TypewriterTitle
              as="span"
              sequences={[
                { text: "Every time.", deleteAfter: true, pauseAfter: 2000 },
                { text: "Even at 2am.", deleteAfter: true, pauseAfter: 2000 },
                { text: "Even when they ghost.", deleteAfter: true, pauseAfter: 2200 },
                { text: "No DMs required.", deleteAfter: true, pauseAfter: 2000 },
              ]}
              typingSpeed={60}
              deleteSpeed={30}
              className="justify-start text-rosybrown"
              textClassName="text-[48px] sm:text-[60px] md:text-[76px] lg:text-[88px] font-display font-semibold leading-[1] text-rosybrown"
            />
          </div>

          <p className="mt-8 max-w-md text-[17px] leading-[1.55] text-ink/70 sm:text-[18px]">
            FairLance locks the scope, locks the money, and lets an AI agent
            verify the work. So nobody can ghost you.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/app"
              className="group inline-flex h-13 items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[15px] font-medium text-cream transition-transform hover:-translate-y-0.5"
            >
              Start an escrow
              <span
                aria-hidden
                className="text-lg transition-transform group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
            <Link
              href="#how"
              className="inline-flex h-13 items-center justify-center rounded-full bg-butter px-7 py-3.5 text-[15px] font-medium text-ink transition-colors hover:bg-butter-deep"
            >
              How it works
            </Link>
          </div>
        </div>

        <div className="relative order-first lg:order-last">
          <HeroArt />
        </div>
      </div>
    </section>
  );
}
