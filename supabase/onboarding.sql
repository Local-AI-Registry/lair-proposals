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

-- ---- Added Dec 2026 (already applied to the live database) ----
create table if not exists ob_leads (id uuid primary key default gen_random_uuid(), invite_id uuid, at timestamptz default now(), updated_at timestamptz default now(),
  business text, place_id text, city text, contact text, phone text, how text, stage text default 'talked', note text, archived boolean default false,
  confirmed_at timestamptz, confirmed_by text);
-- stage: list (warm list, no points) | talked | intro | booked | signed | lost. A close counts only once the team confirms it (confirmed_at).
create table if not exists ob_ai_usage (id bigserial primary key, at timestamptz default now(), kind text, model text, in_tok int default 0, out_tok int default 0, grounded boolean default false, cost_usd numeric default 0, ok boolean default true, err text);
create table if not exists ob_ai_credit (id bigserial primary key, at timestamptz default now(), usd numeric, note text, by_email text);
create table if not exists ob_ai_alerts (id bigserial primary key, at timestamptz default now(), kind text, body text);
-- Console access for people on personal (non-work) Google accounts.
create table if not exists ob_team (email text primary key, name text, added_by text, added_at timestamptz default now());
-- Run-once keys for weekly jobs (e.g. the Monday coach summary).
create table if not exists ob_kv (k text primary key, v jsonb default '{}'::jsonb, at timestamptz default now());
alter table ob_leads enable row level security; alter table ob_team enable row level security; alter table ob_kv enable row level security;

-- ---- Rep lead desk (Dec 2026): each rep's own account leads with a timeline. Additive only. ----
-- The team sees lead names only (ob-detail); everything else is the rep's own (ob-lead).
alter table ob_leads add column if not exists email text default '';
alter table ob_leads add column if not exists people jsonb default '[]'::jsonb;
alter table ob_leads add column if not exists next_at timestamptz;
alter table ob_leads add column if not exists next_text text default '';
alter table ob_leads add column if not exists slugs text[] default '{}';
alter table ob_leads add column if not exists profile jsonb default '{}'::jsonb;  -- draft account profile: industry, website, locations, size, decision, plan, value, competitors
create table if not exists ob_lead_touches (
  id bigserial primary key,
  lead_id uuid not null references ob_leads(id) on delete cascade,
  invite_id uuid not null,
  at timestamptz default now(),
  source text not null,          -- manual | calendly | proposal | email | calendar (email and calendar come in step 2)
  summary text not null,
  ref text not null,
  unique (lead_id, source, ref)
);
create index if not exists ob_lead_touches_lead on ob_lead_touches (invite_id, lead_id, at desc);
alter table ob_lead_touches enable row level security;  -- no policies: edge function only

-- Step 2: each rep connects their own work Gmail and Calendar (read-only). Edge function only: RLS on, no policies.
create table if not exists ob_google (
  invite_id uuid primary key references ob_invites(id) on delete cascade,
  email text not null,
  refresh_token text not null,
  scopes text,
  connected_at timestamptz default now(),
  synced_at timestamptz,
  mail_after bigint,
  status text default 'ok',
  error text
);
alter table ob_google enable row level security;
create table if not exists ob_lead_suggest (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid references ob_invites(id) on delete cascade,
  email text not null, name text, domain text, subject text,
  n int default 1, last_at timestamptz, status text default 'new',
  at timestamptz default now(),
  unique (invite_id, email)
);
alter table ob_lead_suggest enable row level security;
select cron.schedule('ob-google-sync', '17 * * * *', $$ select net.http_post(url := 'https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-google-sync', body := '{}'::jsonb, headers := '{"content-type":"application/json"}'::jsonb) $$);

-- Reps sign in with Google: one row per signed-in device. Edge function only.
create table if not exists ob_rep_sessions (
  token text primary key,
  invite_id uuid references ob_invites(id) on delete cascade,
  email text, created_at timestamptz default now(), expires_at timestamptz not null
);
alter table ob_rep_sessions enable row level security;

-- Marcus's long-term memory of each rep (profile he rewrites after every conversation). Edge function only.
create table if not exists ob_marcus (
  invite_id uuid primary key references ob_invites(id) on delete cascade,
  mem jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table ob_marcus enable row level security;

-- ---- Zara as one entity (Dec 27, 2026). Her own people, timeline, to-do list and settings. Edge function only: RLS on, no policies. ----
create table if not exists zara_people (
  id uuid primary key default gen_random_uuid(),
  phone text unique, email text, name text default '', company text default '',
  role text default 'contact',        -- boss | team | rep | customer | contact
  status text default 'met',          -- met | awaiting_email | started
  how_met text default '', introduced_by uuid references zara_people(id) on delete set null,
  invite_id uuid references ob_invites(id) on delete set null,
  profile jsonb default '{}'::jsonb,  -- public, professional facts only, with sources
  mem jsonb default '{}'::jsonb, mood jsonb default '{}'::jsonb,
  nudges int default 0, opted_out boolean default false,
  looked_up_at timestamptz, last_in_at timestamptz, last_out_at timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create index if not exists zara_people_email on zara_people (email);
create table if not exists zara_events (
  id bigserial primary key, at timestamptz default now(),
  kind text not null, title text default '', body text default '',
  person_id uuid references zara_people(id) on delete cascade, thread text default '',
  data jsonb default '{}'::jsonb, ref text unique
);
create index if not exists zara_events_at on zara_events (at desc);
create index if not exists zara_events_person on zara_events (person_id, at desc);
create table if not exists zara_tasks (
  id bigserial primary key, from_id uuid references zara_people(id) on delete cascade,
  what text not null, type text default 'research', to_name text default '',
  due_at timestamptz default now(), status text default 'open', result text default '',
  created_at timestamptz default now(), done_at timestamptz
);
create table if not exists zara_state (k text primary key, v jsonb default '{}'::jsonb, at timestamptz default now());
alter table zara_people enable row level security; alter table zara_events enable row level security;
alter table zara_tasks enable row level security; alter table zara_state enable row level security;
grant all on zara_people, zara_events, zara_tasks, zara_state to service_role;
grant usage, select on all sequences in schema public to service_role;
insert into zara_state (k, v) values ('cron', jsonb_build_object('k', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))) on conflict (k) do nothing;
select cron.schedule('zara-tick', '*/5 * * * *', $$ select net.http_post(url := 'https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-zara-tick', body := '{}'::jsonb, headers := jsonb_build_object('content-type', 'application/json', 'x-zara-key', (select v->>'k' from zara_state where k = 'cron'))) $$);
