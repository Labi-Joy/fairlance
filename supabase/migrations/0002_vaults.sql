-- Vault keypairs per milestone. Server-custodied for the hackathon demo.
-- Secrets live in this table, protected by having no SELECT policy —
-- only the server-side service role can read them.

create table if not exists milestone_vaults (
  milestone_id uuid primary key references milestones(id) on delete cascade,
  vault_pubkey text not null,
  vault_secret text not null,
  mint text not null,
  funded_at timestamptz,
  released_at timestamptz,
  release_tx text,
  refund_tx text,
  created_at timestamptz not null default now()
);

alter table milestone_vaults enable row level security;

-- Deliberately no SELECT policy. The anon role cannot read vault secrets.
-- Reads happen only via service_role in server actions / API routes.

create index if not exists idx_vaults_pubkey on milestone_vaults(vault_pubkey);

-- App config (program/mint addresses, versions).
create table if not exists app_config (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table app_config enable row level security;
create policy "app_config read" on app_config for select using (true);
