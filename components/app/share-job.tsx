"use client";

import { useState } from "react";

export function ShareJob({ jobId, freelancerWallet }: { jobId: string; freelancerWallet: string | null }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/app/job/${jobId}` : "";

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="rounded-[20px] bg-butter p-5 ring-1 ring-ink/10 sm:rounded-[24px] sm:p-6">
      <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[11px]">
        Share with your freelancer
      </div>
      <h3 className="mt-1 font-display text-[20px] font-semibold tracking-[-0.02em] text-ink sm:text-[22px]">
        Send this link to the person doing the work.
      </h3>
      <p className="mt-2 text-[13px] text-ink/70">
        They open it, connect{" "}
        {freelancerWallet ? (
          <>
            the wallet{" "}
            <code className="font-mono text-ink/80">{freelancerWallet.slice(0, 4)}…{freelancerWallet.slice(-4)}</code>
          </>
        ) : (
          "their wallet"
        )}
        , submit their deliverable. The agent takes it from there.
      </p>

      <div className="mt-4 flex items-center gap-2 rounded-xl bg-cream p-2 ring-1 ring-ink/10">
        <input
          readOnly
          value={url}
          onClick={(e) => (e.target as HTMLInputElement).select()}
          className="min-w-0 flex-1 bg-transparent px-2 py-1 font-mono text-[12px] text-ink/80 outline-none sm:text-[13px]"
        />
        <button
          onClick={copy}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-[12px] font-medium text-cream hover:opacity-90"
        >
          {copied ? "Copied ✓" : "Copy link"}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`I set up a FairLance escrow for our job. Open the link and connect your wallet to submit when ready: ${url}`)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 bg-cream px-3 text-[12px] font-medium text-ink hover:bg-butter-deep"
        >
          Share via WhatsApp
        </a>
        <a
          href={`mailto:?subject=${encodeURIComponent("FairLance escrow for our job")}&body=${encodeURIComponent(`I set up a FairLance escrow for our job on Solana. Open the link, connect your wallet, and submit your deliverable when ready. Funds release automatically once the agent verifies the work.\n\n${url}`)}`}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 bg-cream px-3 text-[12px] font-medium text-ink hover:bg-butter-deep"
        >
          Email
        </a>
      </div>
    </div>
  );
}
