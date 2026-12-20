// LAIR proposal backend. One Supabase edge function, several routes:
//   POST /verify-start   POST /verify-check   POST /events   GET /proposal
//   GET /dashboard (x-dash-key)   GET /approve?key=&do=approve|skip   POST /cron (x-cron-key)
//   POST /lead   (Lumis Wrapped email gate + referral partners; emails each lead to LEADS_TO)
//   POST /pdf    (Lumis Wrapped PDF: a copy stamped for the reader who unlocked; master in Storage, see pdfstamp.ts)
//   POST /wt     (Lumis page analytics events)   GET /wdash?days=30 (x-dash-key; analytics for the dashboard)
// Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, TWILIO_SID, TWILIO_TOKEN, TWILIO_VERIFY_SID,
//      TWILIO_FROM, SLACK_WEBHOOK, RESEND_KEY, MAIL_FROM, DASH_KEY, CRON_KEY, FN_URL, POSTHOG_PROJECT_URL,
//      LEADS_TO (default hello@lumiscognition.com), IPINFO_TOKEN (optional, city-level location for analytics),
//      PDF_BUCKET (default wrapped), PDF_LINK_BASE (optional: where PDF links land), PDF_SHOW_NAME (1 = print the reader's name in the footer)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
import { PDFDocument, StandardFonts, PDFName, PDFString, PDFDict, PDFArray, rgb } from "https://esm.sh/pdf-lib@1.17.1";
import qrcode from "https://esm.sh/qrcode-generator@1.4.4";
import { stampPdf } from "./pdfstamp.ts";
import { onboard } from "./onboard.ts";
import { HEAT, HOT, PAUSE_SECONDS, VISIT_IDLE_MIN, AUTO_SEND, MAX_ONE_PER_HOURS, FAQ } from "./config.ts";

