# Zara tests

Needs Postgres, PostgREST and Deno. Load `supabase/onboarding.sql` (skip the `cron.schedule` and `create extension` lines) into an empty database, serve it with PostgREST on port 3999 as `service_role`, then:

    deno run -A --no-check --import-map=map.json run.ts

AI, texts, mail and Slack are all faked. Nothing real is sent.
