"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { supabaseBrowser } from "@/lib/supabase/client";

type Row = {
  id: string;
  title: string;
  status: string;
  created_at: string;
  client_wallet: string;
  freelancer_wallet: string | null;
  milestones: {
    id: string;
    amount_usdc: number;
    status: string;
    escrow_pda: string | null;
  }[];
};

const statusTint: Record<string, string> = {
  open: "bg-ink/5 text-ink/70",
  funded: "bg-butter text-ink",
  submitted: "bg-butter text-ink",
  verified: "bg-forest/15 text-forest",
  released: "bg-forest text-cream",
  disputed: "bg-rosybrown-soft/60 text-ink",
  refunded: "bg-ink/10 text-ink/70",
};

type Filter = "all" | "client" | "freelancer";

export function EscrowList() {
  const { publicKey } = useWallet();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const wallet = publicKey?.toBase58() ?? null;

  useEffect(() => {
    if (!wallet) return;
    const db = supabaseBrowser();
    (async () => {
      const { data } = await db
        .from("jobs")
        .select(
          "id, title, status, created_at, client_wallet, freelancer_wallet, milestones(id, amount_usdc, status, escrow_pda)"
        )
        .or(`client_wallet.eq.${wallet},freelancer_wallet.eq.${wallet}`)
        .order("created_at", { ascending: false });
      setRows((data ?? []) as Row[]);
    })();
  }, [wallet]);

  if (!rows) {
    return (
      <div className="rounded-[24px] bg-cream p-8 text-center text-[13px] text-ink/50 ring-1 ring-ink/10">
        Loading escrows...
      </div>
    );
  }

  // Compute role-separated stats
  let postedCount = 0, workedCount = 0;
  let lockedAsClient = 0, pendingAsFreelancer = 0, earnedTotal = 0;
  for (const j of rows) {
    const youClient = j.client_wallet === wallet;
    const youFreelancer = j.freelancer_wallet === wallet;
    for (const m of j.milestones ?? []) {
      const amt = Number(m.amount_usdc);
      if (youClient) {
        postedCount += 1;
        if (["funded", "submitted", "verified"].includes(m.status)) lockedAsClient += amt;
      }
      if (youFreelancer) {
        workedCount += 1;
        if (["funded", "submitted", "verified"].includes(m.status)) pendingAsFreelancer += amt;
        if (m.status === "released") earnedTotal += amt;
      }
    }
  }

  // Filter rows
  const filtered = rows.filter((j) => {
    if (filter === "client") return j.client_wallet === wallet;
    if (filter === "freelancer") return j.freelancer_wallet === wallet;
    return true;
  });

  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
        <StatCard eyebrow="Jobs posted" value={String(postedCount)} tone="butter" />
        <StatCard
          eyebrow="Locked (as client)"
          value={`$${lockedAsClient.toLocaleString()}`}
          suffix="USDC"
          tone="cream"
        />
        <StatCard eyebrow="Jobs worked" value={String(workedCount)} tone="butter" />
        <StatCard
          eyebrow="Pending payout"
          value={`$${pendingAsFreelancer.toLocaleString()}`}
          suffix="USDC"
          tone="cream"
          help="Locked by clients. Yours when the agent verifies your deliverable."
        />
        <StatCard
          eyebrow="Earned"
          value={`$${earnedTotal.toLocaleString()}`}
          suffix="USDC"
          tone="forest"
        />
      </div>

      <div className="mb-4 flex items-center gap-2 text-[12px]">
        {(["all", "client", "freelancer"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1.5 font-medium capitalize transition-colors ${
              filter === f ? "bg-ink text-cream" : "bg-ink/5 text-ink/70 hover:bg-ink/10"
            }`}
          >
            {f === "all" ? "All" : f === "client" ? "I hired" : "I worked"}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-ink/50">
          {filtered.length} {filtered.length === 1 ? "escrow" : "escrows"}
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState hasAnyEscrows={rows.length > 0} filter={filter} />
      ) : (
        <div className="space-y-3">
          {filtered.map((j) => {
            const m = j.milestones?.[0];
            const amount = m ? Number(m.amount_usdc) : 0;
            const status = m?.status ?? j.status;
            const youClient = j.client_wallet === wallet;
            return (
              <Link
                key={j.id}
                href={`/app/job/${j.id}`}
                className="group flex flex-col gap-3 rounded-[20px] bg-cream p-5 ring-1 ring-ink/10 transition-all hover:-translate-y-0.5 hover:ring-forest/30 sm:flex-row sm:items-center sm:justify-between sm:rounded-[24px] sm:p-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        statusTint[status] ?? "bg-ink/5 text-ink/70"
                      }`}
                    >
                      {status}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        youClient ? "bg-rosybrown-soft/60 text-rosybrown" : "bg-forest/15 text-forest"
                      }`}
                    >
                      {youClient ? "You hired" : "You worked"}
                    </span>
                    <span className="text-[11px] text-ink/50">
                      {new Date(j.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-[18px] font-semibold tracking-[-0.02em] text-ink sm:text-[20px]">
                    {j.title}
                  </h3>
                </div>
                <div className="flex items-baseline gap-3 sm:flex-col sm:items-end sm:gap-0">
                  <div className="font-display text-[22px] font-semibold text-ink sm:text-[24px]">
                    ${amount.toLocaleString()}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-ink/50">
                    USDC
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}

function StatCard({
  eyebrow,
  value,
  suffix,
  tone,
  help,
}: {
  eyebrow: string;
  value: string;
  suffix?: string;
  tone: "butter" | "cream" | "forest";
  help?: string;
}) {
  const classes =
    tone === "butter"
      ? "bg-butter"
      : tone === "forest"
        ? "bg-forest/10 ring-1 ring-forest/20"
        : "bg-cream ring-1 ring-ink/10";
  return (
    <div className={`rounded-[20px] p-5 sm:rounded-[24px] sm:p-6 ${classes}`} title={help}>
      <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[11px]">
        {eyebrow}
      </div>
      <div className="mt-2 font-display text-[28px] font-semibold text-ink sm:mt-3 sm:text-[36px]">
        {value}
        {suffix && (
          <span className="ml-1 text-[11px] font-sans text-ink/50 sm:text-[13px]">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function EmptyState({
  hasAnyEscrows,
  filter,
}: {
  hasAnyEscrows: boolean;
  filter: Filter;
}) {
  if (filter === "client") {
    return (
      <div className="rounded-[24px] bg-cream p-8 text-center ring-1 ring-ink/10 sm:p-12">
        <h2 className="font-display text-[20px] font-semibold text-ink sm:text-[22px]">
          You haven&apos;t posted any jobs.
        </h2>
        <p className="mt-2 max-w-sm mx-auto text-[13px] text-ink/60 sm:text-[14px]">
          Post your first job and lock in the scope before anyone can ghost you.
        </p>
        <Link
          href="/app/new"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-cream transition-transform hover:-translate-y-0.5"
        >
          + Post a job
        </Link>
      </div>
    );
  }
  if (filter === "freelancer") {
    return (
      <div className="rounded-[24px] bg-cream p-8 text-center ring-1 ring-ink/10 sm:p-12">
        <h2 className="font-display text-[20px] font-semibold text-ink sm:text-[22px]">
          No deliverables yet.
        </h2>
        <p className="mt-2 max-w-sm mx-auto text-[13px] text-ink/60 sm:text-[14px]">
          When a client shares a FairLance link with you, open it and claim the
          job. Your work history shows up here.
        </p>
      </div>
    );
  }
  // all / empty
  return (
    <div className="rounded-[24px] bg-cream p-8 text-center ring-1 ring-ink/10 sm:p-12">
      <h2 className="font-display text-[20px] font-semibold text-ink sm:text-[22px]">
        {hasAnyEscrows ? "No escrows match this filter." : "No escrows yet."}
      </h2>
      <p className="mt-2 max-w-sm mx-auto text-[13px] text-ink/60 sm:text-[14px]">
        {hasAnyEscrows
          ? "Try another filter."
          : "Post your first job as a client, or wait for a client to share a FairLance link with you as a freelancer."}
      </p>
      {!hasAnyEscrows && (
        <Link
          href="/app/new"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-cream transition-transform hover:-translate-y-0.5"
        >
          Post a job
        </Link>
      )}
    </div>
  );
}
