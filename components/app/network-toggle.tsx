"use client";

import { useCluster } from "@/components/providers/cluster-context";
import { CLUSTERS, type Cluster } from "@/lib/solana/cluster";

const order: Cluster[] = ["devnet", "mainnet-beta"];

export function NetworkToggle({ className = "" }: { className?: string }) {
  const { cluster, setCluster } = useCluster();

  return (
    <div className={`inline-flex items-center gap-1 rounded-full bg-butter p-1 text-[11px] font-medium sm:text-[12px] ${className}`}>
      {order.map((c) => {
        const active = c === cluster;
        return (
          <button
            key={c}
            onClick={() => setCluster(c)}
            className={`relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 transition-colors sm:px-3 ${
              active ? "bg-ink text-cream" : "text-ink/70 hover:bg-cream"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                c === "devnet" ? "bg-forest" : "bg-rosybrown"
              } ${active ? "opacity-100" : "opacity-60"}`}
            />
            {CLUSTERS[c].label}
          </button>
        );
      })}
    </div>
  );
}
