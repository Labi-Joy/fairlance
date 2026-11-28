import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { SubmitDeliverable } from "@/components/app/submit-deliverable";
import { FundMilestone } from "@/components/app/fund-milestone";

export default async function JobDetail({ params }: PageProps<"/app/job/[id]">) {
  const { id } = await params;
  const db = supabaseServer();
  const { data: job } = await db.from("jobs").select("*").eq("id", id).single();
  if (!job) notFound();

  const { data: milestones } = await db
    .from("milestones")
    .select("*")
    .eq("job_id", id)
    .order("idx", { ascending: true });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-14">
      <Link
        href="/app"
        className="inline-flex items-center gap-1 text-[13px] text-ink/60 transition-colors hover:text-ink"
      >
        ← Dashboard
      </Link>

      <div className="mt-5 sm:mt-6">
        <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[12px]">
          Job · {job.status}
        </div>
        <h1 className="mt-2 font-display text-[28px] font-semibold tracking-[-0.03em] text-ink sm:text-[36px] md:text-[44px]">
          {job.title}
        </h1>
        {job.description && (
          <p className="mt-3 max-w-2xl text-[14px] text-ink/70 sm:text-[15px]">
            {job.description}
          </p>
        )}
      </div>

      <div className="mt-8 space-y-4 sm:mt-10">
        {(milestones ?? []).map((m) => (
          <article
            key={m.id}
            className="rounded-[20px] bg-cream p-5 ring-1 ring-ink/10 sm:rounded-[24px] sm:p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[11px]">
                  Milestone #{m.idx}
                </div>
                <h2 className="mt-1 font-display text-[20px] font-semibold tracking-[-0.02em] text-ink sm:text-[22px]">
                  {m.title}
                </h2>
              </div>
              <div className="text-left sm:text-right">
                <div className="font-display text-[26px] font-semibold text-ink sm:text-[28px]">
                  ${Number(m.amount_usdc).toLocaleString()}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-ink/50 sm:text-[11px]">
                  USDC
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-butter/50 p-4">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-rosybrown sm:text-[11px]">
                Acceptance criteria
              </div>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-[13px] text-ink/80 sm:text-[14px]">
                {m.acceptance_criteria}
              </pre>
            </div>

            <div className="mt-4 flex flex-col items-start gap-2 border-t border-ink/10 pt-4 text-[12px] text-ink/60 sm:flex-row sm:items-center sm:justify-between">
              <span>
                Deadline:{" "}
                {m.deadline ? new Date(m.deadline).toLocaleString() : "—"}
              </span>
              <span className="rounded-full bg-ink/5 px-2.5 py-1 text-[11px] font-medium text-ink/70">
                {m.status}
              </span>
            </div>
          </article>
        ))}
      </div>

      {milestones && milestones.length > 0 && (
        <>
          {milestones[0].status === "open" && (
            <div className="mt-6">
              <FundMilestone
                milestoneId={milestones[0].id}
                amountUsdc={Number(milestones[0].amount_usdc)}
                escrowPda={milestones[0].escrow_pda}
              />
            </div>
          )}
          {milestones[0].status !== "open" &&
            milestones[0].status !== "released" &&
            milestones[0].status !== "refunded" && (
              <div className="mt-6">
                <SubmitDeliverable milestoneId={milestones[0].id} />
              </div>
            )}
          {milestones[0].status === "released" && (
            <div className="mt-6 rounded-[20px] bg-forest p-5 text-cream sm:rounded-[24px] sm:p-6">
              <div className="text-[10px] font-semibold uppercase tracking-[0.15em] opacity-80">
                Released
              </div>
              <div className="mt-2 font-display text-[22px] font-semibold">
                USDC paid to freelancer.
              </div>
              <p className="mt-2 text-[13px] opacity-90">
                The agent verified the deliverable and released the escrow
                automatically.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
