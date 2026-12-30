// deno-lint-ignore-file
// Runs as if it's Tuesday at 11 AM Pacific, since partners only get answers in work hours.
{ const RD = Date, off = RD.parse("2027-01-05T19:00:00Z") - RD.now();
// @ts-ignore clock
globalThis.Date = class extends RD { constructor(...a: any[]) { if (a.length) super(...(a as [any])); else super(RD.now() + off); } static now() { return RD.now() + off; } }; }
// deno-lint-ignore-file
// Booking routes and people who already signed. Same setup as tests/zara (run from there). Nothing real is sent.
const real = globalThis.fetch;
for (const [k, v] of Object.entries({ SUPABASE_URL: "http://db", SUPABASE_SERVICE_ROLE_KEY: "x", GEMINI_API_KEY: "g", BLOOIO_KEY: "b", OB_SMS_NUMBER: "+12135550199", RESEND_KEY: "r", OB_FROM: "z@x.co", OB_NOTIFY: "n@x.co", SLACK_WEBHOOK: "http://slack", Z_FAST: "1", TEAM_DOMAINS: "team.example" })) Deno.env.set(k, v);
const sent: any[] = [], mails: any[] = [], slacks: any[] = [];
globalThis.fetch = (async (u: any, o: any = {}) => {
  const url = String(u?.url || u), R = (x: any, s = 200) => new Response(JSON.stringify(x), { status: s, headers: { "content-type": "application/json" } });
  if (url.startsWith("http://db/rest/v1")) { const h = new Headers(o.headers); h.delete("authorization"); return real(url.replace("http://db/rest/v1", "http://localhost:3999"), { ...o, headers: h }); }
  if (url.includes("blooio")) { sent.push([decodeURIComponent(url.match(/chats\/([^/]+)/)![1]), JSON.parse(o.body).text]); return R({ ok: 1 }); }
  if (url.includes("resend")) { mails.push(JSON.parse(o.body)); return R({ id: 1 }); }
  if (url.startsWith("http://slack")) { slacks.push(o.body); return R({}); }
  if (url.includes("generativelanguage")) return R({ candidates: [{ content: { parts: [{ text: '{"send":true,"text":"coach nudge","topic":"x"}' }] } }] });
  return R({}, 404);
}) as any;
const { onboard, db } = await import("../../supabase/functions/lair/onboard.ts");
const json = (_r: any, b: any, s = 200) => new Response(JSON.stringify(b), { status: s });
const sha = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))).map((x) => x.toString(16).padStart(2, "0")).join("");
let bad = 0; const ok = (c: any, m: string, x: any = "") => { console.log(c ? "  ok  " : "  FAIL", m, c ? "" : JSON.stringify(x).slice(0, 500)); if (!c) bad++; };
const S = "s".repeat(40);
const spec: any = await real("http://localhost:3999/").then((r) => r.json());
const cols = spec.definitions.ob_sessions.properties;
const srow: any = { email: "eric@team.example", name: "Test Boss", expires_at: "2030-01-01T00:00:00Z", pending: false };
for (const k of Object.keys(cols)) if (/^(id|token|sid)$/.test(k)) srow[k] = S;
for (const k of Object.keys(srow)) if (!cols[k]) delete srow[k];
console.log("session columns:", Object.keys(cols).join());
const { error: se } = await db.from("ob_sessions").upsert(srow); if (se) console.log(se);
const call = async (r: string, b?: any, q = "") => { const u = new URL("http://f/" + r + q); const x = await onboard(r, new Request(u, { method: b ? "POST" : "GET", headers: { "x-ob-session": S }, ...(b ? { body: JSON.stringify(b) } : {}) }), u, json as any); return { s: x!.status, j: await x!.json() }; };
const codeOf = async (id: string) => (await db.from("ob_invites").select("code").eq("id", id).single()).data!.code;
const BR = "Bridgette DeBrino, VP of Marketing and Sales", AN = "Aneesh Patel, Co-founder and Chief Executive Officer, Lumis Cognition";
const base = { emp_type: "1099", role: "Referral partner" };

