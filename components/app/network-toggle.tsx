"use client";

import { useCluster } from "@/components/providers/cluster-context";
import { CLUSTERS, type Cluster } from "@/lib/solana/cluster";

const order: Cluster[] = ["devnet", "mainnet-beta"];

export function NetworkToggle() {
  const { cluster, setCluster } = useCluster();

  return (
    <div className="hidden items-center gap-1 rounded-full bg-butter p-1 text-[12px] font-medium sm:inline-flex">
      {order.map((c) => {
        const active = c === cluster;
        const disabled = c === "mainnet-beta";
        return (
          <button
            key={c}
            onClick={() => !disabled && setCluster(c)}
            disabled={disabled}
            className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
              active
                ? "bg-ink text-cream"
                : disabled
                  ? "cursor-not-allowed text-ink/40"
                  : "text-ink/70 hover:bg-cream"
            }`}
            title={disabled ? "Mainnet is view-only during the hackathon" : undefined}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                c === "devnet" ? "bg-forest" : "bg-rosybrown"
              } ${active ? "opacity-100" : "opacity-60"}`}
            />
            {CLUSTERS[c].label}
            {disabled && (
              <span className="ml-0.5 text-[9px] uppercase tracking-wider text-ink/40">
                soon
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
