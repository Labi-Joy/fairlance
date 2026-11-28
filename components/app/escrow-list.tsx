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

export function EscrowList() {
  const { publicKey } = useWallet();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [totals, setTotals] = useState({ active: 0, locked: 0, released: 0 });

  useEffect(() => {
    if (!publicKey) return;
    const wallet = publicKey.toBase58();
    const db = supabaseBrowser();
    (async () => {
      const { data } = await db
        .from("jobs")
        .select("id, title, status, created_at, milestones(id, amount_usdc, status, escrow_pda)")
        .or(`client_wallet.eq.${wallet},freelancer_wallet.eq.${wallet}`)
        .order("created_at", { ascending: false });
      const list = (data ?? []) as Row[];
      setRows(list);

      let active = 0;
      let locked = 0;
      let released = 0;
      for (const j of list) {
        for (const m of j.milestones ?? []) {
          if (["funded", "submitted", "verified"].includes(m.status)) {
            active += 1;
            locked += Number(m.amount_usdc);
          } else if (m.status === "released") {
            released += Number(m.amount_usdc);
          }
        }
      }
      setTotals({ active, locked, released });
    })();
  }, [publicKey]);

  if (!rows) {
    return <div className="rounded-[24px] bg-cream p-8 text-center text-[13px] text-ink/50 ring-1 ring-ink/10">Loading escrows...</div>;
  }

  return (
    <>
      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
        <div className="rounded-[20px] bg-butter p-5 sm:rounded-[24px] sm:p-6">
          <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[11px]">
            Active escrows
          </div>
          <div className="mt-2 font-display text-[32px] font-semibold text-ink sm:mt-3 sm:text-[44px]">
            {totals.active}
          </div>
        </div>
        <div className="rounded-[20px] bg-cream p-5 ring-1 ring-ink/10 sm:rounded-[24px] sm:p-6">
          <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[11px]">
            Locked value
          </div>
          <div className="mt-2 font-display text-[32px] font-semibold text-ink sm:mt-3 sm:text-[44px]">
            ${totals.locked.toLocaleString()}
            <span className="ml-1 text-[12px] font-sans text-ink/50 sm:text-[14px]">USDC</span>
          </div>
        </div>
        <div className="col-span-2 rounded-[20px] bg-forest/10 p-5 ring-1 ring-forest/20 sm:rounded-[24px] sm:p-6 md:col-span-1">
          <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-forest sm:text-[11px]">
            Released to date
          </div>
          <div className="mt-2 font-display text-[32px] font-semibold text-ink sm:mt-3 sm:text-[44px]">
            ${totals.released.toLocaleString()}
            <span className="ml-1 text-[12px] font-sans text-ink/50 sm:text-[14px]">USDC</span>
          </div>
        </div>
      </div>

      {/* List */}
      {rows.length === 0 ? (
        <div className="rounded-[24px] bg-cream p-8 text-center ring-1 ring-ink/10 sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-butter sm:h-14 sm:w-14">
            <svg viewBox="0 0 24 24" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" aria-hidden>
              <path d="M4 14h16M4 10h16M4 6h10M4 18h8" stroke="oklch(0.19 0.015 60)" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <h2 className="mt-5 font-display text-[20px] font-semibold text-ink sm:text-[22px]">
            No escrows yet
          </h2>
          <p className="mt-2 max-w-sm mx-auto text-[13px] text-ink/60 sm:text-[14px]">
            Post your first job and lock in the scope before anyone can ghost you.
          </p>
          <Link
            href="/app/new"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-cream transition-transform hover:-translate-y-0.5"
          >
            Post a job
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((j) => {
            const m = j.milestones?.[0];
            const amount = m ? Number(m.amount_usdc) : 0;
            const status = m?.status ?? j.status;
            return (
              <Link
                key={j.id}
                href={`/app/job/${j.id}`}
                className="group flex flex-col gap-3 rounded-[20px] bg-cream p-5 ring-1 ring-ink/10 transition-all hover:-translate-y-0.5 hover:ring-forest/30 sm:flex-row sm:items-center sm:justify-between sm:rounded-[24px] sm:p-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusTint[status] ?? "bg-ink/5 text-ink/70"}`}>
                      {status}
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
                  <div className="text-[10px] uppercase tracking-wider text-ink/50">USDC</div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