let r = await call("ob-invite", { ...base, name: "Pat Held", email: "pat@example.com", phone: "2025550111", terms: { pct_lead: 15, reports_to: BR, title: "Referral Partner" }, ext: { signed: "2026-12-01" }, load: true });
ok(r.s === 200 && r.j.invite, "quiet add works", r); const pat = r.j.invite; if (!pat) Deno.exit(1);
ok(!sent.length && !mails.length && !slacks.length, "quiet add contacts no one", [sent, mails, slacks]);
ok(!pat.phone && pat.profile.held.phone === "+12025550111", "number is held back", pat);
ok(pat.terms.pct_lead === 15 && pat.terms.kept === 1, "flat 15% kept", pat.terms);
r = await call("ob-invite", { ...base, name: "Pat Held", email: "PAT@example.com", ext: { signed: "2026-12-01" }, load: true }); ok(r.s === 409, "no duplicates", r);
r = await call("ob-r", undefined, "?c=" + await codeOf(pat.id)); ok(/bridgette-localairegistry\/30min\?utm_source=lair_rep.*utm_content=pat/.test(r.j.url), "Bridgette's rep link opens her calendar", r);
for (const [who, re] of [[AN, /dwc3-qxv-5gg/], ["Steve Lee, Chief Executive Officer, Local AI Registry", /steve-localairegistry\/ai-audit/], ["Eric Sim, Chief Operating Officer", /eric-localairegistry\/30min/]] as any) {
  await db.from("ob_invites").update({ terms: { ...pat.terms, reports_to: who } }).eq("id", pat.id);
  r = await call("ob-r", undefined, "?c=" + await codeOf(pat.id)); ok(re.test(r.j.url), who.split(",")[0] + " routes right", r);
}
r = await call("ob-r", undefined, "?c=nope"); ok(/dwc3/.test(r.j.url), "unknown link falls back to the joint calendar", r);
await db.from("ob_invites").update({ terms: { ...pat.terms, reports_to: BR } }).eq("id", pat.id);
r = await call("ob-me", undefined, "?t=" + pat.token); ok(r.j.signed?.agreement_version === "external:PandaDoc" && r.j.call_with === "Bridgette" && r.j.terms.pct_lead === 15, "their hub opens as signed", r.j);
r = await call("ob-resend", { id: pat.id }); ok(r.s === 409 && !mails.length, "resend blocked while held", r);
r = await call("ob-hello", { id: pat.id }); ok(r.s === 200 && sent.length === 1 && mails.length === 1, "hello sends one text and one email", [r, sent, mails.length]);
console.log("     TEXT:", sent[0]?.[1]); console.log("     EMAIL:", mails[0]?.subject, "|", mails[0]?.text.replace(/t=\w+/, "t=..."));
r = await call("ob-hello", { id: pat.id }); ok(r.s === 409 && sent.length === 1, "second tap does nothing", r);
sent.length = 0; mails.length = 0;
r = await call("ob-invite", { ...base, name: "New Unsigned", email: "nu@example.com", phone: "2025550112", terms: { pct_lead: 15 }, ext: {}, load: true }); ok(r.s === 200 && !r.j.invite.signed_at && !sent.length && !mails.length, "unsigned quiet add", r);
{ const id0 = r.j.invite.id, inv2 = (o: any) => call("ob-invite", { ...base, name: "Someone Else", email: "other@example.com", phone: "", terms: { pct_lead: 5 }, ...o });
  let q = await inv2({ email: "NU@example.com" }); ok(q.s === 409 && /We already have New Unsigned. Look in Contacts/.test(q.j.error) && q.j.dup === id0 && !sent.length && !mails.length, "same email is caught", q);
  q = await inv2({ phone: "(202) 555-0112" }); ok(q.s === 409 && q.j.dup === id0, "same number is caught, even one held back", q);
  q = await inv2({ phone: "2025550112", ext: { signed: "2026-12-01" }, load: true }); ok(q.s === 409, "and when they already signed", q);
  const tw = (await db.from("ob_invites").insert({ token: "twin1", name: "New Unsigned", email: "nu@example.com", phone: "", notes: "met at a show", profile: { held: { phone: "" } } }).select().single()).data!; await db.from("ob_events").insert({ invite_id: tw.id, sid: "x", page: "", type: "call_log", ms: 0, data: {} });
  q = await call("ob-merge", { keep: id0, gone: pat.id }); ok(q.s !== 200, "2 different people never merge", q);
  await db.from("ob_sessions").update({ email: "steve@team.example" }).eq("email", "eric@team.example"); q = await call("ob-merge", { keep: id0, gone: tw.id }); const { data: k9 } = await db.from("ob_invites").select("notes,archived,profile").eq("id", id0).single(), { data: g9 } = await db.from("ob_invites").select("archived").eq("id", tw.id).single(), { data: e9 } = await db.from("ob_events").select("id").eq("invite_id", id0).eq("type", "call_log");
  ok(q.s === 200 && k9!.notes === "met at a show" && !k9!.archived && k9!.profile.held && g9!.archived && e9!.length === 1, "a double becomes 1 person and nothing is lost", [q, k9, g9, e9]); await db.from("ob_sessions").update({ email: "eric@team.example" }).eq("email", "steve@team.example"); }
