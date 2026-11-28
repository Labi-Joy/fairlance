"use client";

import { useCluster } from "@/components/providers/cluster-context";

export function MainnetBanner() {
  const { cluster } = useCluster();
  if (cluster !== "mainnet-beta") return null;

  return (
    <div className="border-b border-rosybrown/30 bg-rosybrown/15 px-4 py-2.5 text-center text-[12px] text-ink sm:text-[13px]">
      <span className="font-semibold text-rosybrown">Mainnet-beta.</span>{" "}
      You&apos;re using <strong>real USDC</strong>. Verify every transaction in
      your wallet. Server-signed release is in beta — funds you deposit may be
      temporarily held until the signer wallet is topped up with SOL for gas.
    </div>
  );
}
