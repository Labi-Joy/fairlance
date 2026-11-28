import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

type Body = {
  milestoneId?: string;
  wallet?: string;
  kind: "fund" | "release" | "refund" | "mint" | "other";
  signature?: string | null;
  status: "pending" | "success" | "failed";
  error?: string | null;
};

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  const db = supabaseServer();
  const { error } = await db.from("tx_attempts").insert({
    milestone_id: body.milestoneId ?? null,
    wallet: body.wallet ?? null,
    kind: body.kind,
    signature: body.signature ?? null,
    status: body.status,
    error: body.error ?? null,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
