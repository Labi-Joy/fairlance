"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";

function truncate(addr: string) {
  return `${addr.slice(0, 4)}…${addr.slice(-4)}`;
}

export function WalletButton() {
  const { publicKey, disconnect, connecting, connected } = useWallet();
  const { setVisible } = useWalletModal();

  if (connected && publicKey) {
    return (
      <button
        onClick={() => disconnect()}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 bg-cream px-4 text-[13px] font-medium text-ink transition-colors hover:bg-butter"
        title="Click to disconnect"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-forest" />
        <span className="font-mono">{truncate(publicKey.toBase58())}</span>
      </button>
    );
  }

  return (
    <button
      onClick={() => setVisible(true)}
      disabled={connecting}
      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-[14px] font-medium text-cream transition-opacity hover:opacity-90 disabled:opacity-60"
    >
      {connecting ? "Connecting…" : "Connect wallet"}
    </button>
  );
}