r = await call("ob-invite", { ...base, name: "Reg Rep", email: "rr@example.com", phone: "2025550113", terms: { pct_lead: 15, kept: 1 } }); ok(r.j.invite?.terms?.pct_lead === 5 && !r.j.invite.terms.kept, "normal invites still capped at 5%", r);
ok(sent.length === 1 && mails.length === 1 && /onboarding package/.test(mails[0].subject), "normal invite unchanged", [sent, mails[0]?.subject]);
r = await call("ob-invite", { ...base, name: "Eve One", email: "eo@example.com", phone: "2025550114", terms: { pct_lead: 5, pct_meet: 5, pct_close: 5, bonus_team: 0, bonus_solo: 0, pct_lumis: 0 }, ext: { signed: "2026-12-22" } }); ok(r.j.invite?.sms_sent && r.j.invite?.email_sent && r.j.invite.phone && sent.length === 2, "add and say hello in one step", r);
const key = (await sha("ob-hook|b")).slice(0, 32), u = new URL("http://f/ob-hook?k=" + key);
await onboard("ob-hook", new Request(u, { method: "POST", body: JSON.stringify({ id: "h1", type: "message.received", data: { sender: "+12025550114", from: "+12025550114", external_id: "+12025550114", text: "Yes" } }) }), u, json as any); await new Promise((z) => setTimeout(z, 1500));
ok(sent.slice(2).some((x) => /Here's your dashboard/.test(x[1])), "a yes gets the dashboard link", sent.slice(2)); console.log("     REPLY:", String(sent[2]?.[1]).replace(/t=\w+/, "t=..."));
const cu = new URL("http://f/ob-calendly?k=" + key), code = await codeOf(pat.id); slacks.length = 0;
await onboard("ob-calendly", new Request(cu, { method: "POST", body: JSON.stringify({ event: "invitee.created", payload: { name: "Dana Doc", email: "dana@clinic.example", uri: "u1", tracking: { utm_content: code }, scheduled_event: { start_time: "2027-01-05T18:00:00Z" } } }) }), cu, json as any);
ok(slacks.some((x) => /booked a call with Bridgette/.test(x)), "bookings say Bridgette and stay credited", slacks);
const { data: ld } = await db.from("ob_leads").select("next_text").eq("invite_id", pat.id); ok(ld?.[0]?.next_text === "Call with Bridgette", "lead desk says Bridgette", ld);
// Hourly job, on a Monday at 10am Pacific.
r = await call("ob-invite", { ...base, name: "Quiet Two", email: "q2@example.com", phone: "2025550115", terms: { pct_lead: 5 }, ext: { signed: "2026-12-22" }, load: true });
const RD = Date, off = RD.parse("2027-01-04T18:10:00Z") - RD.now();
// @ts-ignore clock
globalThis.Date = class extends RD { constructor(...a: any[]) { if (a.length) super(...(a as [any])); else super(RD.now() + off); } static now() { return RD.now() + off; } };
sent.length = 0; await call("ob-drip", {});
ok(!sent.some((x) => /0115|0112/.test(x[0]) || !x[0]), "scheduled texts skip people nobody has said hello to", sent);
ok(!sent.some((x) => /0114|0111/.test(x[0]) && /about 20 minutes|officially in/.test(x[1])), "no welcome series for people already signed", sent);
console.log("     Monday texts:", sent.map((x) => x[0] + " " + x[1].slice(0, 70)));
console.log(bad ? bad + " FAILED" : "ALL PASS"); Deno.exit(bad ? 1 : 0);