const env = (k: string) => Deno.env.get(k) || "";
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
const ORIGINS = ["https://salesops.localairegistry.com", "https://proposals.localairegistry.com", "https://lumiscognition.com", "https://www.lumiscognition.com", "http://localhost:8000"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "access-control-allow-origin": ORIGINS.includes(o) ? o : ORIGINS[0], "access-control-allow-headers": "content-type,x-dash-key,x-ob-session", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-expose-headers": "x-copy", "vary": "origin" };
};
const json = (req: Request, b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", ...cors(req) } });
const normPhone = (p: string) => { const d = p.replace(/\D/g, ""); return d.length === 10 ? "+1" + d : d.length === 11 && d[0] === "1" ? "+" + d : "+" + d; };
const token = () => crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");

/* ---------- senders ---------- */
async function slack(text: string) {
  if (!env("SLACK_WEBHOOK")) return;
  await fetch(env("SLACK_WEBHOOK"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) }).catch(() => {});
}
async function email(to: string, subject: string, text: string, replyTo = "") {
  if (!env("RESEND_KEY") || !to) return;
  await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + env("RESEND_KEY"), "content-type": "application/json" },
    body: JSON.stringify({ from: env("MAIL_FROM"), to, subject, text, ...(replyTo ? { reply_to: replyTo } : {}) }) }).catch(() => {});
}
async function sms(to: string, body: string) {
  const auth = "Basic " + btoa(env("TWILIO_SID") + ":" + env("TWILIO_TOKEN"));
  await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env("TWILIO_SID")}/Messages.json`, { method: "POST",
    headers: { authorization: auth, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ To: to, From: env("TWILIO_FROM"), Body: body + "\nReply STOP to opt out." }) }).catch(() => {});
}
const twilio = (path: string, form: Record<string, string>) => fetch(`https://verify.twilio.com/v2/Services/${env("TWILIO_VERIFY_SID")}/${path}`, {
  method: "POST", headers: { authorization: "Basic " + btoa(env("TWILIO_SID") + ":" + env("TWILIO_TOKEN")), "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams(form) });

/* ---------- drafts (approval mode) ---------- */
async function draft(p: any, v: any, kind: string, channel: string, body: string, test = false) {
  if (p.status !== "open") return;
  if (v && channel !== "slack") {
    const since = new Date(Date.now() - MAX_ONE_PER_HOURS * 3600e3).toISOString();
    const { count } = await db.from("messages").select("id", { count: "exact", head: true }).eq("viewer_id", v.id).in("channel", ["email", "sms"]).neq("status", "skipped").gte("created_at", since);
    if ((count || 0) > 0) return;
    if (channel === "sms") { const { data: c } = await db.from("consents").select("granted").eq("viewer_id", v.id).order("at", { ascending: false }).limit(1); if (!c?.[0]?.granted) return; }
  }
  const { data: m } = await db.from("messages").insert({ slug: p.slug, viewer_id: v?.id || null, kind, channel, body }).select().single();
  if (!m) return;
  const to = channel === "sms" ? v?.phone : channel === "email" ? (p.contact_email || "") : "";
  if (AUTO_SEND && !test) return send(m, p, v);
  const link = (d: string) => `${env("FN_URL")}/approve?key=${m.approve_key}&do=${d}`;
  await slack(`${test ? "[TEST] " : ""}Draft ${channel} for ${p.company}${v ? " · " + v.name : ""} (${kind})${to ? " to " + to : ""}:\n>${body.replace(/\n/g, "\n>")}\nApprove: ${link("approve")}\nSkip: ${link("skip")}`);
}
async function send(m: any, p: any, v: any) {
  if (m.channel === "sms" && v?.phone) await sms(v.phone, m.body);
  if (m.channel === "email") await email(p.contact_email || p.rep_email, `${p.company} proposal`, m.body);
  if (m.channel === "slack") await slack(m.body);
  await db.from("messages").update({ status: "sent", sent_at: new Date().toISOString() }).eq("id", m.id);
}

/* ---------- scoring ---------- */
function summarize(evs: any[]) {
  const sec: Record<string, number> = {}; let active = 0, copies = 0, clicks = 0, backs = 0, pricingBacks = 0; const visits = new Set<number>(); const copied: string[] = []; const skims: Record<string, number> = {};
  for (const e of evs) {
    const d = e.data || {};
    if (e.type === "page_open") visits.add(d.visit || 1);
    if (e.type === "heartbeat" && d.active) active += 15;
    if (e.type === "section_view") sec[d.section] = (sec[d.section] || 0) + Math.round((d.ms || 0) / 1000);
    if (e.type === "copy") { copies++; copied.push(String(d.text || "").slice(0, 160)); }
    if (e.type === "click") clicks++;
    if (e.type === "skim") skims[d.section] = (skims[d.section] || 0) + 1;
    if (e.type === "scroll_back") { backs++; if (/option|pricing/.test(d.to || "")) pricingBacks++; }
  }
  const pricingSec = Object.entries(sec).filter(([k]) => /option|pricing/.test(k)).reduce((a, [, s]) => a + s, 0);
  return { sec, active, copies, clicks, backs, pricingBacks, visits: visits.size || 0, copied, skims, pricingSec };
}
function heat(s: ReturnType<typeof summarize>, forwards: number) {
  const n = Math.max(0, s.visits - 1) * HEAT.perVisit + Math.min(s.active / 60, HEAT.maxActiveMinutes) * HEAT.perActiveMinute
    + (s.pricingSec / 60) * HEAT.pricingMinute + s.pricingBacks * HEAT.pricingScrollBack + s.copies * HEAT.copy + s.clicks * HEAT.ctaClick + forwards * HEAT.forward;
  return Math.min(100, Math.round(n));
}

/* ---------- page analytics (Lumis Wrapped) ---------- */
const clientIp = (req: Request) => (req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "").split(",")[0].trim();
async function geo(ip: string, req: Request) {
  const out = { city: "", region: "", country: req.headers.get("cf-ipcountry") || req.headers.get("x-country") || "" };
  if (ip && env("IPINFO_TOKEN")) {
    const r = await fetch(`https://ipinfo.io/${encodeURIComponent(ip)}?token=${env("IPINFO_TOKEN")}`).catch(() => null);
    const j = r && r.ok ? await r.json().catch(() => ({})) : {};
    out.city = j.city || ""; out.region = j.region || ""; out.country = j.country || out.country;
  }
  return out;
}
const WT_TYPES = new Set(["open", "tick", "away", "back", "blur", "focus", "reach", "sec", "gate_view", "click", "copy", "shot", "share", "share_open", "share_done", "share_cancel", "unlock", "partner", "leave"]);

/* ---------- Wrapped PDF master (Storage bucket PDF_BUCKET: lumis-2026-wrapped.pdf + manifest.json) ---------- */
let pdfCache: { bytes: Uint8Array; manifest: any; at: number } | null = null;
async function pdfMaster() {
  if (pdfCache && Date.now() - pdfCache.at < 10 * 60e3) return pdfCache;
  const bucket = env("PDF_BUCKET") || "wrapped";
  const [p, m] = await Promise.all([db.storage.from(bucket).download("lumis-2026-wrapped.pdf"), db.storage.from(bucket).download("manifest.json")]);
  if (p.error || m.error || !p.data || !m.data) return null;
  pdfCache = { bytes: new Uint8Array(await p.data.arrayBuffer()), manifest: JSON.parse(await m.data.text()), at: Date.now() };
  return pdfCache;
}

/* ---------- routes ---------- */
Deno.serve(async (req) => {
  const url = new URL(req.url);
  const route = url.pathname.split("/").pop();
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
  try {
    if (route === "verify-start") {
      const { slug, phone } = await req.json(); const to = normPhone(phone || "");
      const { data: p } = await db.from("proposals").select("slug").eq("slug", slug).single();
      if (!p) return json(req, { error: "Proposal not found." }, 404);
      const since = new Date(Date.now() - 10 * 60e3).toISOString();
      const { count } = await db.from("code_requests").select("phone", { count: "exact", head: true }).eq("phone", to).gte("at", since);
      if ((count || 0) >= 3) return json(req, { error: "Too many codes. Try again in 10 minutes." }, 429);
      await db.from("code_requests").insert({ phone: to });
      const r = await twilio("Verifications", { To: to, Channel: "sms" });
      return r.ok ? json(req, { ok: true }) : json(req, { error: "We could not text that number." }, 400);
    }

    if (route === "verify-check") {
      const b = await req.json(); const to = normPhone(b.phone || "");
      const r = await twilio("VerificationCheck", { To: to, Code: String(b.code || "") });
      const j = await r.json().catch(() => ({}));
      if (j.status !== "approved") return json(req, { error: "That code did not work. Check it and try again." }, 400);
      const { data: p } = await db.from("proposals").select("*").eq("slug", b.slug).single();
      const { data: others } = await db.from("viewers").select("id,phone").eq("slug", b.slug);
      const forwarded = (others || []).some((o) => o.phone !== to);
      const { data: v } = await db.from("viewers").upsert({ slug: b.slug, phone: to, name: String(b.name || "").slice(0, 120), token: token(), is_forward: forwarded, is_test: !!b.test }, { onConflict: "slug,phone" }).select().single();
      await db.from("consents").insert({ viewer_id: v.id, phone: to, wording: String(b.consentText || ""), granted: !!b.consent });
      if (b.device) await db.from("devices").upsert({ id: b.device, slug: b.slug, viewer_id: v.id, last_seen: new Date().toISOString() }, { onConflict: "id,slug" });
      if (forwarded && !(others || []).some((o) => o.phone === to)) {
        await db.from("events").insert({ slug: b.slug, viewer_id: v.id, device_id: b.device, type: "forwarded", data: { name: v.name }, is_test: !!b.test });
        await slack(`${b.test ? "[TEST] " : ""}${p.company}: the proposal was forwarded. New viewer ${v.name}, ${to}.`);
        await draft(p, v, "forwarded", "sms", `Hi ${v.name.split(" ")[0]}, this is ${p.rep_name} at Local AI Registry. Glad the ${p.company} proposal reached you. Happy to walk you through it whenever works.`, !!b.test);
      }
      return json(req, { token: v.token });
    }

    if (route === "events") {
      const b = JSON.parse(await req.text());
      const { data: p } = await db.from("proposals").select("*").eq("slug", b.slug).single();
      if (!p) return json(req, { error: "unknown" }, 404);
      let v: any = null;
      if (b.viewer) { const r = await db.from("viewers").select("*").eq("token", b.viewer).eq("slug", b.slug).single(); v = r.data; }
      if (p.gate && !v) return json(req, { error: "not verified" }, 401);
      const city = req.headers.get("cf-ipcity") || req.headers.get("x-vercel-ip-city") || "";
      const region = req.headers.get("cf-region") || "";
      const evs = (b.events || []).slice(0, 60).map((e: any) => ({ slug: b.slug, viewer_id: v?.id || null, device_id: String(b.device || "").slice(0, 64), type: String(e.type).slice(0, 32), data: e.data || {}, at: e.t, is_test: !!b.test || !!v?.is_test }));
      if (evs.length) await db.from("events").insert(evs);
      const open = evs.find((e: any) => e.type === "page_open");
      if (open) {
        await db.from("devices").upsert({ id: open.device_id, slug: b.slug, viewer_id: v?.id || null, kind: open.data.device, os: open.data.os, browser: open.data.browser, city, region, last_seen: new Date().toISOString() }, { onConflict: "id,slug" });
        const replay = env("POSTHOG_PROJECT_URL") ? `\nReplay: ${env("POSTHOG_PROJECT_URL")}/replay/recent?filters=proposal%3D${b.slug}` : "";
        await slack(`${open.is_test ? "[TEST] " : ""}${p.company} opened the proposal (${open.data.device || "device"}, visit #${open.data.visit || 1}${city ? ", " + city : ""})${v ? " · " + v.name : ""}${replay}`);
      }
      return json(req, { ok: true });
    }

    if (route === "proposal") {
      const { data: p } = await db.from("proposals").select("*").eq("slug", url.searchParams.get("slug")).single();
      if (!p) return json(req, { error: "unknown" }, 404);
      const now = new Date();
      for (const [f, at] of [["offer", p.offer_at], ["excl", p.excl_at]] as const) {
        if (at && new Date(at) <= now && !p[f + "_expired"]) await db.from("proposals").update({ [f + "_expired"]: true }).eq("slug", p.slug);
      }
      const dl: Record<string, unknown> = {};
      if (p.offer_at) dl.offer = { at: p.offer_at, text: p.offer_text, expired: new Date(p.offer_at) <= now };
      if (p.excl_at) dl.exclusivity = { at: p.excl_at, text: p.excl_text, expired: new Date(p.excl_at) <= now };
      return json(req, { now: now.toISOString(), deadlines: dl });
    }

    if (route === "dashboard") {
      if (!env("DASH_KEY") || req.headers.get("x-dash-key") !== env("DASH_KEY")) return json(req, { error: "Wrong passcode." }, 401);
      const slug = url.searchParams.get("slug");
      const q = slug ? db.from("proposals").select("*").eq("slug", slug) : db.from("proposals").select("*").order("created_at", { ascending: false });
      const { data: ps } = await q;
      const out = [];
      for (const p of ps || []) {
        const { data: vs } = await db.from("viewers").select("id,name,phone,is_forward,is_test,created_at").eq("slug", p.slug);
        const { data: evs } = await db.from("events").select("type,data,at,viewer_id,device_id,is_test").eq("slug", p.slug).order("at", { ascending: false }).limit(5000);
        const { data: devs } = await db.from("devices").select("*").eq("slug", p.slug);
        const { data: msgs } = await db.from("messages").select("id,kind,channel,body,status,created_at,approve_key,viewer_id").eq("slug", p.slug).order("created_at", { ascending: false }).limit(50);
        const forwards = (vs || []).filter((v) => v.is_forward).length;
        const all = summarize(evs || []);
        const viewers = (vs || []).map((v) => { const s = summarize((evs || []).filter((e) => e.viewer_id === v.id)); return { ...v, ...s, heat: heat(s, 0), last: (evs || []).find((e) => e.viewer_id === v.id)?.at || null }; });
        out.push({ proposal: p, heat: heat(all, forwards), totals: { ...all, forwards }, viewers, devices: devs, recent: (evs || []).filter((e) => e.type !== "heartbeat").slice(0, 150), messages: msgs });
      }
      return json(req, { now: new Date().toISOString(), proposals: out });
    }

    if (route === "approve") {
      const key = url.searchParams.get("key"), act = url.searchParams.get("do");
      const { data: m } = await db.from("messages").select("*").eq("approve_key", key).single();
      if (!m || m.status !== "draft") return new Response("This draft was already handled.", { headers: { "content-type": "text/plain" } });
      if (act === "skip") { await db.from("messages").update({ status: "skipped" }).eq("id", m.id); return new Response("Skipped.", { headers: { "content-type": "text/plain" } }); }
      const { data: p } = await db.from("proposals").select("*").eq("slug", m.slug).single();
      const { data: v } = m.viewer_id ? await db.from("viewers").select("*").eq("id", m.viewer_id).single() : { data: null };
      if (v?.is_test) { await email(p.rep_email, `[TEST] ${m.kind}`, m.body); await db.from("messages").update({ status: "sent" }).eq("id", m.id); return new Response("Test mode: sent to the rep only.", { headers: { "content-type": "text/plain" } }); }
      await send(m, p, v);
      return new Response("Approved and sent.", { headers: { "content-type": "text/plain" } });
    }

    if (route === "lead") {
      const b = JSON.parse((await req.text()) || "{}");
      if (b.website) return json(req, { ok: true });                       // bot trap
      const s = (k: string, n = 200) => String(b[k] ?? "").trim().slice(0, n);
      const em = s("email").toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return json(req, { error: "That email doesn’t look right." }, 400);
      const since = new Date(Date.now() - 10 * 60e3).toISOString();
      const { count } = await db.from("leads").select("id", { count: "exact", head: true }).eq("email", em).gte("at", since);
      if ((count || 0) >= 5) return json(req, { ok: true });               // quietly drop repeats
      const kind = b.kind === "partner" ? "partner" : "reader";
      const row = { kind, page: s("page", 60), email: em, first_name: s("first_name", 80), last_name: s("last_name", 80), business: s("business", 160),
        who: s("who", 80), volume: s("volume", 40), note: s("note", 2000), url: s("url", 500), referrer: s("referrer", 500),
        utm: b.utm && typeof b.utm === "object" ? b.utm : {} };
      await db.from("leads").insert(row);
      const name = [row.first_name, row.last_name].filter(Boolean).join(" ") || em;
      const utm = Object.entries(row.utm).map(([k, v]) => `${k}=${v}`).join(", ");
      const lines = [`Name: ${name}`, `Business: ${row.business || "—"}`, `Email: ${em}`,
        ...(kind === "partner" ? [`Works with: ${row.who || "—"}`, `Intros in 2027: ${row.volume || "—"}`, `Note: ${row.note || "—"}`] : []),
        "", `Page: ${row.url || row.page}`, `Came from: ${row.referrer || "direct"}${utm ? ` (${utm})` : ""}`, `At: ${new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} PT`];
      const subject = kind === "partner" ? `Referral partner interest: ${name}${row.business ? ", " + row.business : ""}` : `Wrapped unlock: ${name}${row.business ? ", " + row.business : ""}`;
      await email(env("LEADS_TO") || "hello@lumiscognition.com", subject, lines.join("\n") + "\n\nReply to this email to write back to them.", em);
      if (kind === "partner") await slack(`New referral partner interest: ${name}${row.business ? " (" + row.business + ")" : ""}, ${em}. Works with ${row.who || "?"}, ${row.volume || "?"} intros.`);
      else await slack(`New Wrapped reader: ${name}${row.business ? " (" + row.business + ")" : ""}, ${em}. Came from ${row.referrer || "direct"}${utm ? ` (${utm})` : ""}.`);
      return json(req, { ok: true });
    }

    if (route === "pdf") {
      const b = JSON.parse((await req.text()) || "{}");
      const em = String(b.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return json(req, { error: "Unlock the report first." }, 403);
      // only people who came through the gate get a copy
      const { data: lead } = await db.from("leads").select("id,first_name,last_name,business,email").eq("email", em).order("at", { ascending: false }).limit(1).maybeSingle();
      if (!lead) return json(req, { error: "Unlock the report first." }, 403);
      const hour = new Date(Date.now() - 3600e3).toISOString();
      const { count } = await db.from("pdf_downloads").select("copy", { count: "exact", head: true }).eq("email", em).gte("at", hour);
      if ((count || 0) >= 10) return json(req, { error: "Too many downloads. Try again in an hour." }, 429);
      const master = await pdfMaster();
      if (!master) return json(req, { error: "PDF not ready." }, 503);
      const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", rnd = crypto.getRandomValues(new Uint8Array(6));
      const copy = "LW-" + Array.from(rnd, (n) => A[n % A.length]).join("");
      const vid = String(b.vid || "").replace(/[^\w-]/g, "").slice(0, 40);
      const name = [lead.first_name, lead.last_name].filter(Boolean).join(" ") || em;
      const out = await stampPdf(master.bytes, master.manifest, { copy, ref: vid || copy, name, business: lead.business || "", email: em, date: new Date().toISOString().slice(0, 10) },
        { PDFLib: { PDFDocument, StandardFonts, PDFName, PDFString, PDFDict, PDFArray, rgb }, qrcode, visibleName: env("PDF_SHOW_NAME") === "1", linkBase: env("PDF_LINK_BASE") || undefined });
      await db.from("pdf_downloads").insert({ copy, lead_id: lead.id, email: em, vid, sid: String(b.sid || "").slice(0, 40), page: String(b.page || "").slice(0, 60), ip: clientIp(req), ua: (req.headers.get("user-agent") || "").slice(0, 300) });
      return new Response(out, { headers: { "content-type": "application/pdf", "content-disposition": 'attachment; filename="Lumis-2026-Wrapped.pdf"', "x-copy": copy, ...cors(req) } });
    }

    if (route === "wt") {
      const b = JSON.parse((await req.text()) || "{}");
      const vid = String(b.vid || "").slice(0, 40), sid = String(b.sid || "").slice(0, 40);
      if (!vid || !sid || !Array.isArray(b.events)) return json(req, { error: "bad" }, 400);
      const ip = clientIp(req);
      if (b.meta || Number(b.seq) === 0) {
        const m = b.meta || {}; const g = await geo(ip, req);
        await db.from("wt_sessions").upsert({ sid, vid, page: String(b.page || "").slice(0, 60), ip, city: g.city, region: g.region, country: g.country,
          tz: String(m.tz || "").slice(0, 60), ua: String(m.ua || "").slice(0, 400), lang: String(m.lang || "").slice(0, 20), screen: String(m.screen || "").slice(0, 20),
          vp: String(m.vp || "").slice(0, 20), touch: !!m.touch, url: String(m.url || "").slice(0, 500), referrer: String(m.referrer || "").slice(0, 500),
          utm: m.utm && typeof m.utm === "object" ? m.utm : {}, ref_by: String(m.ref_by || "").slice(0, 40) }, { onConflict: "sid", ignoreDuplicates: true });
      }
      const who = b.who && typeof b.who === "object" ? b.who : null;
      const signup = b.events.find((e: any) => e && (e.t === "unlock" || e.t === "partner") && e.d && e.d.email);
      const w = signup ? signup.d : who;
      if (w && w.email) {
        await db.from("wt_visitors").upsert({ vid, email: String(w.email).toLowerCase().slice(0, 200), first_name: String(w.first_name || "").slice(0, 80),
          last_name: String(w.last_name || "").slice(0, 80), business: String(w.business || "").slice(0, 160), updated_at: new Date().toISOString() }, { onConflict: "vid" });
      }
      const rows = b.events.slice(0, 200).filter((e: any) => e && WT_TYPES.has(e.t)).map((e: any) => ({ sid, vid, type: e.t, ms: Math.max(0, Math.round(Number(e.ms) || 0)),
        data: JSON.parse(JSON.stringify(e.d || {}).slice(0, 2000) || "{}") }));
      if (rows.length) await db.from("wt_events").insert(rows);
      return json(req, { ok: true });
    }

    if (route === "wdash") {
      if (!env("DASH_KEY") || req.headers.get("x-dash-key") !== env("DASH_KEY")) return json(req, { error: "Wrong passcode." }, 401);
      const days = Math.min(365, Math.max(1, Number(url.searchParams.get("days")) || 30));
      const page = url.searchParams.get("page") || "wrapped-2026";
      const since = new Date(Date.now() - days * 864e5).toISOString();
      const { data: sessions } = await db.from("wt_sessions").select("*").eq("page", page).gte("at", since).order("at", { ascending: true }).limit(20000);
      const sids = (sessions || []).map((x) => x.sid);
      const events: any[] = [];
      for (let i = 0; i < sids.length; i += 200) {
        const { data } = await db.from("wt_events").select("sid,vid,type,ms,data,at").in("sid", sids.slice(i, i + 200)).order("at", { ascending: true }).limit(50000);
        events.push(...(data || []));
      }
      const vids = [...new Set((sessions || []).map((x) => x.vid))];
      const visitors: any[] = [];
      for (let i = 0; i < vids.length; i += 200) { const { data } = await db.from("wt_visitors").select("*").in("vid", vids.slice(i, i + 200)); visitors.push(...(data || [])); }
      const { data: pdfs } = await db.from("pdf_downloads").select("copy,email,vid,sid,at").gte("at", since).order("at", { ascending: true }).limit(5000);
      return json(req, { page, days, sessions: sessions || [], events, visitors, pdfs: pdfs || [] });
    }

    if (route && route.startsWith("ob-")) { const r = await onboard(route, req, url, json); if (r) return r; }

    if (route === "cron") {
      if (!env("CRON_KEY") || req.headers.get("x-cron-key") !== env("CRON_KEY")) return json(req, { error: "no" }, 401);
      await runCron();
      return json(req, { ok: true });
    }
    return json(req, { error: "not found" }, 404);
  } catch (e) {
    return json(req, { error: String((e as Error).message || e) }, 500);
  }
});

/* ---------- automations, every 10 minutes ---------- */
async function once(slug: string, viewerId: string | null, kind: string, sinceHours = 24 * 365) {
  const since = new Date(Date.now() - sinceHours * 3600e3).toISOString();
  let q = db.from("messages").select("id", { count: "exact", head: true }).eq("slug", slug).eq("kind", kind).gte("created_at", since);
  q = viewerId ? q.eq("viewer_id", viewerId) : q.is("viewer_id", null);
  const { count } = await q; return (count || 0) === 0;
}
async function runCron() {
  const now = Date.now();
  const { data: ps } = await db.from("proposals").select("*").eq("status", "open");
  for (const p of ps || []) {
    const { data: vs } = await db.from("viewers").select("*").eq("slug", p.slug);
    const { data: evs } = await db.from("events").select("type,data,at,viewer_id,is_test").eq("slug", p.slug).order("at", { ascending: true }).limit(10000);
    const opened = (evs || []).some((e) => e.type === "page_open" && !e.is_test);
    const age = (now - new Date(p.sent_at).getTime()) / 3600e3;
    if (!opened && age >= 24 && await once(p.slug, null, "nudge_24h"))
      await draft(p, null, "nudge_24h", "email", `Hi ${(p.contact_name || "there").split(" ")[0]}, just making sure the proposal reached you. It's here when you have a minute:\nproposals.localairegistry.com/${p.slug}/\n${p.rep_name}`);
    if (!opened && age >= 72 && await once(p.slug, null, "call_72h"))
      await slack(`Call ${p.contact_name || p.company} today. The ${p.company} proposal hasn't been opened in 3 days.`), await db.from("messages").insert({ slug: p.slug, kind: "call_72h", channel: "slack", body: "escalated", status: "sent" });
    for (const [f, at] of [["offer", p.offer_at], ["exclusivity", p.excl_at]] as const) {
      if (!at) continue; const left = (new Date(at).getTime() - now) / 3600e3;
      if (left > 0 && left <= 24 && await once(p.slug, null, "deadline_24h_" + f))
        await draft(p, null, "deadline_24h_" + f, "email", `Hi ${(p.contact_name || "there").split(" ")[0]}, a quick heads-up: ${f === "offer" ? p.offer_text : p.excl_text} ends tomorrow. Happy to answer anything before then.\n${p.rep_name}`);
    }
    for (const v of vs || []) {
      const mine = (evs || []).filter((e) => e.viewer_id === v.id);
      if (!mine.length) continue;
      const lastAt = new Date(mine[mine.length - 1].at).getTime();
      const s = summarize(mine); const h = heat(s, v.is_forward ? 1 : 0);
      // hot lead
      if ((h >= HOT.score || s.visits >= HOT.visits || s.pricingBacks > 0) && await once(p.slug, v.id, "hot", 24)) {
        await db.from("messages").insert({ slug: p.slug, viewer_id: v.id, kind: "hot", channel: "slack", body: "alert", status: "sent" });
        await slack(`${v.is_test ? "[TEST] " : ""}Call now: ${v.name} at ${p.company} (heat ${h}, ${s.visits} visits${s.pricingBacks ? ", went back to pricing" : ""}). ${v.phone}`);
      }
      // visit ended: recap to rep, then paused-section follow-up
      if (now - lastAt >= VISIT_IDLE_MIN * 60e3 && now - lastAt < 6 * 3600e3) {
        const visitKey = "visit_recap_" + new Date(lastAt).toISOString().slice(0, 16);
        if (await once(p.slug, v.id, visitKey)) {
          const ranked = Object.entries(s.sec).sort((a, b) => b[1] - a[1]).map(([k, sec]) => `  ${k}: ${Math.round(sec / 6) / 10} min`).join("\n");
          const body = `${v.name} (${p.company})\nActive reading: ${Math.round(s.active / 60)} min over ${s.visits} visit(s). Heat ${h}.\nTime per section:\n${ranked || "  none"}\nSkimmed: ${Object.keys(s.skims).join(", ") || "none"}\nScroll-backs: ${s.backs}\nCopied: ${s.copied.map((c) => `"${c}"`).join("; ") || "nothing"}\nClicks: ${s.clicks}`;
          await db.from("messages").insert({ slug: p.slug, viewer_id: v.id, kind: visitKey, channel: "email", body, status: "sent", sent_at: new Date().toISOString() });
          await email(p.rep_email, `${v.is_test ? "[TEST] " : ""}${p.company}: visit recap`, body);
          const lastSec = [...mine].reverse().find((e) => e.type === "section_view");
          const secName = lastSec?.data?.section; const secTime = s.sec[secName] || 0;
          if (secName && secTime >= PAUSE_SECONDS && FAQ[secName] && await once(p.slug, v.id, "paused_" + secName)) {
            const first = (v.name || "there").split(" ")[0];
            await draft(p, v, "paused_" + secName, "sms", `Hi ${first}, ${p.rep_name} here. ${FAQ[secName]} Want to talk it through?`, v.is_test);
          }
        }
      }
    }
  }
  // daily digest at 8am Pacific
  const pt = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
  if (pt.getHours() === 8 && pt.getMinutes() < 10) {
    const lines: string[] = []; const reps = new Set<string>(["steve@localairegistry.com"]);
    for (const p of ps || []) {
      const { data: evs } = await db.from("events").select("type,data,at,viewer_id").eq("slug", p.slug).eq("is_test", false).order("at", { ascending: false }).limit(5000);
      const { count: fw } = await db.from("viewers").select("id", { count: "exact", head: true }).eq("slug", p.slug).eq("is_forward", true);
      const s = summarize(evs || []); const last = evs?.[0]?.at;
      const days = p.offer_at ? Math.ceil((new Date(p.offer_at).getTime() - now) / 864e5) : null;
      lines.push(`${p.company}: heat ${heat(s, fw || 0)}, last activity ${last ? new Date(last).toLocaleString("en-US", { timeZone: "America/Los_Angeles" }) : "never opened"}${days !== null ? `, ${days} days until the deadline` : ""}`);
      if (p.rep_email) reps.add(p.rep_email);
    }
    if (lines.length && await once("digest", null, "digest_" + pt.toDateString(), 30)) {
      for (const r of reps) await email(r, "Open proposals, today", lines.join("\n"));
    }
  }
}
