# Proposal tracking, phone gate and countdowns

Every proposal can get: a text-code gate (name + mobile, Twilio Verify), read tracking, Slack pings, visit recaps, a daily digest, follow-up drafts held for approval, and countdowns enforced by the server. The team watches it all at proposals.localairegistry.com/dashboard/.

## One-time setup (about 30 minutes)

1. **Supabase.** Create a project. Run `supabase/schema.sql` in the SQL editor.
2. **Twilio.** Create a Verify service (for codes) and buy one SMS number (for follow-ups). Register the number for A2P 10DLC before texting prospects.
3. **Slack.** Create an incoming webhook for the sales channel.
4. **Email.** Create a Resend key and verify localairegistry.com as a sending domain.
5. **PostHog** (optional, for session replay). Create a project and copy the project key.
6. **Deploy the function:**
   ```
   supabase functions deploy lair --no-verify-jwt
   supabase secrets set TWILIO_SID=... TWILIO_TOKEN=... TWILIO_VERIFY_SID=... TWILIO_FROM=+1... \
     SLACK_WEBHOOK=... RESEND_KEY=... MAIL_FROM="Steve Lee <steve@localairegistry.com>" \
     DASH_KEY=<team passcode> CRON_KEY=<random> FN_URL=https://<project>.supabase.co/functions/v1/lair \
     POSTHOG_PROJECT_URL=https://us.posthog.com/project/<id>
   ```
7. **Schedule the automations.** Uncomment the `cron.schedule` block at the bottom of `schema.sql`, fill in the URL and `CRON_KEY`, and run it.
8. **Point the pages at it.** Set `API` at the top of `dashboard/index.html`, and `api` in each proposal's config block, to `https://<project>.supabase.co/functions/v1/lair`.

## Add tracking to a new proposal (5 minutes)

1. Add a row to `proposals` (slug, company, rep, deadlines, contact name and email).
2. In the proposal's `<head>`, paste the config block from `usdp/index.html` and change the slug, company, rep and deadlines. Keep the `<script src="../shared/lair-track.js" defer>` line.
3. Add `data-section="..."` to each `<section>`. Section names containing `option` or `pricing` count as pricing in the heat score.
4. Add follow-up answers for those section names in `supabase/functions/lair/config.ts` (`FAQ`).
5. For a countdown, add the `data-countdown="offer"` block from `usdp/index.html`. It reads the deadline from the server and never resets on refresh or a new device.

## Safety rules built in

- Automations start in approval mode: each draft goes to Slack with Approve and Skip links. `AUTO_SEND` in `config.ts` turns that off later.
- At most one automated message per viewer per 24 hours. Texts go only to people who checked the consent box, and every text ends with "Reply STOP to opt out." (Twilio handles STOP.)
- Everything stops once a proposal's `status` is set to `won` or `lost`.
- Deadlines only change by editing the `proposals` row. Log the change in `deadline_log`. Never auto-extend.
- Test mode: add `?lair_test=1` to a proposal URL. Events are flagged as test, and approved messages go to the rep only.
- `?lair_off=1` turns tracking off for your own visits.
- No screenshot detection. Session replay masks all inputs.

## Lumis Wrapped leads (email gate + referral partners)

`lumis/wrapped/` asks for first name, last name, business name and email before the full report, and has a referral-partner form near the end. Each submission goes to `POST /lead` on the same function, which saves it in the `leads` table, emails it to `hello@lumiscognition.com` (replying goes straight to the reader) and pings Slack for partner interest.

1. Run `supabase/schema.sql` again (it only adds the `leads` table).
2. Redeploy: `supabase functions deploy lair --no-verify-jwt`. Optional: `supabase secrets set LEADS_TO=someone@lumiscognition.com` to send leads elsewhere.
3. In `lumis/wrapped/index.html`, set `api` in `window.LUMIS_LEADS={api:"",...}` to `https://<project>.supabase.co/functions/v1/lair`.
4. Test: open the page in a private window, unlock it, and check the inbox. `?unlock=1` on the URL skips the gate for VIP links.

Until step 3, the page still unlocks for readers but no lead is sent.

## Lumis Wrapped analytics (reader tracking + dashboard)

`lumis/wrapped/lt.js` records how each reader uses the page: visits, active and total time, slides reached and time on each, clicks, tab and window switches, desktop screenshot shortcuts, copied text, share-menu use by channel, and who arrived through whose share link. It sends batches to `POST /wt`. Readers who unlock or sign up as partners are joined to their name, business and email. The dashboard at `lumis/wrapped/dashboard/` reads everything from `GET /wdash`, which needs the dashboard passcode.

1. Run `supabase/schema.sql` again (it adds `wt_sessions`, `wt_events`, `wt_visitors`).
2. Set the passcode: `supabase secrets set DASH_KEY=<long random string>`. Optional, for city-level location: `supabase secrets set IPINFO_TOKEN=<ipinfo.io token>` (without it you get country only).
3. Redeploy: `supabase functions deploy lair --no-verify-jwt`.
4. Set `api` in `lumis/wrapped/index.html` (same value as for leads) and `API` at the top of `lumis/wrapped/dashboard/index.html`.
5. Open `/lumis/wrapped/dashboard/`, enter the passcode. `?demo=1` shows the QA sample data without a backend.

Limits: screenshots are detected from desktop keyboard shortcuts only (phones give no signal); location comes from the IP; one person on two devices counts twice until they leave their email on both; ad blockers can stop tracking, so counts are a floor.
