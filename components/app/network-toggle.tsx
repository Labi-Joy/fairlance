"use client";

import { useState } from "react";
import { useCluster } from "@/components/providers/cluster-context";
import { CLUSTERS, type Cluster } from "@/lib/solana/cluster";

const order: Cluster[] = ["devnet", "mainnet-beta"];

export function NetworkToggle() {
  const { cluster, setCluster } = useCluster();
  const [showMainnetNotice, setShowMainnetNotice] = useState(false);

  return (
    <div className="relative">
      <div className="hidden items-center gap-1 rounded-full bg-butter p-1 text-[12px] font-medium sm:inline-flex">
        {order.map((c) => {
          const active = c === cluster;
          const isMainnet = c === "mainnet-beta";
          return (
            <button
              key={c}
              onClick={() => {
                if (isMainnet) {
                  setShowMainnetNotice((v) => !v);
                } else {
                  setCluster(c);
                  setShowMainnetNotice(false);
                }
              }}
              className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors ${
                active
                  ? "bg-ink text-cream"
                  : "text-ink/70 hover:bg-cream"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  c === "devnet" ? "bg-forest" : "bg-rosybrown"
                } ${active ? "opacity-100" : "opacity-60"}`}
              />
              {CLUSTERS[c].label}
              {isMainnet && (
                <span className="ml-0.5 text-[9px] uppercase tracking-wider text-ink/40">
                  soon
                </span>
              )}
            </button>
          );
        })}
      </div>

      {showMainnetNotice && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowMainnetNotice(false)}
          />
          <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl bg-ink p-4 text-cream shadow-[0_20px_40px_-10px_rgba(50,30,15,0.4)]">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-butter">
              <span className="h-1.5 w-1.5 rounded-full bg-rosybrown" />
              Mainnet · coming soon
            </div>
            <h4 className="mt-2 font-display text-[16px] font-semibold tracking-[-0.02em]">
              Devnet first. Mainnet after audit.
            </h4>
            <p className="mt-2 text-[12px] leading-relaxed text-cream/75">
              FairLance is live on Solana devnet during the Dev3pack hackathon
              so judges can run the full flow with free test USDC. Mainnet-beta
              with real USDC ships after a security audit — the escrow program
              handles real money, so we&apos;re not rushing it.
            </p>
            <a
              href="https://github.com/Labi-Joy/fairlance#whats-shipped-vs-future-work"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-butter hover:underline"
            >
              See roadmap →
            </a>
          </div>
        </>
      )}
    </div>
  );
}
