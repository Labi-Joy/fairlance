"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { VoiceRecorder } from "./voice-recorder";
import { VerdictAudio } from "./verdict-audio";

type Ruling = {
  verdict: "pass" | "fail" | "needs_human";
  reasoning: string;
  criteria: { criterion: string; passed: boolean; note: string }[];
  ruling_hash: string;
};

export function SubmitDeliverable({ milestoneId }: { milestoneId: string }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<"url" | "repo" | "figma">("url");
  const [voiceTranscript, setVoiceTranscript] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ruling, setRuling] = useState<Ruling | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setRuling(null);
    setLoading(true);
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ milestoneId, kind, url, voiceTranscript }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "submission failed");
      return;
    }
    setRuling(data);
    router.refresh();
  }

  return (
    <div className="rounded-[20px] bg-cream p-5 ring-1 ring-ink/10 sm:rounded-[24px] sm:p-6">
      <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-rosybrown sm:text-[11px]">
        Submit deliverable
      </div>
      <h3 className="mt-1 font-display text-[20px] font-semibold tracking-[-0.02em] text-ink sm:text-[22px]">
        Hand it over for verification.
      </h3>
      <p className="mt-2 text-[13px] text-ink/60">
        The agent will scrape your link, check it against the signed acceptance
        criteria, and write a ruling on-chain.
      </p>

      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <div className="flex gap-2">
          {(["url", "repo", "figma"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-full px-3 py-1.5 text-[12px] font-medium capitalize transition-colors ${
                kind === k ? "bg-ink text-cream" : "bg-ink/5 text-ink/70 hover:bg-ink/10"
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-deployed-site.vercel.app"
          className="block w-full rounded-xl border border-ink/15 bg-cream px-4 py-3 text-[14px] text-ink placeholder:text-ink/35 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
        />

        <VoiceRecorder onTranscript={setVoiceTranscript} />

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-[13px] font-medium text-cream transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Submit for verification"}
        </button>

        {error && (
          <div className="rounded-xl bg-rosybrown-soft/60 p-3 text-[13px] text-ink">
            {error}
          </div>
        )}
      </form>

      {ruling && (
        <div
          className={`mt-6 overflow-hidden rounded-[20px] p-5 ${
            ruling.verdict === "pass"
              ? "bg-forest text-cream"
              : ruling.verdict === "fail"
                ? "bg-rosybrown text-cream"
                : "bg-butter text-ink"
          }`}
        >
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] opacity-80">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            Agent ruling · {ruling.verdict}
          </div>
          <div className="mt-3 font-display text-[22px] font-semibold tracking-[-0.02em]">
            {ruling.verdict === "pass"
              ? "Verified. Ready to release."
              : ruling.verdict === "fail"
                ? "Did not meet criteria."
                : "Needs human review."}
          </div>
          <p className="mt-2 text-[14px] opacity-90">{ruling.reasoning}</p>

          <ul className="mt-4 space-y-1.5 text-[13px]">
            {ruling.criteria.map((c, i) => (
              <li key={i} className="flex items-start gap-2">
                <span
                  className={`mt-0.5 inline-flex h-4 w-4 flex-none items-center justify-center rounded-full text-[10px] font-bold ${
                    c.passed ? "bg-cream text-forest" : "bg-cream/30"
                  }`}
                >
                  {c.passed ? "✓" : "×"}
                </span>
                <span>
                  <span className="opacity-90">{c.criterion}</span>
                  <br />
                  <span className="text-[11px] opacity-60">{c.note}</span>
                </span>
              </li>
            ))}
          </ul>

          <VerdictAudio text={ruling.reasoning} />

          <div className="mt-4 border-t border-current/20 pt-3 font-mono text-[10px] opacity-60">
            ruling hash: {ruling.ruling_hash.slice(0, 12)}...
          </div>
        </div>
      )}
    </div>
  );
}
