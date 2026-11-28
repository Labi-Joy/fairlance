"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";

export function ClaimJob({ jobId }: { jobId: string }) {
  const router = useRouter();
  const { publicKey } = useWallet();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function claim() {
    if (!publicKey) return;
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/job/${jobId}/claim`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ wallet: publicKey.toBase58() }),
    });
    const j = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(j.error ?? "claim failed");
      return;
    }
    router.refresh();
  }

  return (
    <div className="rounded-[20px] bg-butter p-5 ring-1 ring-ink/10 sm:rounded-[24px] sm:p-6">
      <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[11px]">
        Open to freelancers
      </div>
      <h3 className="mt-1 font-display text-[20px] font-semibold tracking-[-0.02em] text-ink sm:text-[22px]">
        The client didn&apos;t pick a freelancer yet.
      </h3>
      <p className="mt-2 text-[13px] text-ink/70">
        Claim this job with your wallet — once you do, you&apos;re the only one
        who can submit the deliverable and receive the USDC when the agent
        verifies it.
      </p>
      <button
        onClick={claim}
        disabled={!publicKey || loading}
        className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-medium text-cream transition-transform hover:-translate-y-0.5 disabled:opacity-60"
      >
        {loading ? "Claiming..." : "Claim this job"}
      </button>
      {error && (
        <div className="mt-3 rounded-xl bg-rosybrown-soft/60 p-3 text-[12px] text-ink">
          {error}
        </div>
      )}
    </div>
  );
}
