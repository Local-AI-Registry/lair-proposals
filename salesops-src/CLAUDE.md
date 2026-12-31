# Sales Ops platform: how to change it

This folder is the source for **salesops.localairegistry.com**: the rep hub (`/join/`), the team console (root), the onboarding package pages, and Sales Training 101. The backend, where Zara Fontaine lives, is in a private repo (see Backend changes).

**Owner: Aneesh (as of Dec 21, 2026).** Always `git pull --rebase` before you start and again before you push. Never force-push.

> **Read this first. Never edit files in the `salesops` repo directly.** It holds the *built* site. Everything in it is generated from this folder (`salesops-src/`) plus `upside-salary/*.js`, and every build overwrites it. On Dec 20 a set of comp-plan changes went straight into `salesops` and had to be copied back here by hand. If they hadn't been, the next build would have erased them. Make every change here, run `bash salesops-src/build/ship.sh`, then commit and push both repos.
>
> The build scripts and every source template ARE in this repo, in `salesops-src/build/` and `salesops-src/src/`. Nothing lives only on Steve's machine anymore.

## Where things live

| What you want to change | Edit this |
|---|---|
| Hub page layout and copy (Home, Training, Near me, Leads, Wins, Pay, Marketing, Account) | `salesops-src/src/hub_body.html`, styles in `salesops-src/src/hub.css` |
| Hub behavior (Today card, warm list, points, leads, wins, leaderboard) | `upside-salary/rep.js` |
| Training courses and quizzes | `upside-salary/training.js` |
| Pay calculators | `upside-salary/pay.js` |
| Team console (people, texting, invite flow, comp presets) | layout `salesops-src/src/team_body.html`, styles `salesops-src/src/team.css`, behavior `upside-salary/team/team.js` |
| Sales Training 101 handbook | `salesops-src/src/pb_body.html`, `salesops-src/src/pb.css` |
| Company, compensation and agreement pages | `salesops-src/src/co_top.html`, `co_bot.html`, `agr_top.html`, `frag1.html`, `frag2.html`, `body2.html`, `template.html` |
| Shared page plumbing (tracking, sign-in by link) | `upside-salary/ob.js`, `upside-salary/terms.js`, `upside-salary/sign.js` |
| Zara's day (the dashboard at `/zara/`) | `upside-salary/zara/` (plain HTML, CSS and JS, copied as is) |
| The backend, Zara's brain and the database | Private: `lumis-agents/zara/` |

Never edit the built files in the `salesops` repo by hand, or the redirect stubs in `upside-salary/*.html`. They are overwritten on every build.

## One-time setup

1. Clone both repos side by side:
   ```
   git clone https://github.com/Local-AI-Registry/lair-proposals.git
   git clone https://github.com/Local-AI-Registry/salesops.git
   ```
2. Python 3 is the only build requirement. Nothing to install.

## Change, build, check, publish

1. Make the change in `lair-proposals` (see the table above).
2. Build: `bash salesops-src/build/ship.sh` from inside `lair-proposals`. This writes the finished site into `../salesops`. If the salesops repo is somewhere else, set `SALESOPS_DIR=/path/to/salesops` first.
3. Check it: `cd ../salesops && python3 -m http.server 8080`, then open `http://localhost:8080/join/?t=<a rep token>&pv=1`. `pv=1` is preview mode, so nothing is tracked or saved. Look at it at phone width (390px) and at desktop width.
4. Publish:
   - Commit and push `lair-proposals`.
   - Commit and push `salesops`. GitHub Pages puts it live in about a minute.

## Backend changes

The backend moved to the private repo `Local-AI-Registry/lumis-agents`, folder `zara/`, on Dec 31, 2026. So did its tests and the full notes on how Zara and her pages work.

- **Before you change anything on `/zara/`, `/hire/` or the backend, read `zara/NOTES.md` there.** No access? Stop and ask Steve. Don't guess.
- Never copy backend code, notes or tests back here. This repo is public.

## Rules that keep this safe

- **Testing never texts real people.** Use names starting with `ZZ Test` and phone numbers like `+1555000000X`. Those numbers are dry-run: nothing is sent, and Slack and email are skipped. Delete your test rows when you're done (`... where name like 'ZZ Test%'` across ob_events, ob_leads, ob_signatures, ob_invites).
- **No keys or passwords in code.** All secrets (Gemini, Blooio, Google, Calendly, Maps) live in Supabase, under Edge Functions, then Secrets. Code reads them with `env("NAME")`.
- **No email addresses hardcoded in code.** Use the `OB_NOTIFY` / `OB_COACH` secrets or the `ob_team` table.
- **Points come from real results only:** 25 per owner reached, 250 per booked call, 1,000 per close the team confirms. Training earns titles, not points.

## Writing style (Steve's rules)

- Plain words a busy doctor can skim. Short sentences. No em dashes.
- Headlines 7 words max. No single word stranded on its own line, at phone or desktop width.
- Light mode only.
- Never write terms or fine print in copy. Say "Guaranteed" and stop.
- Only use stats we have a source for (see the Stats course in `training.js`).
- Make the company look big: real team, real logos.
