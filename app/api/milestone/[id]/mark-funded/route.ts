import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { signature } = (await req.json()) as { signature: string };
  const db = supabaseServer();
  await db.from("milestones").update({ status: "funded" }).eq("id", id);
  await db
    .from("milestone_vaults")
    .update({ funded_at: new Date().toISOString() })
    .eq("milestone_id", id);
  return NextResponse.json({ ok: true, signature });
}
