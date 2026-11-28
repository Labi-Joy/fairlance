export type MilestoneStatus =
  | "open"
  | "funded"
  | "submitted"
  | "verified"
  | "released"
  | "disputed"
  | "refunded";

export type JobStatus = "draft" | "active" | "completed" | "cancelled";

export type Job = {
  id: string;
  client_wallet: string;
  freelancer_wallet: string | null;
  title: string;
  description: string | null;
  status: JobStatus;
  created_at: string;
};

export type Milestone = {
  id: string;
  job_id: string;
  idx: number;
  title: string;
  acceptance_criteria: string;
  amount_usdc: number;
  deadline: string | null;
  rush_premium_rate: number;
  escrow_pda: string | null;
  status: MilestoneStatus;
  created_at: string;
};

export type Submission = {
  id: string;
  milestone_id: string;
  kind: "url" | "repo" | "figma" | "voice" | "other";
  payload: Record<string, unknown>;
  firecrawl_snapshot_url: string | null;
  voice_transcript: string | null;
  created_at: string;
};

export type Ruling = {
  id: string;
  submission_id: string;
  verdict: "pass" | "fail" | "needs_human";
  reasoning: string;
  criteria_results: Record<string, { passed: boolean; note: string }>;
  onchain_tx: string | null;
  created_at: string;
};
