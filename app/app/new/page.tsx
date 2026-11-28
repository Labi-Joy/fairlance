"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { createEscrowDraft } from "./actions";

export default function NewEscrow() {
  const { publicKey, connected } = useWallet();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [freelancer, setFreelancer] = useState("");
  const [description, setDescription] = useState("");
  const [criteria, setCriteria] = useState("");
  const [amount, setAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [rushRate, setRushRate] = useState("1.5");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!publicKey) {
      setError("Connect your wallet first");
      return;
    }
    setSubmitting(true);
    const res = await createEscrowDraft({
      clientWallet: publicKey.toBase58(),
      freelancerWallet: freelancer.trim() || null,
      title,
      description,
      acceptanceCriteria: criteria,
      amountUsdc: Number(amount),
      deadline: new Date(deadline).toISOString(),
      rushPremiumRate: Number(rushRate),
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.push(`/app/job/${res.jobId}`);
  }

  if (!connected) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center sm:py-32">
        <h1 className="font-display text-[36px] font-semibold tracking-[-0.03em] text-ink">
          Connect first
        </h1>
        <p className="mt-3 text-[15px] text-ink/60">
          You need a wallet to create an escrow.
        </p>
        <Link
          href="/app"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-cream"
        >
          Go to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-14">
      <Link
        href="/app"
        className="inline-flex items-center gap-1 text-[13px] text-ink/60 transition-colors hover:text-ink"
      >
        ← Dashboard
      </Link>

      <div className="mt-5 sm:mt-6">
        <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[12px]">
          Post a job
        </div>
        <h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.03em] text-ink sm:text-[44px] md:text-[52px]">
          Set the terms.
        </h1>
        <p className="mt-3 max-w-xl text-[14px] text-ink/60 sm:text-[15px]">
          You&apos;re the client. Lock in the scope, deadline, and acceptance
          criteria. Next step you&apos;ll fund the escrow with USDC and share
          the job link with your freelancer.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="mt-8 space-y-5 rounded-[24px] bg-cream p-5 ring-1 ring-ink/10 sm:mt-10 sm:space-y-6 sm:rounded-[28px] sm:p-8"
      >
        <Field label="Job title" required>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Landing page build"
            className={fieldCls}
          />
        </Field>

        <Field label="Freelancer wallet" hint="Leave empty to open to applications">
          <input
            type="text"
            value={freelancer}
            onChange={(e) => setFreelancer(e.target.value)}
            placeholder="7xK9…pLm2"
            className={`${fieldCls} font-mono text-[14px]`}
          />
        </Field>

        <Field label="Description">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A short brief of the work."
            rows={3}
            className={`${fieldCls} resize-y`}
          />
        </Field>

        <Field
          label="Acceptance criteria"
          required
          hint="Plain English. The agent uses this to verify the deliverable."
        >
          <textarea
            required
            value={criteria}
            onChange={(e) => setCriteria(e.target.value)}
            placeholder={
              "- Live URL returns 200\n- Contains sections: Hero, Features, Pricing\n- Mobile responsive at 390px\n- Lighthouse perf score >= 90"
            }
            rows={6}
            className={`${fieldCls} resize-y`}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Amount (USDC)" required>
            <div className="relative">
              <input
                type="number"
                required
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1250"
                className={fieldCls}
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[13px] text-ink/40">
                USDC
              </span>
            </div>
          </Field>

          <Field label="Deadline" required>
            <input
              type="datetime-local"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={fieldCls}
            />
          </Field>
        </div>

        <Field label="Rush premium" hint="Multiplier if client compresses timeline >30%">
          <div className="relative w-32">
            <input
              type="number"
              step="0.1"
              min="1"
              value={rushRate}
              onChange={(e) => setRushRate(e.target.value)}
              className={fieldCls}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[13px] text-ink/40">
              x
            </span>
          </div>
        </Field>

        {error && (
          <div className="rounded-xl bg-rosybrown-soft/60 p-4 text-[13px] text-ink">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:justify-end">
          <Link
            href="/app"
            className="inline-flex h-12 items-center justify-center rounded-full border border-ink/15 px-6 text-[14px] text-ink/80 hover:bg-ink/5"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-medium text-cream transition-transform hover:-translate-y-0.5 disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create & continue"}
            <span aria-hidden className="text-lg">
              {" "}
            </span>
          </button>
        </div>

        <p className="text-[12px] text-ink/50">
          Saves a draft off-chain. Funding happens on the next step and
          triggers the on-chain escrow once Phase 2 ships.
        </p>
      </form>
    </div>
  );
}

const fieldCls =
  "block w-full rounded-xl border border-ink/15 bg-cream px-4 py-3 text-[15px] text-ink placeholder:text-ink/35 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20";

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[13px] font-medium text-ink">
          {label}
          {required && <span className="ml-0.5 text-rosybrown">*</span>}
        </span>
        {hint && <span className="text-[11px] text-ink/50">{hint}</span>}
      </div>
      {children}
    </label>
  );
}
