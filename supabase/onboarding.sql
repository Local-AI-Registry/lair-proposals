-- Team onboarding: invites, recruit tracking, e-signatures, team sessions.
-- Run once in the Supabase SQL editor. Access only through the `lair` edge function (service role).
create table if not exists ob_sessions (
  token text primary key,
  email text not null, name text, picture text,
  created_at timestamptz default now(),
  expires_at timestamptz not null
);
create table if not exists ob_invites (
  id uuid primary key default gen_random_uuid(),
  token text unique not null,
  name text not null, first_name text, email text, phone text,
  emp_type text check (emp_type in ('1099','W-2')) default '1099',
  role text default 'Sales rep',
  stage text default 'invited',
  notes text default '',
  invited_by_email text, invited_by_name text,
  email_sent boolean default false,
  sms_sent boolean default false,
  sent_at timestamptz default now(),
  first_open_at timestamptz, last_seen_at timestamptz,
  signed_at timestamptz,
  archived boolean default false,
  created_at timestamptz default now()
);
create table if not exists ob_events (
  id bigserial primary key,
  invite_id uuid references ob_invites(id) on delete cascade,
  sid text, page text, type text, ms integer default 0, data jsonb default '{}'::jsonb,
  ip text, city text, region text, country text, ua text,
  at timestamptz default now()
);
create index if not exists ob_events_invite on ob_events(invite_id, at);
create table if not exists ob_signatures (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid references ob_invites(id) on delete cascade,
  legal_name text not null, email text, sig_png text, sig_typed text,
  consent_text text, agreement_version text, agreement_sha256 text,
  company_signed_at timestamptz, ip text, ua text,
  signed_at timestamptz default now()
);
alter table ob_sessions enable row level security;
alter table ob_invites enable row level security;
alter table ob_events enable row level security;
alter table ob_signatures enable row level security;
grant all on ob_sessions, ob_invites, ob_events, ob_signatures to service_role;
grant all on sequence ob_events_id_seq to service_role;

-- added later: safe to run again
alter table ob_invites add column if not exists sms_sent boolean default false;
alter table ob_sessions add column if not exists pending boolean default false;
alter table ob_sessions add column if not exists created_at timestamptz default now();
alter table ob_invites add column if not exists terms jsonb default '{}'::jsonb;
alter table ob_signatures add column if not exists terms jsonb;

-- Rep dashboard: personal link code and editable profile (address, preferred name, socials, cached nearby list).
alter table ob_invites add column if not exists code text unique;
alter table ob_invites add column if not exists profile jsonb not null default '{}'::jsonb;
-- Post-sign text series: run ob-drip hourly (it only sends during Marcus's hours).
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('ob-drip', '5 * * * *', $$ select net.http_post(url := 'https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-drip', body := '{}'::jsonb, headers := '{"content-type":"application/json"}'::jsonb) $$);
