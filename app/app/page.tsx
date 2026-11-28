"use client";

import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useCluster } from "@/components/providers/cluster-context";
import { FaucetButton } from "@/components/app/faucet-button";
import { EscrowList } from "@/components/app/escrow-list";

export default function Dashboard() {
  const { connected, publicKey } = useWallet();
  const { cluster } = useCluster();
  const { setVisible } = useWalletModal();

  if (!connected) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-5 py-20 text-center sm:py-32">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-butter sm:h-16 sm:w-16">
          <svg viewBox="0 0 24 24" className="h-7 w-7 sm:h-8 sm:w-8" fill="none" aria-hidden>
            <path d="M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm12 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" fill="oklch(0.19 0.015 60)" />
            <path d="M18 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10" stroke="oklch(0.19 0.015 60)" strokeWidth="1.8" fill="none" />
          </svg>
        </div>
        <h1 className="font-display text-[32px] font-semibold tracking-[-0.03em] text-ink sm:text-[48px] md:text-[56px]">
          Connect your wallet
        </h1>
        <p className="mt-4 max-w-sm text-[15px] text-ink/60 sm:text-[16px]">
          Use Phantom or Solflare. You&apos;re on{" "}
          <span className="font-medium text-ink">
            {cluster === "devnet" ? "Devnet" : "Mainnet"}
          </span>
          . Flip your wallet&apos;s network in Phantom settings → Developer
          Settings → Testnet Mode.
        </p>
        <button
          onClick={() => setVisible(true)}
          className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-cream transition-transform hover:-translate-y-0.5"
        >
          Connect wallet
          <span aria-hidden className="text-lg">→</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[12px]">
            Your dashboard
          </div>
          <h1 className="mt-2 font-display text-[32px] font-semibold tracking-[-0.03em] text-ink sm:text-[44px] md:text-[52px]">
            Welcome back.
          </h1>
          <p className="mt-2 text-[13px] text-ink/60 sm:text-[14px]">
            Signed in as{" "}
            <span className="font-mono text-ink">
              {publicKey?.toBase58().slice(0, 4)}…{publicKey?.toBase58().slice(-4)}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FaucetButton />
          <Link
            href="/app/new"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-cream transition-transform hover:-translate-y-0.5 sm:h-12"
          >
            + Post a job
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <EscrowList />
      </div>
    </div>
  );
}
