import { NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { supabaseServer } from "@/lib/supabase/server";
import { buildFundTx, devnetConnection, toSmallest } from "@/lib/solana/escrow";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { payer } = (await req.json()) as { payer: string };
  if (!payer) return NextResponse.json({ error: "payer required" }, { status: 400 });

  const db = supabaseServer();
  const { data: milestone } = await db
    .from("milestones")
    .select("amount_usdc")
    .eq("id", id)
    .single();
  if (!milestone) return NextResponse.json({ error: "milestone not found" }, { status: 404 });

  const { data: vault } = await db
    .from("milestone_vaults")
    .select("vault_pubkey, mint")
    .eq("milestone_id", id)
    .single();
  if (!vault) return NextResponse.json({ error: "vault not initialized" }, { status: 400 });

  const conn = devnetConnection();
  try {
    const tx = await buildFundTx({
      conn,
      payer: new PublicKey(payer),
      vaultOwner: new PublicKey(vault.vault_pubkey),
      mint: new PublicKey(vault.mint),
      amount: toSmallest(Number(milestone.amount_usdc)),
    });
    const serialized = tx.serialize({ requireAllSignatures: false }).toString("base64");
    return NextResponse.json({
      tx: serialized,
      vaultPubkey: vault.vault_pubkey,
      mint: vault.mint,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "fund tx build failed" },
      { status: 500 }
    );
  }
}
