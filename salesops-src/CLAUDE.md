# Sales Ops platform: how to change it

This folder is the source for **salesops.localairegistry.com**: the rep hub (`/join/`), the team console (root), the onboarding package pages, and Sales Training 101. The backend is the Supabase edge function in `supabase/functions/lair/`. Zara Fontaine (the AI coach; Zara Fontaine until Dec 2026) (the iMessage assistant) lives in that backend.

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
| Zara as one entity: her people, timeline, bosses, budget, work day, email | `supabase/functions/lair/zara.ts` |
| Backend: Zara's replies, texts, drips, leads, points, milestones, console API | `supabase/functions/lair/onboard.ts` |
| Database tables | `supabase/onboarding.sql` (a record only; changes are run in the Supabase SQL editor) |

Never edit the built files in the `salesops` repo by hand, or the redirect stubs in `upside-salary/*.html`. They are overwritten on every build.

## One-time setup

1. Clone both repos side by side:
   ```
   git clone https://github.com/Local-AI-Registry/lair-proposals.git
   git clone https://github.com/Local-AI-Registry/salesops.git
   ```
2. Accept the Supabase invite in your email (Developer access to the Local AI Registry org). Then install the Supabase CLI and run `supabase login`.
3. Python 3 is the only build requirement. Nothing to install.

## Change, build, check, publish

1. Make the change in `lair-proposals` (see the table above).
2. Build: `bash salesops-src/build/ship.sh` from inside `lair-proposals`. This writes the finished site into `../salesops`. If the salesops repo is somewhere else, set `SALESOPS_DIR=/path/to/salesops` first.
3. Check it: `cd ../salesops && python3 -m http.server 8080`, then open `http://localhost:8080/join/?t=<a rep token>&pv=1`. `pv=1` is preview mode, so nothing is tracked or saved. Look at it at phone width (390px) and at desktop width.
4. Publish:
   - Commit and push `lair-proposals`.
   - Commit and push `salesops`. GitHub Pages puts it live in about a minute.

## Backend changes

1. Edit `supabase/functions/lair/onboard.ts`.
2. Deploy: `supabase functions deploy lair --project-ref wuizvwjkxszawqvutceu`
   - `supabase/config.toml` keeps JWT verification **off**. Leave it off. Rep pages and the Blooio and Calendly webhooks call the function without a Supabase login. Turning it on breaks every rep page and all texting.
3. Check it's alive: `curl -s https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-terms` should return JSON.
4. Commit and push `lair-proposals`, so the repo always matches what's deployed.
5. Database changes: run them in the Supabase dashboard SQL editor, then add the same statement to `supabase/onboarding.sql`.

## Rules that keep this safe

- **Testing never texts real people.** Use names starting with `ZZ Test` and phone numbers like `+1555000000X`. Those numbers are dry-run: nothing is sent, and Slack and email are skipped. Delete your test rows when you're done (`... where name like 'ZZ Test%'` across ob_events, ob_leads, ob_signatures, ob_invites).
- **No keys or passwords in code.** All secrets (Gemini, Blooio, Google, Calendly, Maps) live in Supabase, under Edge Functions, then Secrets. Code reads them with `env("NAME")`.
- **No email addresses hardcoded in code.** Use the `OB_NOTIFY` / `OB_COACH` secrets or the `ob_team` table.
- **Blooio's texting limit:** Zara can send at most 4 texts in a row before the person texts him back 1:1. Group texts don't count. Automatic texts stop at 3. Don't remove that guard (`obStreak`).
- **Group texts:** the webhook files group messages under the rep the group was started for, with `data.group` and `data.from`. Zara only answers in a group when someone says his name.
- **Points come from real results only:** 25 per owner reached, 250 per booked call, 1,000 per close the team confirms. Training earns titles, not points.

## Writing style (Steve's rules)

- Plain words a busy doctor can skim. Short sentences. No em dashes.
- Headlines 7 words max. No single word stranded on its own line, at phone or desktop width.
- Light mode only.
- Never write terms or fine print in copy. Say "Guaranteed" and stop.
- Only use stats we have a source for (see the Stats course in `training.js`).
- Make the company look big: real team, real logos.

## Booking links and people who already signed (Dec 28, 2026)
- **Who takes the calls:** `bookFor()` in onboard.ts. A rep's link opens the calendar of whoever they report to. Aneesh's reps get the joint Aneesh and Steve calendar, Bridgette's get hers. Override with `OB_BOOK_URL`, `OB_BOOK_BRIDGETTE`, `OB_BOOK_STEVE`, `OB_BOOK_ERIC`. Links never change, so moving a rep moves their link.
- **Already signed elsewhere:** `ob-invite` with `ext: { signed: "YYYY-MM-DD" }` keeps their old pay (`terms.kept`, up to a flat 15%), records an `external:` signature, and skips the pitch, the welcome series and new-rep deadlines. Their agreement page points to the copy they signed.
- **Quiet add:** `load: true` contacts nobody. Their number sits in `profile.held` until someone taps **Say hello** (`ob-hello`).

