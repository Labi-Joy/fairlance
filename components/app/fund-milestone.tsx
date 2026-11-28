"use client";

import { useState } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { Transaction } from "@solana/web3.js";
import { explorerUrl } from "@/lib/solana/cluster";

type Props = {
  milestoneId: string;
  amountUsdc: number;
  escrowPda: string | null;
};

export function FundMilestone({ milestoneId, amountUsdc, escrowPda }: Props) {
  const { publicKey, signTransaction } = useWallet();
  const { connection } = useConnection();
  const [stage, setStage] = useState<"idle" | "initing" | "building" | "signing" | "sending" | "confirmed">("idle");
  const [error, setError] = useState<string | null>(null);
  const [tx, setTx] = useState<string | null>(null);

  async function run() {
    if (!publicKey || !signTransaction) return;
    setError(null);
    setTx(null);

    // 1. Make sure vault exists
    setStage("initing");
    const initRes = await fetch(`/api/milestone/${milestoneId}/init-vault`, { method: "POST" });
    const init = await initRes.json();
    if (!initRes.ok) {
      setError(init.error);
      setStage("idle");
      return;
    }

    // 2. Ask server to build the transfer tx
    setStage("building");
    const txRes = await fetch(`/api/milestone/${milestoneId}/fund-tx`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ payer: publicKey.toBase58() }),
    });
    const txJson = await txRes.json();
    if (!txRes.ok) {
      setError(txJson.error);
      setStage("idle");
      return;
    }

    // 3. Sign with Phantom
    setStage("signing");
    const bytes = Uint8Array.from(Buffer.from(txJson.tx, "base64"));
    const tx = Transaction.from(bytes);

    let signed: Transaction;
    try {
      signed = await signTransaction(tx);
    } catch (e) {
      setError(e instanceof Error ? e.message : "signing rejected");
      setStage("idle");
      return;
    }

    // 4. Send + confirm
    setStage("sending");
    try {
      const sig = await connection.sendRawTransaction(signed.serialize());
      await connection.confirmTransaction(sig, "confirmed");
      setTx(sig);
      setStage("confirmed");
    } catch (e) {
      setError(e instanceof Error ? e.message : "send failed");
      setStage("idle");
    }
  }

  if (stage === "confirmed" && tx) {
    return (
      <div className="rounded-[24px] bg-forest p-6 text-cream">
        <div className="text-[10px] font-semibold uppercase tracking-[0.15em] opacity-80">
          Milestone funded
        </div>
        <div className="mt-2 font-display text-[22px] font-semibold tracking-[-0.02em]">
          ${amountUsdc.toLocaleString()} USDC locked.
        </div>
        <p className="mt-2 text-[13px] opacity-90">
          Freelancer can now submit a deliverable. Agent will verify and release
          automatically on pass.
        </p>
        <a
          href={explorerUrl("devnet", "tx", tx)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-cream/15 px-3 py-1.5 font-mono text-[11px] text-cream hover:bg-cream/25"
        >
          View on explorer · {tx.slice(0, 10)}...
        </a>
      </div>
    );
  }

  return (
    <div className="rounded-[24px] bg-butter p-6 ring-1 ring-ink/10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
            Fund milestone
          </div>
          <h3 className="mt-1 font-display text-[22px] font-semibold tracking-[-0.02em] text-ink">
            Lock ${amountUsdc.toLocaleString()} USDC in escrow.
          </h3>
          <p className="mt-2 text-[13px] text-ink/70">
            Your wallet will sign a USDC transfer to a vault address. Funds
            unlock when the agent verifies the deliverable, or refund if the
            deadline passes.
          </p>
        </div>
        <button
          onClick={run}
          disabled={!publicKey || stage !== "idle"}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13px] font-medium text-cream transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {stage === "idle" && "Fund now"}
          {stage === "initing" && "Preparing..."}
          {stage === "building" && "Building tx..."}
          {stage === "signing" && "Sign in wallet..."}
          {stage === "sending" && "Confirming..."}
        </button>
      </div>
      {escrowPda && (
        <div className="mt-3 font-mono text-[10px] text-ink/50">
          Vault: {escrowPda.slice(0, 10)}...{escrowPda.slice(-6)}
        </div>
      )}
      {error && (
        <div className="mt-3 rounded-xl bg-rosybrown-soft/60 p-3 text-[13px] text-ink">
          {error}
        </div>
      )}
    </div>
  );
}
