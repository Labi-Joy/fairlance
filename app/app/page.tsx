"use client";

import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useCluster } from "@/components/providers/cluster-context";
import { FaucetButton } from "@/components/app/faucet-button";

export default function Dashboard() {
  const { connected, publicKey } = useWallet();
  const { cluster } = useCluster();
  const { setVisible } = useWalletModal();

  if (!connected) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-5 py-28 text-center sm:py-40">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-butter">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden>
            <path
              d="M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm12 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"
              fill="oklch(0.19 0.015 60)"
            />
            <path
              d="M18 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10"
              stroke="oklch(0.19 0.015 60)"
              strokeWidth="1.8"
              fill="none"
            />
          </svg>
        </div>
        <h1 className="font-display text-[40px] font-semibold tracking-[-0.03em] text-ink sm:text-[56px]">
          Connect your wallet
        </h1>
        <p className="mt-4 max-w-sm text-[16px] text-ink/60">
          Use Phantom or Solflare. You&apos;re on{" "}
          <span className="font-medium text-ink">
            {cluster === "devnet" ? "Devnet" : "Mainnet"}
          </span>
          . Switch in the top nav.
        </p>
        <button
          onClick={() => setVisible(true)}
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-[15px] font-medium text-cream transition-transform hover:-translate-y-0.5"
        >
          Connect wallet
          <span aria-hidden className="text-lg">
            →
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="text-[12px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
            Your dashboard
          </div>
          <h1 className="mt-2 font-display text-[40px] font-semibold tracking-[-0.03em] text-ink sm:text-[52px]">
            Welcome back.
          </h1>
          <p className="mt-2 text-[14px] text-ink/60">
            Signed in as{" "}
            <span className="font-mono text-ink">
              {publicKey?.toBase58().slice(0, 4)}…{publicKey?.toBase58().slice(-4)}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FaucetButton />
          <Link
            href="/app/new"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-cream transition-transform hover:-translate-y-0.5"
          >
            + New escrow
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <div className="rounded-[24px] bg-butter p-6">
          <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
            Active escrows
          </div>
          <div className="mt-3 font-display text-[44px] font-semibold text-ink">
            0
          </div>
        </div>
        <div className="rounded-[24px] bg-cream p-6 ring-1 ring-ink/10">
          <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
            Locked value
          </div>
          <div className="mt-3 font-display text-[44px] font-semibold text-ink">
            $0
            <span className="ml-1 text-[14px] font-sans text-ink/50">USDC</span>
          </div>
        </div>
        <div className="rounded-[24px] bg-cream p-6 ring-1 ring-ink/10">
          <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
            Released
          </div>
          <div className="mt-3 font-display text-[44px] font-semibold text-ink">
            $0
            <span className="ml-1 text-[14px] font-sans text-ink/50">USDC</span>
          </div>
        </div>
      </div>

      <div className="mt-10 rounded-[28px] bg-cream p-8 ring-1 ring-ink/10">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-butter">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
              <path
                d="M4 14h16M4 10h16M4 6h10M4 18h8"
                stroke="oklch(0.19 0.015 60)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h2 className="mt-5 font-display text-[22px] font-semibold text-ink">
            No escrows yet
          </h2>
          <p className="mt-2 max-w-sm text-[14px] text-ink/60">
            Create your first job escrow and lock in the scope before anyone
            can ghost you.
          </p>
          <Link
            href="/app/new"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-cream transition-transform hover:-translate-y-0.5"
          >
            Create escrow
          </Link>
        </div>
      </div>
    </div>
  );
}
