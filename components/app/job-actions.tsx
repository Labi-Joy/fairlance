"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { FundMilestone } from "./fund-milestone";
import { SubmitDeliverable } from "./submit-deliverable";
import { ShareJob } from "./share-job";
import { ClaimJob } from "./claim-job";

type Props = {
  jobId: string;
  clientWallet: string;
  freelancerWallet: string | null;
  milestoneId: string;
  amountUsdc: number;
  escrowPda: string | null;
  status: string;
};

export function JobActions({
  jobId,
  clientWallet,
  freelancerWallet,
  milestoneId,
  amountUsdc,
  escrowPda,
  status,
}: Props) {
  const { publicKey, connected } = useWallet();
  const me = publicKey?.toBase58() ?? null;
  const isClient = me === clientWallet;
  const isFreelancer = freelancerWallet && me === freelancerWallet;

  // Already paid out
  if (status === "released") {
    return (
      <div className="rounded-[20px] bg-forest p-5 text-cream sm:rounded-[24px] sm:p-6">
        <div className="text-[10px] font-semibold uppercase tracking-[0.15em] opacity-80">
          Released
        </div>
        <div className="mt-2 font-display text-[22px] font-semibold">
          USDC paid to freelancer.
        </div>
        <p className="mt-2 text-[13px] opacity-90">
          The agent verified the deliverable and released the escrow
          automatically.
        </p>
      </div>
    );
  }

  if (status === "refunded") {
    return (
      <div className="rounded-[20px] bg-butter p-5 ring-1 ring-ink/10 sm:rounded-[24px] sm:p-6">
        <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
          Refunded
        </div>
        <div className="mt-2 font-display text-[22px] font-semibold text-ink">
          USDC returned to client.
        </div>
        <p className="mt-2 text-[13px] text-ink/70">
          Deadline passed with no submission.
        </p>
      </div>
    );
  }

  // Not funded yet
  if (status === "open") {
    if (!connected) {
      return <ConnectNotice action="fund this escrow" />;
    }
    if (!isClient) {
      return <RoleNotice intendedRole="client" expectedWallet={clientWallet} />;
    }
    return <FundMilestone milestoneId={milestoneId} amountUsdc={amountUsdc} escrowPda={escrowPda} />;
  }

  // Funded and waiting for submission
  if (!connected) {
    return <ConnectNotice action="submit the deliverable (if you're the freelancer) or view status" />;
  }

  if (isClient) {
    return <ShareJob jobId={jobId} freelancerWallet={freelancerWallet} />;
  }

  // No freelancer set yet → let the visitor claim
  if (!freelancerWallet) {
    return <ClaimJob jobId={jobId} />;
  }

  if (isFreelancer) {
    return <SubmitDeliverable milestoneId={milestoneId} />;
  }

  // Connected as some other wallet
  return <RoleNotice intendedRole="freelancer" expectedWallet={freelancerWallet} />;
}

function ConnectNotice({ action }: { action: string }) {
  return (
    <div className="rounded-[20px] bg-cream p-5 ring-1 ring-ink/10 sm:p-6">
      <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
        Connect your wallet
      </div>
      <p className="mt-2 text-[14px] text-ink/70">
        You need to connect a Solana wallet to {action}. Use the button in the
        top nav.
      </p>
    </div>
  );
}

function RoleNotice({
  intendedRole,
  expectedWallet,
}: {
  intendedRole: "client" | "freelancer";
  expectedWallet: string;
}) {
  return (
    <div className="rounded-[20px] bg-butter p-5 ring-1 ring-ink/10 sm:p-6">
      <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-rosybrown">
        Wrong wallet connected
      </div>
      <p className="mt-2 text-[14px] text-ink/80">
        Only the {intendedRole} on this escrow can take action here.
      </p>
      <p className="mt-1 text-[12px] text-ink/60">
        Expected:{" "}
        <code className="font-mono text-ink">
          {expectedWallet.slice(0, 6)}…{expectedWallet.slice(-6)}
        </code>
      </p>
    </div>
  );
}
