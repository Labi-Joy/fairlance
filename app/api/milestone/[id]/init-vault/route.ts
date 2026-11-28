import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { newVault } from "@/lib/solana/escrow";
import { getMintForCluster } from "@/lib/solana/mint";
import type { Cluster } from "@/lib/solana/cluster";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const url = new URL(req.url);
  const cluster = (url.searchParams.get("cluster") ?? "devnet") as Cluster;
  const db = supabaseServer();

  const { data: existing } = await db
    .from("milestone_vaults")
    .select("vault_pubkey, mint")
    .eq("milestone_id", id)
    .maybeSingle();
  if (existing) {
    return NextResponse.json({ vaultPubkey: existing.vault_pubkey, mint: existing.mint });
  }

  const mint = await getMintForCluster(cluster);
  const v = newVault();
  const { error } = await db.from("milestone_vaults").insert({
    milestone_id: id,
    vault_pubkey: v.pubkey,
    vault_secret: v.secret,
    mint,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await db.from("milestones").update({ escrow_pda: v.pubkey }).eq("id", id);
  return NextResponse.json({ vaultPubkey: v.pubkey, mint });
}
