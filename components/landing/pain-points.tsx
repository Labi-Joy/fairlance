const pains = [
  {
    tag: "The scope creep",
    title: "Six-month jobs become two-month death marches.",
    fix: "Scope and deadline are hashed on-chain. Compression above 30% requires a signed amendment and a rush premium.",
    tint: "bg-butter/50",
  },
  {
    tag: "The ghost + revoke",
    title: "You wake up removed from the repo. No warning. No pay.",
    fix: "We snapshot your contributions on a schedule. Lockouts can't erase the record. You can trigger release from your phone.",
    tint: "bg-rosybrown-soft/40",
  },
  {
    tag: "The student tax",
    title: "You're carrying 18 units at the same time.",
    fix: "If the client goes silent after you submit, funds auto-release. You never need their cooperation to get paid.",
    tint: "bg-forest/10",
  },
];

export function PainPoints() {
  return (
    <section id="pain" className="relative px-5 py-28 sm:px-6 sm:py-36">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <div className="text-[13px] font-medium uppercase tracking-[0.15em] text-forest">
            The problem
          </div>
          <h2 className="mt-5 font-display font-semibold text-[40px] leading-[1.02] tracking-[-0.03em] text-ink sm:text-[56px] md:text-[64px]">
            Every freelancer{" "}
            <span className="text-rosybrown">has a story.</span>
          </h2>
          <p className="mt-5 text-[17px] text-ink/60">
            We&apos;re tired of being the story.
          </p>
        </div>

        <div className="mt-20 space-y-5">
          {pains.map((p, i) => (
            <article
              key={p.tag}
              className="group grid items-start gap-6 border-t border-ink/10 py-10 md:grid-cols-[1fr_1.4fr_1fr] md:gap-10"
            >
              <div>
                <div className="font-mono text-[11px] text-ink/40">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="mt-3 text-[13px] font-medium uppercase tracking-[0.1em] text-ink/70">
                  {p.tag}
                </div>
              </div>
              <h3 className="font-display font-medium text-[26px] leading-[1.15] tracking-[-0.02em] text-ink sm:text-[30px]">
                {p.title}
              </h3>
              <div className={`rounded-2xl ${p.tint} p-5`}>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-rosybrown">
                  <span className="h-1 w-1 rounded-full bg-rosybrown" />
                  How we fix it
                </div>
                <p className="text-[14px] leading-relaxed text-ink/80">
                  {p.fix}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
