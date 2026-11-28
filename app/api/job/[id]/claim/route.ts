import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { wallet } = (await req.json()) as { wallet: string };
  if (!wallet) return NextResponse.json({ error: "wallet required" }, { status: 400 });

  const db = supabaseServer();

  // Only allow claim if no freelancer is already set
  const { data: job } = await db
    .from("jobs")
    .select("freelancer_wallet,client_wallet")
    .eq("id", id)
    .single();
  if (!job) return NextResponse.json({ error: "job not found" }, { status: 404 });
  if (job.freelancer_wallet) {
    return NextResponse.json({ error: "job already has a freelancer" }, { status: 409 });
  }
  if (job.client_wallet === wallet) {
    return NextResponse.json({ error: "you can't claim your own job" }, { status: 400 });
  }

  // Ensure profile row exists
  await db.from("profiles").upsert({ wallet }, { onConflict: "wallet" });

  const { error } = await db
    .from("jobs")
    .update({ freelancer_wallet: wallet })
    .eq("id", id)
    .is("freelancer_wallet", null); // race safety
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true, freelancerWallet: wallet });
}
