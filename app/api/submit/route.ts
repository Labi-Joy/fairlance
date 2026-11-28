import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { firecrawlScrape, hashPayload } from "@/lib/firecrawl/client";
import { verifyWithAgent } from "@/lib/agent/verify";

export const runtime = "nodejs";
export const maxDuration = 60;

type Body = {
  milestoneId: string;
  kind: "url" | "repo" | "figma";
  url: string;
  voiceTranscript?: string | null;
};

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  if (!body.milestoneId || !body.url) {
    return NextResponse.json({ error: "milestoneId and url required" }, { status: 400 });
  }

  const db = supabaseServer();
  const { data: milestone, error: mErr } = await db
    .from("milestones")
    .select("*")
    .eq("id", body.milestoneId)
    .single();
  if (mErr || !milestone) {
    return NextResponse.json({ error: "milestone not found" }, { status: 404 });
  }

  // 1. Firecrawl snapshot
  const scrape = await firecrawlScrape(body.url);
  if (!scrape.success) {
    return NextResponse.json({ error: `scrape failed: ${scrape.error}` }, { status: 502 });
  }
  const content = scrape.data?.markdown ?? "";

  // 2. Create submission row (includes voice transcript if freelancer sent one)
  const { data: submission, error: sErr } = await db
    .from("submissions")
    .insert({
      milestone_id: body.milestoneId,
      kind: body.kind,
      payload: { url: body.url, scraped_at: new Date().toISOString() },
      firecrawl_snapshot_url: scrape.data?.metadata?.sourceURL ?? body.url,
      voice_transcript: body.voiceTranscript ?? null,
    })
    .select()
    .single();
  if (sErr || !submission) {
    return NextResponse.json({ error: sErr?.message ?? "insert failed" }, { status: 500 });
  }

  // 3. Agent verify (voice transcript joins the context when present)
  const contentWithVoice = body.voiceTranscript
    ? `FREELANCER'S VOICE STATEMENT (ElevenLabs transcription):\n"${body.voiceTranscript}"\n\n---\n\nSCRAPED DELIVERABLE:\n${content}`
    : content;

  const ruling = await verifyWithAgent(
    milestone.acceptance_criteria,
    contentWithVoice,
    body.url
  );

  // 4. Persist ruling with a content hash we can commit on-chain later
  const ruling_hash = await hashPayload(
    JSON.stringify({
      submission_id: submission.id,
      verdict: ruling.verdict,
      reasoning: ruling.reasoning,
      criteria_results: ruling.criteria_results,
    })
  );

  const criteriaMap: Record<string, { passed: boolean; note: string }> = {};
  for (const r of ruling.criteria_results) {
    criteriaMap[r.criterion] = { passed: r.passed, note: r.note };
  }

  const { data: rulingRow, error: rErr } = await db
    .from("rulings")
    .insert({
      submission_id: submission.id,
      verdict: ruling.verdict,
      reasoning: ruling.reasoning,
      criteria_results: criteriaMap,
    })
    .select()
    .single();
  if (rErr) {
    return NextResponse.json({ error: rErr.message }, { status: 500 });
  }

  // 5. Update milestone status
  const newStatus =
    ruling.verdict === "pass"
      ? "verified"
      : ruling.verdict === "fail"
        ? "submitted"
        : "submitted";
  await db.from("milestones").update({ status: newStatus }).eq("id", body.milestoneId);

  // 6. Auto-release USDC on pass
  let autoRelease: { tx?: string; error?: string } | null = null;
  if (ruling.verdict === "pass") {
    try {
      const origin = new URL(req.url).origin;
      const r = await fetch(`${origin}/api/milestone/${body.milestoneId}/release`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ recipient: "freelancer", reason: "verified" }),
      });
      const j = await r.json();
      autoRelease = r.ok ? { tx: j.tx } : { error: j.error };
    } catch (e) {
      autoRelease = { error: e instanceof Error ? e.message : "release failed" };
    }
  }

  return NextResponse.json({
    submissionId: submission.id,
    rulingId: rulingRow?.id,
    verdict: ruling.verdict,
    reasoning: ruling.reasoning,
    criteria: ruling.criteria_results,
    ruling_hash,
    autoRelease,
  });
}
