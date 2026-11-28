-- Log every on-chain transaction attempt: fund, release, refund, mint.
create table if not exists tx_attempts (
  id uuid primary key default gen_random_uuid(),
  milestone_id uuid references milestones(id) on delete cascade,
  wallet text,
  kind text not null check (kind in ('fund','release','refund','mint','other')),
  signature text,
  status text not null check (status in ('pending','success','failed')),
  error text,
  cluster text not null default 'devnet',
  created_at timestamptz not null default now()
);

alter table tx_attempts enable row level security;
create policy "tx_attempts read" on tx_attempts for select using (true);

create index if not exists idx_tx_attempts_milestone on tx_attempts(milestone_id, created_at desc);
create index if not exists idx_tx_attempts_wallet on tx_attempts(wallet, created_at desc);
