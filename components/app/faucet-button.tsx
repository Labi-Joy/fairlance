"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { explorerUrl } from "@/lib/solana/cluster";
import { useCluster } from "@/components/providers/cluster-context";

export function FaucetButton() {
  const { publicKey } = useWallet();
  const { cluster } = useCluster();
  if (cluster === "mainnet-beta") return null;
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ tx?: string; error?: string } | null>(null);

  async function run() {
    if (!publicKey) return;
    setLoading(true);
    setResult(null);
    const r = await fetch("/api/faucet", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ wallet: publicKey.toBase58() }),
    });
    const j = await r.json();
    setLoading(false);
    setResult(j);
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        onClick={run}
        disabled={!publicKey || loading}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 bg-butter px-3 text-[12px] font-medium text-ink hover:bg-butter-deep disabled:opacity-60"
      >
        {loading ? "Minting..." : "Get test USDC + SOL"}
      </button>
      {result?.tx && (
        <a
          href={explorerUrl("devnet", "tx", result.tx)}
          target="_blank"
          rel="noreferrer"
          className="text-[10px] font-mono text-forest hover:underline"
        >
          ✓ sent · {result.tx.slice(0, 8)}...
        </a>
      )}
      {result?.error && (
        <span className="text-[10px] text-rosybrown">{result.error}</span>
      )}
    </div>
  );
}
