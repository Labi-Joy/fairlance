-- FairLance initial schema
-- Run in Supabase SQL editor

-- Profiles keyed by Solana wallet address
create table if not exists profiles (
  wallet text primary key,
  display_name text,
  handle text unique,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Jobs (parent of milestones)
create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  client_wallet text not null references profiles(wallet),
  freelancer_wallet text references profiles(wallet),
  title text not null,
  description text,
  status text not null default 'draft' check (status in ('draft','active','completed','cancelled')),
  created_at timestamptz not null default now()
);

-- Milestones (each one gets a Solana escrow PDA)
create table if not exists milestones (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs(id) on delete cascade,
  idx int not null,
  title text not null,
  acceptance_criteria text not null,
  amount_usdc numeric not null,
  deadline timestamptz,
  rush_premium_rate numeric not null default 1.5,
  escrow_pda text,
  status text not null default 'open' check (status in (
    'open','funded','submitted','verified','released','disputed','refunded'
  )),
  created_at timestamptz not null default now(),
  unique (job_id, idx)
);

-- Submissions (freelancer deliverables)
create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  milestone_id uuid not null references milestones(id) on delete cascade,
  kind text not null check (kind in ('url','repo','figma','voice','other')),
  payload jsonb not null,
  firecrawl_snapshot_url text,
  voice_transcript text,
  created_at timestamptz not null default now()
);

-- Agent rulings (one per submission)
create table if not exists rulings (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references submissions(id) on delete cascade,
  verdict text not null check (verdict in ('pass','fail','needs_human')),
  reasoning text not null,
  criteria_results jsonb not null,
  onchain_tx text,
  created_at timestamptz not null default now()
);

-- Scheduled snapshots (lockout protection)
create table if not exists snapshots (
  id uuid primary key default gen_random_uuid(),
  milestone_id uuid not null references milestones(id) on delete cascade,
  source_url text not null,
  content_hash text not null,
  firecrawl_url text,
  captured_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_jobs_client on jobs(client_wallet);
create index if not exists idx_jobs_freelancer on jobs(freelancer_wallet);
create index if not exists idx_milestones_job on milestones(job_id);
create index if not exists idx_submissions_milestone on submissions(milestone_id);
create index if not exists idx_snapshots_milestone on snapshots(milestone_id);

-- RLS
alter table profiles enable row level security;
alter table jobs enable row level security;
alter table milestones enable row level security;
alter table submissions enable row level security;
alter table rulings enable row level security;
alter table snapshots enable row level security;

-- Public read on profiles for name resolution
create policy "profiles read" on profiles for select using (true);

-- Jobs: anyone involved can read
create policy "jobs read parties" on jobs for select using (true);

-- Milestones and submissions: readable (lockout protection relies on public read of hashes)
create policy "milestones read" on milestones for select using (true);
create policy "submissions read" on submissions for select using (true);
create policy "rulings read" on rulings for select using (true);
create policy "snapshots read" on snapshots for select using (true);

-- Writes gated via service role from the API, not direct from client.
-- Tight per-wallet write policies will be added once auth is wired.
