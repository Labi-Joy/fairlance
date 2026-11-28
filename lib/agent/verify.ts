/**
 * Agent verifier.
 *
 * Takes the acceptance criteria (plain English) and the scraped content of the
 * deliverable, returns a structured ruling. Uses Claude via the Anthropic SDK,
 * but can swap to any LLM — the shape of the ruling is what we commit on-chain.
 */

export type CriterionResult = { criterion: string; passed: boolean; note: string };

export type AgentRuling = {
  verdict: "pass" | "fail" | "needs_human";
  reasoning: string;
  criteria_results: CriterionResult[];
};

const SYSTEM = `You are FairLance's verification agent. A client has defined acceptance criteria for a freelancer's deliverable in plain English. A snapshot of the delivered work has been scraped. Your job is to decide whether the work meets each criterion.

Rules:
- Treat each criterion independently.
- "pass" = every criterion met. "fail" = at least one critical criterion unmet. "needs_human" = ambiguous or outside your competence.
- Be strict but fair. Do not pass on "close enough."
- Reasoning is public and permanent, so it must be factual and short.

Reply strictly as JSON:
{
  "verdict": "pass" | "fail" | "needs_human",
  "reasoning": "<2-4 sentences>",
  "criteria_results": [
    { "criterion": "<verbatim text>", "passed": <bool>, "note": "<short reason>" }
  ]
}`;

export async function verifyWithAgent(
  acceptanceCriteria: string,
  scrapedContent: string,
  sourceUrl: string
): Promise<AgentRuling> {
  const key = process.env.ANTHROPIC_API_KEY;

  // Dev fallback: no key → naive keyword check so the UI flow is testable.
  if (!key) {
    const criteria = parseCriteria(acceptanceCriteria);
    const lower = scrapedContent.toLowerCase();
    const results = criteria.map((c) => {
      const kws = extractKeywords(c);
      const passed = kws.every((k) => lower.includes(k.toLowerCase()));
      return {
        criterion: c,
        passed,
        note: passed
          ? "Matched by keyword presence."
          : `Missing: ${kws.filter((k) => !lower.includes(k.toLowerCase())).join(", ")}`,
      };
    });
    const allPassed = results.every((r) => r.passed);
    return {
      verdict: allPassed ? "pass" : "fail",
      reasoning: `Heuristic check (no LLM key configured). ${results.filter((r) => r.passed).length}/${results.length} criteria matched against scraped content from ${sourceUrl}.`,
      criteria_results: results,
    };
  }

  const prompt = `ACCEPTANCE CRITERIA:\n${acceptanceCriteria}\n\nSOURCE: ${sourceUrl}\n\nSCRAPED CONTENT:\n${scrapedContent.slice(0, 50000)}`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 2000,
      system: SYSTEM,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    return {
      verdict: "needs_human",
      reasoning: `Agent call failed: HTTP ${res.status}.`,
      criteria_results: [],
    };
  }

  const json = await res.json();
  const text: string = json?.content?.[0]?.text ?? "";
  const parsed = extractJson(text);
  if (!parsed) {
    return {
      verdict: "needs_human",
      reasoning: "Agent response did not contain parseable JSON.",
      criteria_results: [],
    };
  }
  return parsed as AgentRuling;
}

function parseCriteria(input: string): string[] {
  return input
    .split("\n")
    .map((l) => l.replace(/^[-*•\d.]\s*/, "").trim())
    .filter(Boolean);
}

function extractKeywords(line: string): string[] {
  // Naive: take noun-ish words of 4+ chars; strip common stopwords.
  const stop = new Set([
    "with", "must", "should", "does", "have", "returns", "contains",
    "section", "sections", "page", "pages", "that", "than", "from", "this",
    "will", "only", "every",
  ]);
  return line
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stop.has(w))
    .slice(0, 3);
}

function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < 0) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}