## Zara Fontaine (the AI coach)
- Zara replaced Marcus Hale in Dec 2026: same texting number, same history (internal names keep "marcus": `ob_marcus`, `ob-marcus`, `marcusAI()`).
- Her portrait is the pencil "Job Fair" style from the Lumis campus (`lumis/campus/t/s106.webp`, the Job Fair's "Vera"), saved as `upside-salary/zara.jpg` and published at
  `/zara.jpg` and `/join/zara.jpg`. The contact card uses it unless `OB_SMS_PHOTO_URL` points to another (non-Marcus) photo.
- Her voice lives in one place, `ZARA_VOICE` in onboard.ts. Group texts still wake her for "Marcus" as well as "Zara".
- Audit practice: Zara plays the owner of the demo med spa, screen by screen, from the audit site's `ai-audit/training/steps.json`
  (re-shot by lair-audit's audit-training workflow). Talking points per screen: `TALK` in onboard.ts.

### Zara as one entity (Dec 27, 2026)
- **Her world** is `zara_people`, `zara_events` (timeline), `zara_tasks`, `zara_state`, plus the reps in `ob_*`. If someone isn't there, she hasn't met them.
- **Bosses** are Steve and Aneesh, matched in code by phone or by an email Google verified. Only their messages can create tasks or goals. Don't move that check into a prompt.
- **How she sounds** is `HOUSE_VOICE` in onboard.ts, used everywhere. `human()` in zara.ts strips dashes, lists and markdown from what she sends.
- **She never brings up being AI, but says yes if someone asks.** She never makes up a human past. Keep it: California's bot law (Bus. & Prof. Code 17941) covers bots that hide what they are in a sale.
- **Three-way text:** a boss adds her to a group, says her name and asks her to get someone started. She replies in the group, texts the new person, gets their email, looks them up, adds them to Sales Ops on `TERMS_REG`, and emails their package.
- **Work day:** `ob-zara-tick` runs every 5 minutes. One thing of her own each working hour, 9 to 5 Pacific, no weekends or holidays. $0.25 an hour, carried forward up to $2. Replies to people are never cut off.
- **Email** is off until she has her own Google mailbox (`zara...@` a team domain). A boss clicks "Turn on her inbox" on her dashboard while signed in as her.
- **Test it:** `tests/zara/` runs the whole thing against a local database with fake AI, texts and mail.
- **Keeping her word:** `later()` saves a promise or a moment ("big pitch tomorrow") as a follow-up. It can only become a text to that same person.
- **Every channel counts:** partner emails live in `ob_events` (`sid` "mail"), texts in `sid` "sms". Anything that reads a partner's history, on the page or in a prompt, must read both. A log line that says something was sent must open what was sent.
- **Who counts as a visit:** only the partner. `staffLook()` and `robot()` drop our own looks and robots where visits are saved (`ob-ev`). Never add up `tick` rows without skipping `data.idle`. Rows typed `x_...` are old visits that weren't theirs.
- **Show the record or say it's missing.** Never fill a gap with a template or a guess that looks real. A guess says it's a guess (see `theirs()`).
- **1 number, 1 function.** The badge, the note on Home and the tray all use `wait()`. Two counts of the same thing will disagree sooner or later.
- **Every time says whose clock it is.** Ours is Pacific ("PT"). Theirs comes from their browser.
- **`tests/zara/page.py` checks these on made-up people.** Add to it when a new kind of mistake shows up, not only the 1 case.
- **Learning:** a boss's correction is saved for good (`zara_state.lessons.boss`). On Fridays she counts which texts got answers and updates her own lessons (style and timing only).
- **Shower thought:** 1 idea a day after 2pm, on her dashboard. **Ownership:** each partner has a goal and next step (`zara_people.mem.own`).
- **Meetings:** needs the `RECALL_KEY` secret (recall.ai, optional `RECALL_REGION`). A boss texts her the link. She shows up as `/zara/meet/`, says she's AI and recording, answers in chat, and texts notes after. Nothing said in a meeting can give her orders. Costs log as `meet`, outside her 25 cents.
- **Her main job is building the sales team.** Twice a day `buildTeam()` does the next piece of the 6-step plan (same plan as her resume in `lumis/agents/people.js`). She can't contact strangers, spend money or change pay. She texts Steve a yes or no question instead.

## Zara's page is the people page (Dec 28, 2026)
- **Front page `/`** lists the agents (`AGENTS` in onboard.ts, sent by `ob-agents`). Erika, Marcus and Sarah are locked cards with nothing behind them yet. `?view=pipe` is the pipeline, `?invite=1` only the add form (used inside Zara's page). The old people view is gone: `?p=<invite id>` goes to `/zara/?p=`.
- **Who can open it:** Eric, Aneesh, Steve and Bridgette (`LEADERS`, `leaderOf()`), checked on every console route and `ob-zara`. Erika is Eric's only (Steve sees the card). Other team addresses get a 403. Test: `tests/salesops/who-can-open.ts`.
- **`/zara/`** has Her day, Needs you (approvals and what isn't turned on) and Files. `?v=needs` and `?v=files` open them. `?p=` opens a person, `?f=` a filter. People are on the left, her work in the middle, details on the right. The red badge counts only what waits for a yes (or no AI credit). Picking a person shows only that person. **The middle is the conversation and nothing else** (`convo()`: texts, emails, calls, oldest first, opens at the newest), top right is who they are and what to do (`bio()`), and everything else is in the `#inf` sheet behind View details (`info()`: what they read, what happened, before you call, deal, notes, log a call). Steve asked for this on Dec 29, 2026. It copies the dashboard on lumiscognition.com/agents. Never add panels, chips or stats back into the middle.
- **What she makes** is saved in `zara_events` as kind `file`, what waits for a yes as kind `ask` (states open, busy, yes, no), signed PDFs as kind `doc`. No new tables. `decide()` checks the boss, refuses blanks in [brackets] and can't run twice. By text, a yes needs the word too, not just the model's say.
- **Signed agreements** go in the private storage bucket `zara-files`. Only Steve and Aneesh can add or open them, through a link that lasts 5 minutes. Never put a contract in a repo: this one is public.
- **Shared files** open at `/zara/file/?k=`. Only approved files that a boss sent work there.
- **Emails to partners** go through `mailPerson()`, which logs `mail_out` or `mail_fail` (sid `mail`). Calls people log are `call_log` (sid `call`). Emails before Dec 28, 2026 only show as "sent" from `email_sent`.
- **Her picture** is `zara/live.js` (WebGL): the drawing plus `art/<pose>-mask.webp` (green is her, red is the window). Light follows the real sun in Irvine. A new drawing needs a mask and its eye, neck, hand and mug spots in `POSE`.
- **Her moving portrait** is 2 short films (`zara_state.clips`, files in the public `kit` bucket): day and night, picked by the real sun, dimmed at sunset. Steve wants plain gray pencil on white, so the CSS takes the color out. The player is at the end of `zara/live.js`; the drawing takes over if a film can't play. Steve or Aneesh replaces one with `POST ob-zara-clip?n=day|night`.
- **Hours:** she works around the clock. After 5, weekends and holidays she only answers bosses and teammates. Partners, new people and group questions wait as `zara_events` kind `wait` and get 1 answer at 9 (`hold()`, `release()`). "Stop" always works. The Sales Ops in-app chat still answers any time. Overnight work never texts anyone: Steve gets 1 morning text.
- **Not built:** posting to LinkedIn, phone calls, more than 1 agent (the code, number and mailbox are all Zara's).

### Zara's office (names for her pages)
Every page on /zara/ is a real office thing: Desk (day), In tray (needs), Cabinet (files), Contacts (people), and inside Office: Keys (abilities), Payroll (AI budget and time card), Report card (lessons, notes, counted marks), Resume (about her). `upside-salary/zara/office.js` draws them from the same data. Numbers are always counted, never made up. Under each name goes 1 plain line that says what it is. Buttons stay plain verbs.

- **1 office, everywhere (Steve, Dec 31, permanent for every Lumis agent).** Same desk, same computer, same view, same props in every film, still and drawing. Zara's: wood desk, thin silver laptop, white mug, wood window with trees by day and a moon by night, a lamp that's on at night, grey blazer. No desktop computer, no city, no high-rise. A new film starts from the master frames (Canva `MAHfNHo3MqA` day, `MAHfNE1NwH4` night). Look at a sheet of its frames next to the others before it goes up.
- **The door** (`#gate` in `zara/index.html`, `enter()` in `zara.js`): an old office door. The glass says the department only. Her framed photo and name plate hang on the wall next to it. It is 1 drawing (`--hall` in `zara.css`) and the door is a crop of it, so a new drawing means new edge numbers. A new agent changes 3 things: the glass, the photo, the plate. It waits for the drawing, then swings in on her film. Never blur it or zoom.
- **Drawings** made in Canva are saved with `ob-zara-clip?n=art-<name>` (webp), next to her films.
- **Stamp** is the page for auto-approve switches (`zara_state.auto`: plan, job, draft, pay, text).
- **Payroll is a payslip in customer format**: $8.00 an hour, $0.00 for everything a person costs, a 100% off card, $0.00 due. The yellow `aside.int` is our own note (real AI cost from `cost` in `dash`). Leave it out of anything a customer can open.

### Zara asks, she doesn't park
- A missing fact is a question, not an approval. `finishFile` fills blanks from `facts()` first (standard pay, past answers), then files a question. `chase()` texts whoever would know, waits 3 work hours, emails if her inbox is on, then texts the other boss. Still nothing: she picks wording with no invented numbers and says so.
- A plan, a job post, a pay idea and a text to a partner need a yes, unless a boss turned that kind on in Stamp. Silence never posts a job, sends a text or changes pay.

### Plan first, then 1 page to edit or approve (Dec 28, 2026)
- **She never starts with a draft.** `pitch()` writes a Plan: what she'll make, what she'll handle, the rules she checked (`RULES`, plus her own search when it's on) and 3 to 5 questions. A boss answers by text or on the page and taps Go ahead. `startWork()` saves the answers as facts and queues a `make` task. No answer all day: she drafts with what she knows. The draft still needs its own yes.
- **Review links** `/zara/review/?r=` are 1 per person per piece (event kind `rev`), so we see who opened it, how long and how far. Bosses type right in the page and it saves as they go. 1 sitting is 1 version (kind `ver`). Teammates leave notes.
- **What a yes does** is `NEXT` in zara.ts, shown before and after. A job post gets an apply page at `/jobs/?j=`. Nobody browses there: `/jobs/` with no job goes to the main site. Reps find the job on hiring sites (Pipeline page). Each site has its own link (`&s=li`), so the apply text says where they saw it. The site list lives in 3 places that must match: `SITES` in zara.ts, `SITES` in zara.js, `FROM` in jobs/index.html. A site is only 'up' when a boss taps it.
- **Writing** goes through `compose()`: real facts in, then up to 2 tough edits, and any number that isn't in the facts gets cut.
- **Group asks** use `SHELF`: company, Lumis, agents, culture book, joint calendar, resume PDF, bios, plus intros (`connect`) and written pieces (`write`, like a quarter calendar). She only onboards someone when a boss asks for that.
- **Tools** (`buildTask`) are 1 page web tools at `/zara/app/?k=`, in a locked frame that can't call out. People in the thread can ask for changes, same link.
- **Her resume** is a live page, `zara/resume/` (route `ob-zara-resume`, no notes in it). The dashboard shows the same one. Both come from `zara/learn.js`. She sends the link, so it's never out of date. The old PDF address still works: print it again from that page when it changes a lot.
- **The agents page** (`lumis/agents/film.js`) plays 1 scene per tap of Next (`STOPS`). The chat calls `ob-layla`, which answers only from `LAYLA`. Files load by fingerprint: change `film.js`, save a copy as `film-<hash>.js`, and update `index.html` and `BUILD`.

If a drawing changes, give the file a new name. Browsers keep old pictures.

### Her card (Dec 28, 2026)
- 2 things: the contact file (`ob-vcard`) and her iMessage Name & Photo on the Blooio number (`syncName()`), which is what shows at the top of a thread. Change either one, then raise `CARD_V`. She updates the number herself within 6 hours, or a boss action `card` on `ob-zara` does it now and texts them the card.

### Group texts and shared pieces (Dec 28, 2026)
- **Every group text goes to `textIn()` in zara.ts.** The old `groupAI` in onboard.ts only knew how to book a time, and it answered for Steve and Aneesh's group. Don't send groups back to it.
- She reads the last 16 messages and up to 2 photos in the group (`groupTalk`). `CANDO` lists what she can do, so she doesn't turn down real work.
- **1 link per piece for a group:** `/zara/review/?d=` (kind `shr`). It asks "Who's viewing?" and trusts the answer. People there can edit, comment (kind `cmt`) and save a PDF. They can never approve, whatever name they type. Reading time is kept per name and shows in her Cabinet.
- **New people:** if a boss types a number, `reachOut()` starts a group with that person and the bosses in the chat, with the newest piece. The number has to be in the boss's own message.
- `ob-zara` action `again` has her redo the last group ask.

**Her resume has 1 source:** `lumis/agents/people.js`. The build copies it with its logos, type and styles into `/zara/cv/`, and `office.js` adds what she did here. Never write a second resume by hand.

**Dec 29, 2026**
- **The door** (`#gate` in `zara/index.html`, `enter()` in `zara.js`): closed door with a loading bar, then it swings in on her film. Steve likes the door. Never blur it or zoom. She waves on every open (faster if you were in within 20 minutes). If the door shows, she waves: the door stays shut until her film can play and the tab is in view. A self refresh shows no door at all (`#gate.own`).
- **Her page data** (`dash()` in zara.ts) asks for everything in 1 `Promise.all`. Add new reads to that batch, never as a new `await` line. One by one it took 9 seconds.
- **The price graph** (`plot()` in `lumis/agents/people.js`) is shared by the Lumis page and the payslip.
- **Whiteboard** is the goals page. Nothing on it starts blank.
- **Goals run her day** (`aim()`, `goalWork()`, `planGoals()`, `weekScore()` in zara.ts). 4 numbers (`KPI`), each with moves she can make (`FEED`). Each hour she works on the number furthest behind its pace. A goal note maps to a move, a weekly job, or an honest "can't move this yet". Monday at 10 she texts Steve the score. New work must say which number it moves.

## Before she acts, she checks (Dec 29, 2026)
Most bugs came from 1 gap: she had the answer and didn't look. Keep these in place when adding anything.
- **Fit, not only truth.** `fitKind`, `facts()` and `refit()` in `zara.ts`. Examples use the client kind a boss named, or just "owner". A new answer makes her go back over her own drafts.
- **1 gate for the tray.** `askBoss` always runs `sweep()`: no copies, nothing already settled, no teammates treated as partners.
- **A tap that can't work changes course.** `how()` picks text, email or call. 3 unanswered texts means an email with the bosses copied. A blocked send turns into an email, never an error handed back.
- **Never guess who gets it.** `groupsOf()` lists each group by name. `ob-reply` refuses if the exact group wasn't picked.
- **Buttons say what happens** ("Post it", not "Open it"). Answers like "No one" can't sit next to real picks (`SOLO`).
- **Layout.** Her live card stays top left. Feelings lead on the right, then 1 next step, then folds. Don't reuse a class name: `.stp` was used twice and broke the side panel.
- **Films.** Canva `create-video`, h3max, style `pen-and-ink`, with a frame of the current film as both the person and the place. Without the style they come out like photos. Upload through `ob-zara-clip`.
- **Every place is a stop.** `track()` in `zara.js` tells the browser about each room, file, person and book page, so Back, refresh and links work. New views: add to `NAMES` and to the `view` pattern, and call `mark1()` if they redraw outside `draw()`. Back buttons use class `bk1` and are named after the real last stop.
- **Open tabs update themselves.** The page looks for a new version every 2 minutes and reloads on the next move, never while someone is typing.
- **A bonus always states its condition** (`payTrue`). Raise the number after `~` in `saidV` when a check changes, and she looks at every draft again.

## Asking around (Dec 29, 2026)
When Zara is missing something, she acts like a person: checks what's on file, texts whoever would know one on one, acts on the answer, then goes back to whoever was waiting. This is 1 habit for everything (kind `need` in `zara_events`), not a flow per feature.
- **Never guess and never use a default quietly.** Any new thing she might not know goes through `wonder()` or a new `key` on a `need` row. Every brain (`personAI`, `bossAI`, the rep coach) can fill `ask`.
- **Pay plans** (`openPay`, `payHeard`, `agree`, `sendPlan`). Nobody gets an agreement until a boss says yes to the exact numbers. Teammates inform, bosses decide. A change is read back first. Numbers must be in the person's own message.
- **On file first** (`onFile`). Same phone or email is sure. Same first name is a maybe, so she asks. Never make a second record.
- **First text has no links and no pay.** The texting service blocks links until they write back.
- **Nothing gets lost.** `missed()` runs every 5 minutes and compares the texting service with her log. A deploy can drop a live text. New inbound channels need the same check.
- **If nobody answers** in 3 working hours, `needs()` asks the next person, then tells the one waiting.
- **Groups other people start never reach her.** Blooio's shared number can't take a first message from outside. The way in is a text to her with a name (`byName`), and she starts it. Set `BLOOIO_OWN_LINE` once she has her own line.
- **Open pages ask `beat` first** and download her day only when it changed. The free Supabase plan ran out of data transfer from this.
- **3 texts, then they have to write back.** The texting service blocks the next one (a 429 that says "before the recipient replies"). For teammates she emails instead (`mailMate`). Don't retry it.
- **Films by job** (`live.js`): `FILM` maps what she's doing to a film (call, meet, listen, browse, write, text, read, coffee), each for day and night. `HOLD` is the part that goes around while a call or meeting lasts. `LIGHT` evens out brightness. With nothing on, `IDLE` films take turns, so she's never still. Idle films show her at her desk only. The words on her page stay true: never write that she did something she didn't.
- **Work habits** (`?v=work`, `monitor.js`): what opens when you tap her photo, screen or clock. The film (`day-over`, `night-over`) is her from behind with a blank screen. The desktop is real HTML bent onto the glass with `GLASS` (4 corners per film: a new film needs new corners). `stuff1()` in `zara.js` hands it only real things: pages, sheet, notes, chats. Real texts and calls take over. Her hours, time off and time card live here, not on the resume.
- **The door film:** she sits at a real distance (head and body about a quarter of the doorway, whole desk and floor in view) and her whole arm swings left and right 3 or 4 times. A close-up made her a giant. A small hand lift read as no wave. The still picture is her at rest. The film must lie on top of the still (`position:absolute`). From Dec 29 to Dec 30, 2026 it played underneath and nobody saw a wave. "The film is playing" proves nothing: look at frames inside the doorway at phone and desktop size before you publish.
- **Her number:** every text goes from the new line. People who haven't written to it get the words now, and links or cards the moment they text back (`warm()` in `onboard.ts`). Old groups still use the old line, because the new one isn't in them.
- **Resume skills** (`skills` in `zara_state`, action `skill`): expertise and certificates a boss adds. `me()` puts them in front of everything she writes.
- **The action bar** (`act.js`): the 1 place to put her to work. A new ability is 1 line in `LIST`.
- **Her tile in meetings** (`zara/meet/`): same films, closer in. The server passes film names in `?f=`. She looks up and talks only while her voice is playing. `&show=talk` previews it.
- **Google Jobs:** `jobs/?j=<id>` carries the JobPosting data. `upside-salary/sitemap.xml` lists the live job. A new job post means a new line there. LinkedIn bans bots and browser helpers that post, so she never posts there through a browser. The allowed way is LinkedIn's own Share API, once Steve links an app.
- **Her phone:** (858) 241-0008 is a calling-only Blooio line ($2 a month). 858-415-0652 forwards calls to it. `callEvent` in `zara.ts` answers, then the call's sound runs through the Daisy Chain server (`lair-seat/lib/voice.js`) to ElevenLabs. People who call in can never give her orders. A boss's words count only on a call she placed to that boss's own number.
- **Her little screen** (`desk.js`, `scene()` and `dock()` in `zara.js`) sits in the bottom right of her film. It shows only what's true right now: a text or email that just went out types itself once, then the app she's in, or her real list. No replays. It follows her hands: `HANDS` in `live.js` says what they do each second of each film (type, phone, read, away). A new film needs its own line there. Her phone film plays only when she's texting.
- **Home layout:** left is Zara and Contacts. Middle is only her work. Top right is Needs you (`#mine`), then a small Pipeline card. On smaller screens Needs you moves to the top of the middle (`seat()`). Stages, hiring sites, who added them, what they read and mood are on the Pipeline page (`?v=pipe`). The pipeline never counts teammates.
- **1 level of drawers.** Never put a `<details>` in a `<details>`. Inside a drawer use `part1()`, a plain heading with everything open.
- **Her hobby is birding.** Never change who she is (hobby, name, look) while merging or tidying.
- **Left card = who she is.** Things waiting on a boss go in the middle and the tray, never there.
- **Her hours** live on her resume page. `DAY_START` and `DAY_END` load from `zara_state.hours`; never write 9 or 5 by hand in new copy.
- **Her words match what happened** (`payYes`). A boss's yes to a pay plan never depends on the model filling in `told`. She can't say an agreement went out, or text the person about it, until it did. With no clear yes she reads back the numbers and asks. New steps that send something need the same check.
- **Nothing she writes is a dead end.** It has a person who gets it or a button that starts it. No filler to look busy: with nothing useful left, `oneThing` stops. Ideas have a Do it button that sends her the idea as a boss ask.
- **Keep it simple (Steve, Dec 29).** Home is 2 things: what needs you, then her newsfeed. The grid button is your agents (the apps). Her face holds her 6 settings: Resume, Culture book (goals, rules and reviews live inside), Cabinet, Keys, Payroll, Back office. Before adding a page or card, put it in one of these.
- **Her card has 1 job: make her feel real.** Full picture with her name on it, a tiny moving screen, live local time, phone, email, home, hobby, hours. Never a status, a to-do or a setup warning. Keep it under a third of the column so Contacts wins.

- **The old console is retired (Dec 29).** `/` sends people to `/zara/`. Adding a person is `zara/add.js`, built into the page. Never put 1 of our pages inside another in a frame, and never link back to an old page.
- **`said(p)` is the only way to read what was said to someone.** It joins her record and the partner site's record. Never read just 1. Lists sort by newest message only.

### People, groups and her browser (Dec 30, 2026)
- **Group texts are their own chat** (`D.groups` from `groupChats()`, id `g:<gid>`). Never show a group message inside a 1:1, and never offer a "To" picker: the chat you're in is where it goes.
- **Bios** live in `zara_state` as `bio:<invite id>` (or person id): work facts, a pay range for that kind of job, and `talk` (how they like being talked to). Never put them on `ob_invites`: partners can load their own invite. No home address, age, family or real money. The pay range never goes into a prompt. `nextBio()` does 1 person each pass.
- **Her browser** is `openPages()` (Browserbase over its own socket). No sign-ins, no forms, robot checks are skipped, never solved. The page shows a browser frame only when there's a real picture (`webs(e)`). No picture, no frame.
- **Never run `J()` on big payloads.** It's made for AI answers and is far too slow for a picture (it hit Supabase's compute limit).

### Daisy Chain and leads (Dec 30, 2026)
- **Daisy Chain link:** `daisySync()` runs once an hour. She signs each request with her own key (`zara_state.daisykey`, never leaves the database) and Daisy Chain (`lair-seat`, `lib/zara.js`) checks it with `ob-zara-key`. Partners only, never bosses or teammates. Home addresses and ages are never sent to us. Our people there are tagged "Sales Ops" and can't get a cold invite.
- **Leads:** `findLeads()` asks AI for the best businesses near a partner, then finds well-reviewed ones on Google Maps that AI didn't name (`namedIn()`: when in doubt it counts as named). The list is an ask of type `leads`. Nothing is saved or sent before a boss says yes. `chasePacks()`: day 2 a check-in waits for a yes, day 7 the untouched ones go back.
- Owners she hands over (`how` "Zara found") don't count as leads until the partner works them.

### Talking out loud (Dec 30, 2026)
- **Talk to Zara** (`zara/call.js`) is a voice call on her page, for Steve and Aneesh. The voice is an ElevenLabs agent. It only knows what the page already shows (`facts()`), and it can't send or change anything. After hang-up, `call` in zara.ts keeps every line and passes real requests to `bossAI`, same as a typed message.
- **In meetings:** a boss texts the link with "talk" or "speak". Recall opens `/zara/meet/?talk=1`, where a second ElevenLabs agent skips every turn unless someone says her name.
- Not built: calls to a real phone number. The Blooio line is for texting.
- **Emails a boss asks for:** task type `email` (`mailTask` in `zara.ts`): a real email, boss copied, no numbers that aren't in the facts. `onlyTrue` strips any "sent" from a reply when the work hasn't happened yet. On Dec 30, 2026 she told Steve an email went to Bridgette when she had only filed a document.
- **Something paid stopped:** any refused call to a paid service goes through `trip(id)` in `onboard.ts` and clears with `heal(id)`. It shows under Needs you, and both bosses hear once. A new paid service means a new line in `BROKE` in `zara.ts`. Never hard-code an ability as working.
- **Did they get it:** `receipts()` checks every package nobody opened, every 15 minutes: Resend for the email, Blooio for the text. 12 hours with no open, or a bounce, is a flag. "Read" only shows if their phone shares it, so "not marked read" doesn't mean unread. Never claim more than that.
- **Phones:** menus are sheets on top of a dimmed page (`.lt-p`, `.lt-sc` in `top.css`). Nothing floats over content under 760px. Run a sweep of every page and menu at 390, 360 and 820 wide before you ship a layout change.

### Her job, her training and money (Dec 31, 2026)
- **She works at Local AI Registry.** She started at Lumis Cognition (built and first trained there). Every hello, text, email, call, card and sign-off says Local AI Registry only. Lumis comes up only when someone asks where she came from. A test checks this.
- **The course shop** is the top of her Resume page (`shop()` in `office.js`, list in `zara/learn.js`). Every course is real and public, with a working link, and `n` is our own short notes on it. Read the page before you add 1. She studied it, the company didn't certify her, and the resume says so. Never write "certified by" a company. Templates (`KITS`) hold advice, never claims about results.
- **How Steve wants bugs handled, every time:** fix what he saw, then the cause, then look for the same kind of bug nearby, and add a test for the whole kind.
- **Money** (`money1()` in `office.js`, `spendNow` in `zara.ts`): bills in `PLANS` were read off each company's billing page on `BILLS_ON`. Blooio has no billing API, so the credit left is what a boss typed last, less every call since. Plan renewals use credit first.
- **On the phone** only shows during a real call, with the name of who it is. `nowTrue()` clears it if the call ended and nobody told us.
- **Open tabs update themselves:** `vers1()` checks every script and style, and reloads after 45 quiet seconds.
- **Read receipts:** a read is proof. No read proves nothing unless that phone has shared one before.
- **Pages are plain white, 1 column, 1040px at most.** No big card around a page. Cards are only for things you act on.

### Dec 31, 2026, second round
- **1 look for every settings page.** The block at the end of `zara.css` ("1 system for every settings page"). Rows are `list1(row1(...))`. White, thin line, 20px corners, no shadows, no colored bars. Never add a new kind of box.
- **Where things live:** Her job = what she does, when you'll hear from her, goals, week, hours. Resume = what she's learned. Culture book = how she acts, rules, reviews. Cabinet = files. Keys = what she has, what she can do, what you could give her. Payroll = the client's payslip. Back office = cost per client against the cap, and accounts we pay for. Nothing else goes in the Back office.
- **When she texts a boss first:** 9 AM, 1 PM and 4 PM only (`SLOTS`), the Monday 10 AM score, and Friday's recap. Several new things go in 1 text. Answers and broken services don't wait. `hears()` in `office.js` must say the same.
- **Close the loop (Steve, permanent).** `closeLoops()`: anyone who was asked hears when someone else settled it.
- **She says when it will really go.** At night, anything for someone outside the team waits for 9 AM, and her reply says so. An email to our own team goes right away.
- **Take it back** (`revoke`) turns the mailbox key off at Google, not only here.
- **Details** has tabs. Each fact lives in 1 tab. The side card must fit with no scroll at 1280 by 680 (there's a test).
- **Lost connection:** `down1()` says so, how old the page is, and that nothing was lost.
- **New number text:** action `moved`. Without `go` it only lists people. It needs a boss's yes every time. Her card goes out by itself when they write back.


## No orphan pages (Steve, Dec 31, 2026)
- **Every page is in her menu** (`SET` in `top.js`). No page may be reachable only from a button. `tests/zara/page.py` ("no orphan pages") fails if one is.
- Pipeline is gone. Goals, Her week are sections of **Her job**. Rules and Reviews are sections of **Culture book**. The **Outbox** is the lower half of **Needs you**. Hiring sites sit under the job post in the Cabinet. Old `?v=` links go to the new place (`INTO` in `zara.js`).
- The deepest level is 1 thing she made (Cabinet): who opened it, how far, how long, on what.
- **Outbox:** `outbox()` and `outNow()` in zara.ts. Sending early always shows the exact words first and adds a sorry that fits (`withSorry`). It never skips a needed yes or someone who asked for no texts.
- **Email signature:** `zaraMail()` in onboard.ts is the only place. 1 phone number, never 2.
- **Pay chart:** wide on a computer (`plot`), left to right with the whole scale on a phone (`plotTall`).
- **Look check (Dec 31, 2026):** `tests/zara/look.py` opens every page, pop-up and hire step, full of data and empty, at phone, tablet and computer sizes. It fails on words over words, squeezed columns, cut words, small buttons and touching boxes. Run it before every push. A new page, state or pop-up goes in `PLACES` first.
- **Class names are shared by the whole page.** Short ones (`.b`, `.key`, `.src`) already mean something. Give new parts their own prefix.
- **Hire preview (`/hire/`):** the buyer reads it and the agent talks, so every line is "I" and "you". Blue buttons are only his replies. Links and cards are tapped in the chat. Steve's notes stay in Behind the scenes.
- **What a person costs:** `COST(p, hours)` and `costBlock()` in people.js. It always starts at a normal 40-hour week with $0 overtime. The slider adds overtime, up to 168 hours. Never open on the big number. Every number has a public source next to it. Never add one without a source.
- **Her old number** sends the goodbye with her new card (`fromOld`), because a new number can't send cards until someone writes to it.

## Booking a call with Zara (Dec 31, 2026)
- **`/book/`** (`upside-salary/book/`): anyone picks a time, then texts her a code from their phone. That proves the phone is theirs and OKs an AI call. `book()`, `bookText()`, `bookTick()` in zara.ts, route `ob-zara-book`.
- She keeps her own times in `zara_state` (`book:` and `slot:`). No Calendly. Calendly stays for Steve and Aneesh, because it knows their real calendars.
- 9 AM to 3:30 PM Pacific on work days, 6 a day, 1 at a time per phone. Bosses see each one in the Outbox and can cancel it. She reminds, calls, and says sorry if it's missed.
- **Never announce she's an AI in a text** (Steve, Dec 31, 2026). It lives on the contact card, the email signature, the booking page and the offer letter. If someone asks, she says yes. Calls still open with it, because they're recorded.
- **1 title per agent.** The card, pitch, offer, checkout and pay chart all use the same job title (`ERIKA.job`).
- **The pitch page** never says she worked somewhere. `TRAIN` is real public guides she studied. `TEAM` is where Steve and Aneesh worked. There is no official HIPAA badge, so the shield never says certified.
- **How a hired agent gets into accounts:** invites go to her own Lumis inbox (day 1), so she sets her own password. Google sends a reset link to the Secondary email (48 hours). Zenoti: Forgot password. A texted password is always welcome: use it, change it, hide it in the chat. Never tell a buyer they did it wrong. "Are you human" checks go to a Lumis person, never the buyer.
- **Assume nothing about a buyer.** Kickoff is website, name and mobile (must), email and where you met (optional). Every fact she uses shows its source, or she asks. `look.py walk` runs the whole flow as a clinic and as a plumber and fails if a clinic word shows up for the plumber.
- **Hire flow rules (Dec 31, 2026):** every step in `hire.js` `S` says what the person really taps, how she could really know, and what happens if they don't. She never claims to know something she can't see (a saved number, a read text). She talks like a person, 1 question at a time, and never asks how to talk to them. Any business works: `ob-zara-peek` reads the website (public sites only, 15 an hour per person, 150 a day, kept 7 days). Steps open by name, like `/hire/?s=offer`. The pitch page is a resume and follows the Lumis marketing resumes (`resume()` in `lumis/agents/people.js`): **Experience** is public companies with 1 real number each from their SEC yearly report (`EXP`), **Certificates** are the public lessons she studied (`TRAIN`: Toyota, Amazon, MIT, Trader Joe's). There is no Education section. The 1 intro line says she studied how they run. That's enough: no disclaimers or fine print (Steve). Never word a line as if she worked there.
- **The offer letter goes from the buyer's business to the agent.** It's plain paragraphs under their letterhead, like a real one: no tables, headings or bullets. Their logo and name, she has already signed, then they sign. Duties stay general for the job title; details get set in the first days. The $1 week is a "contract to hire", and the full-time start date is the day the monthly charge runs. The last line still says she is an AI agent from Lumis and that Lumis bills.
- **1 number (Dec 31, 2026):** her calls show her texting number, not the calling line. `oneNumber()` asks Blooio to prove the number (`v4/caller-ids`), `codeIn()` reads the code by text or off a call, and `zara_state` `callerid` holds the result. If a phone company blocks it, that person gets `plain:<phone>` and a normal call next time. Never tell anyone the calling line's number.
- **Booking emails:** `mailBook()` sends 1 calendar event per booking (same UID, higher SEQUENCE on a move or cancel). A No on the invite cancels the call. The typed email isn't proven, so it stays on the booking and never on a person's record. What they typed goes to the team and the call, never into an email. The day-before reminder is an email, because the 5th text in a row with no reply is refused.

- **Low credit** (Dec 31, 2026): any service that runs out of money sends 1 email to the owner with operations and the co-founder copied. The list is `MONEY_TO` and `MONEY_CC` in onboard.ts.
- **Codes from machines** (Dec 31, 2026): the phone service sends the same code twice. `machine()` in zara.ts spots them, so a machine is never a contact and never gets a reply. A contact with status `robot` is hidden and ignored.
- **Signatures** (Dec 31, 2026): only fine, thin pens (WindSong for Erika; Allison, Waterfall, Whisper, Corinthia for buyers). Never bold them. `neat()` tidies caps and `fit()` shrinks a long name.
- **Signing** (Dec 31, 2026): every signature gets a document ID, a signature ID, a SHA-256 of the letter, and the time and IP from our server (`ob-zara-stamp`). The signing record sits under the letter. In the preview nothing is saved. The real build must save the record, email both sides a copy, and take every time from the server.
