-- LAIR proposal tracking. Run once in the Supabase SQL editor.
-- All access goes through the `lair` edge function with the service role key.
-- Row level security is on with no policies, so the public anon key can read nothing.

create table if not exists proposals (
  slug text primary key,
  company text not null,
  rep_name text, rep_email text, rep_slack text,
  status text not null default 'open' check (status in ('open','won','lost')),
  offer_at timestamptz, offer_text text, offer_expired boolean default false,
  excl_at timestamptz, excl_text text, excl_expired boolean default false,
  gate boolean default true,
  contact_name text, contact_email text,
  sent_at timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists viewers (
  id uuid primary key default gen_random_uuid(),
  slug text references proposals(slug) on delete cascade,
  name text, phone text not null,
  token text unique not null,
  is_forward boolean default false,
  is_test boolean default false,
  created_at timestamptz default now(),
  unique (slug, phone)
);

create table if not exists devices (
  id text not null,
  slug text references proposals(slug) on delete cascade,
  viewer_id uuid references viewers(id) on delete set null,
  kind text, os text, browser text, city text, region text,
  first_seen timestamptz default now(), last_seen timestamptz default now(),
  primary key (id, slug)
);

create table if not exists events (
  id bigserial primary key,
  slug text references proposals(slug) on delete cascade,
  viewer_id uuid references viewers(id) on delete set null,
  device_id text,
  type text not null,
  data jsonb default '{}'::jsonb,
  at timestamptz default now(),
  is_test boolean default false
);
create index if not exists events_slug_at on events (slug, at desc);
create index if not exists events_viewer on events (viewer_id, at desc);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  slug text references proposals(slug) on delete cascade,
  viewer_id uuid references viewers(id) on delete set null,
  kind text not null,          -- paused_section, nudge_24h, call_72h, hot, forwarded, deadline_24h, visit_recap, digest
  channel text not null,       -- email, sms, slack
  body text not null,
  status text not null default 'draft' check (status in ('draft','approved','sent','skipped')),
  approve_key text unique default encode(gen_random_bytes(18),'hex'),
  created_at timestamptz default now(), sent_at timestamptz
);

create table if not exists consents (
  id bigserial primary key,
  viewer_id uuid references viewers(id) on delete cascade,
  phone text not null,
  wording text not null,
  granted boolean not null,
  at timestamptz default now()
);

-- Rate limit for code requests: 3 per number per 10 minutes.
create table if not exists code_requests (
  phone text not null, at timestamptz default now()
);
create index if not exists code_requests_phone on code_requests (phone, at desc);

-- Manual deadline changes are logged, never automatic.
create table if not exists deadline_log (
  id bigserial primary key, slug text, field text, old_at timestamptz, new_at timestamptz,
  changed_by text, at timestamptz default now()
);

alter table proposals enable row level security;
alter table viewers enable row level security;
alter table devices enable row level security;
alter table events enable row level security;
alter table messages enable row level security;
alter table consents enable row level security;
alter table code_requests enable row level security;
alter table deadline_log enable row level security;

-- Lumis Wrapped email gate and referral-partner interest (route POST /lead).
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('reader','partner')),
  page text, email text not null,
  first_name text, last_name text, business text,
  who text, volume text, note text,
  url text, referrer text, utm jsonb default '{}'::jsonb,
  at timestamptz default now()
);
create index if not exists leads_email_at on leads (email, at);
alter table leads enable row level security;

-- Lumis page analytics (routes POST /wt and GET /wdash).
create table if not exists wt_sessions (
  sid text primary key, vid text not null, page text,
  ip text, city text, region text, country text, tz text,
  ua text, lang text, screen text, vp text, touch boolean,
  url text, referrer text, utm jsonb default '{}'::jsonb, ref_by text,
  at timestamptz default now()
);
create index if not exists wt_sessions_page_at on wt_sessions (page, at);
create table if not exists wt_events (
  id bigserial primary key, sid text not null, vid text not null,
  type text not null, ms integer, data jsonb default '{}'::jsonb, at timestamptz default now()
);
create index if not exists wt_events_sid on wt_events (sid, at);
create table if not exists wt_visitors (
  vid text primary key, email text, first_name text, last_name text, business text, updated_at timestamptz default now()
);
alter table wt_sessions enable row level security;
alter table wt_events enable row level security;
alter table wt_visitors enable row level security;

-- Lumis Wrapped PDF copies (route POST /pdf). One row per stamped copy; "copy" is printed on every page.
create table if not exists pdf_downloads (
  copy text primary key, lead_id uuid references leads(id), email text not null,
  vid text, sid text, page text, ip text, ua text, at timestamptz default now()
);
create index if not exists pdf_downloads_email_at on pdf_downloads (email, at);
alter table pdf_downloads enable row level security;

-- The edge function writes with the service role. New Supabase projects don't grant it table access
-- by default, so without these lines every insert fails quietly.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- First proposal on this system.
insert into proposals (slug, company, rep_name, rep_email, offer_at, offer_text, gate, contact_name)
values ('usdp', 'U.S. Dermatology Partners', 'Steve Lee', 'steve@localairegistry.com',
        '2027-01-31T23:59:00-08:00', 'These prices hold through January 31, 2027', true, 'Jeanne Cunningham')
on conflict (slug) do nothing;

-- Run the automations every 10 minutes (needs pg_cron and pg_net; replace the two values).
-- select cron.schedule('lair-cron', '*/10 * * * *', $$
--   select net.http_post(url := 'https://<project>.supabase.co/functions/v1/lair/cron',
--     headers := jsonb_build_object('x-cron-key', '<CRON_KEY>'));
-- $$);
