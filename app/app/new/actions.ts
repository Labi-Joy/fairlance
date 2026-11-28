"use server";

import { supabaseServer } from "@/lib/supabase/server";

export type CreateEscrowInput = {
  clientWallet: string;
  freelancerWallet: string | null;
  title: string;
  description: string;
  acceptanceCriteria: string;
  amountUsdc: number;
  deadline: string; // ISO
  rushPremiumRate: number;
};

export async function createEscrowDraft(input: CreateEscrowInput) {
  const db = supabaseServer();

  // Ensure the client has a profile row
  await db.from("profiles").upsert({ wallet: input.clientWallet }, { onConflict: "wallet" });
  if (input.freelancerWallet) {
    await db
      .from("profiles")
      .upsert({ wallet: input.freelancerWallet }, { onConflict: "wallet" });
  }

  const { data: job, error: jobErr } = await db
    .from("jobs")
    .insert({
      client_wallet: input.clientWallet,
      freelancer_wallet: input.freelancerWallet,
      title: input.title,
      description: input.description,
      status: "active",
    })
    .select()
    .single();

  if (jobErr || !job) {
    return { ok: false as const, error: jobErr?.message ?? "Failed to create job" };
  }

  const { data: milestone, error: mErr } = await db
    .from("milestones")
    .insert({
      job_id: job.id,
      idx: 1,
      title: input.title,
      acceptance_criteria: input.acceptanceCriteria,
      amount_usdc: input.amountUsdc,
      deadline: input.deadline,
      rush_premium_rate: input.rushPremiumRate,
      status: "open",
    })
    .select()
    .single();

  if (mErr || !milestone) {
    return { ok: false as const, error: mErr?.message ?? "Failed to create milestone" };
  }

  return { ok: true as const, jobId: job.id, milestoneId: milestone.id };
}
