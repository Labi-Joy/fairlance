import Link from "next/link";

export default function NewEscrow() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-6 sm:py-14">
      <Link
        href="/app"
        className="inline-flex items-center gap-1 text-[13px] text-ink/60 transition-colors hover:text-ink"
      >
        ← Dashboard
      </Link>
      <div className="mt-6">
        <div className="text-[12px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
          New escrow
        </div>
        <h1 className="mt-2 font-display text-[40px] font-semibold tracking-[-0.03em] text-ink sm:text-[52px]">
          Set the terms.
        </h1>
        <p className="mt-3 max-w-xl text-[15px] text-ink/60">
          Fill in the scope, acceptance criteria and amount. The agent will
          enforce these against any work you submit.
        </p>
      </div>

      <div className="mt-10 rounded-[28px] bg-butter/50 p-10 text-center ring-1 ring-ink/10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cream">
          <span className="font-display text-xl font-semibold text-ink">⚙</span>
        </div>
        <h2 className="mt-5 font-display text-[22px] font-semibold text-ink">
          Coming in the next commit
        </h2>
        <p className="mt-2 text-[14px] text-ink/60">
          The create-escrow form ships with Phase 3. Smart contract lands
          first.
        </p>
      </div>
    </div>
  );
}
