"use client";

import { useState } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { buildFundTxClient, toSmallest } from "@/lib/solana/build-client-tx";
import { explorerUrl } from "@/lib/solana/cluster";
import { useCluster } from "@/components/providers/cluster-context";

type Props = {
  milestoneId: string;
  amountUsdc: number;
  escrowPda: string | null;
};

type Stage = "idle" | "initing" | "building" | "signing" | "sending" | "confirmed";

export function FundMilestone({ milestoneId, amountUsdc, escrowPda }: Props) {
  const { publicKey, signTransaction } = useWallet();
  const { connection } = useConnection();
  const { cluster } = useCluster();
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [tx, setTx] = useState<string | null>(null);

  async function logAttempt(status: "pending" | "success" | "failed", sig?: string, err?: string) {
    try {
      await fetch("/api/tx-log", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          milestoneId,
          kind: "fund",
          signature: sig ?? null,
          status,
          error: err ?? null,
        }),
      });
    } catch {
      /* non-fatal */
    }
  }

  async function run() {
    if (!publicKey || !signTransaction) return;
    setError(null);
    setTx(null);

    setStage("initing");
    const initRes = await fetch(`/api/milestone/${milestoneId}/init-vault?cluster=${cluster}`, { method: "POST" });
    const init = await initRes.json();
    if (!initRes.ok) {
      setError(init.error);
      setStage("idle");
      await logAttempt("failed", undefined, init.error);
      return;
    }

    setStage("building");
    let unsigned;
    try {
      unsigned = await buildFundTxClient({
        conn: connection,
        payer: publicKey,
        vaultOwner: new PublicKey(init.vaultPubkey),
        mint: new PublicKey(init.mint),
        amount: toSmallest(amountUsdc),
      });
    } catch (e) {
      const m = e instanceof Error ? e.message : "build failed";
      setError(m);
      setStage("idle");
      await logAttempt("failed", undefined, m);
      return;
    }

    setStage("signing");
    let signed;
    try {
      signed = await signTransaction(unsigned);
    } catch (e) {
      const m = e instanceof Error ? e.message : "signing rejected";
      setError(m);
      setStage("idle");
      await logAttempt("failed", undefined, m);
      return;
    }

    setStage("sending");
    try {
      await logAttempt("pending");
      const sig = await connection.sendRawTransaction(signed.serialize(), {
        skipPreflight: true,
        maxRetries: 5,
        preflightCommitment: "confirmed",
      });
      await connection.confirmTransaction(
        {
          signature: sig,
          blockhash: unsigned.recentBlockhash!,
          lastValidBlockHeight: unsigned.lastValidBlockHeight!,
        },
        "confirmed"
      );
      setTx(sig);
      setStage("confirmed");
      await logAttempt("success", sig);
      // Update milestone status
      await fetch(`/api/milestone/${milestoneId}/mark-funded`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ signature: sig }),
      });
    } catch (e) {
      const m = e instanceof Error ? e.message : "send failed";
      setError(m);
      setStage("idle");
      await logAttempt("failed", undefined, m);
    }
  }

  if (stage === "confirmed" && tx) {
    return (
      <div className="rounded-[20px] bg-forest p-5 text-cream sm:rounded-[24px] sm:p-6">
        <div className="text-[10px] font-semibold uppercase tracking-[0.15em] opacity-80">
          Milestone funded
        </div>
        <div className="mt-2 font-display text-[22px] font-semibold tracking-[-0.02em] sm:text-[24px]">
          ${amountUsdc.toLocaleString()} USDC locked.
        </div>
        <p className="mt-2 text-[13px] opacity-90">
          Freelancer can now submit a deliverable. Agent will verify and release
          automatically on pass.
        </p>
        <a
          href={explorerUrl(cluster, "tx", tx)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex max-w-full items-center gap-1.5 overflow-hidden truncate rounded-full bg-cream/15 px-3 py-1.5 font-mono text-[11px] text-cream hover:bg-cream/25"
        >
          View on explorer · {tx.slice(0, 10)}...
        </a>
      </div>
    );
  }

  return (
    <div className="rounded-[20px] bg-butter p-5 ring-1 ring-ink/10 sm:rounded-[24px] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
            Fund milestone
          </div>
          <h3 className="mt-1 font-display text-[20px] font-semibold tracking-[-0.02em] text-ink sm:text-[22px]">
            Lock ${amountUsdc.toLocaleString()} USDC in escrow.
          </h3>
          <p className="mt-2 text-[13px] text-ink/70">
            Your wallet signs a USDC transfer to a vault address. Funds unlock
            when the agent verifies the deliverable, or refund if the deadline
            passes.
          </p>
        </div>
        <button
          onClick={run}
          disabled={!publicKey || (stage !== "idle" && !error)}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 text-[13px] font-medium text-cream transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {stage === "idle" && !error && "Fund now"}
          {stage === "idle" && error && "Try again"}
          {stage === "initing" && "Preparing..."}
          {stage === "building" && "Building..."}
          {stage === "signing" && "Sign in wallet..."}
          {stage === "sending" && "Confirming..."}
        </button>
      </div>
      {escrowPda && (
        <a
          href={explorerUrl(cluster, "address", escrowPda)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block overflow-hidden truncate font-mono text-[10px] text-ink/50 hover:text-ink hover:underline"
        >
          Vault: {escrowPda.slice(0, 10)}...{escrowPda.slice(-6)} ↗
        </a>
      )}
      {error && (
        <div className="mt-3 rounded-xl bg-rosybrown-soft/60 p-3 text-[12px] text-ink">
          {error}
        </div>
      )}
    </div>
  );
}
