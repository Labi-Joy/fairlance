import { NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { supabaseServer } from "@/lib/supabase/server";
import { devnetConnection, serverRelease, toSmallest } from "@/lib/solana/escrow";
import { serverKeypair } from "@/lib/solana/server-keypair";

export const runtime = "nodejs";

type Body = { recipient: "freelancer" | "client"; reason: "verified" | "silence" | "refund" };

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = (await req.json()) as Body;
  const db = supabaseServer();

  const { data: milestone } = await db
    .from("milestones")
    .select("*, jobs!inner(*)")
    .eq("id", id)
    .single();
  if (!milestone) return NextResponse.json({ error: "milestone not found" }, { status: 404 });

  const { data: vault } = await db
    .from("milestone_vaults")
    .select("*")
    .eq("milestone_id", id)
    .single();
  if (!vault) return NextResponse.json({ error: "no vault" }, { status: 400 });
  if (vault.released_at) return NextResponse.json({ error: "already released" }, { status: 400 });

  const recipientWallet =
    body.recipient === "client"
      ? milestone.jobs.client_wallet
      : milestone.jobs.freelancer_wallet;
  if (!recipientWallet) {
    return NextResponse.json(
      { error: `no ${body.recipient} wallet on this job` },
      { status: 400 }
    );
  }

  try {
    const conn = devnetConnection();
    const sig = await serverRelease({
      conn,
      vaultSecret: vault.vault_secret,
      mint: new PublicKey(vault.mint),
      recipient: new PublicKey(recipientWallet),
      amount: toSmallest(Number(milestone.amount_usdc)),
      gasPayer: serverKeypair(),
    });

    const col = body.recipient === "freelancer" ? "release_tx" : "refund_tx";
    await db
      .from("milestone_vaults")
      .update({ [col]: sig, released_at: new Date().toISOString() })
      .eq("milestone_id", id);
    await db
      .from("milestones")
      .update({ status: body.recipient === "freelancer" ? "released" : "refunded" })
      .eq("id", id);

    return NextResponse.json({ tx: sig, reason: body.reason });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "release failed" },
      { status: 500 }
    );
  }
}
