// Team onboarding routes (/ob-*) for the lair function. Imported by index.ts.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
const env = (k: string) => Deno.env.get(k) || "";
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
type JsonFn = (req: Request, b: unknown, s?: number) => Response;
let json: JsonFn;
const normPhone = (p: string) => { const d = p.replace(/\D/g, ""); return d.length === 10 ? "+1" + d : d.length === 11 && d[0] === "1" ? "+" + d : "+" + d; };
const token = () => crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
const clientIp = (req: Request) => (req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "").split(",")[0].trim();
async function slack(text: string) {
  if (!env("SLACK_WEBHOOK")) return;
  await fetch(env("SLACK_WEBHOOK"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) }).catch(() => {});
}
async function geo(ip: string, req: Request) {
  const out = { city: "", region: "", country: req.headers.get("cf-ipcountry") || req.headers.get("x-country") || "" };
  if (ip && env("IPINFO_TOKEN")) {
    const r = await fetch(`https://ipinfo.io/${encodeURIComponent(ip)}?token=${env("IPINFO_TOKEN")}`).catch(() => null);
    const j = r && r.ok ? await r.json().catch(() => ({})) : {};
    out.city = j.city || ""; out.region = j.region || ""; out.country = j.country || out.country;
  }
  return out;
}
// Deal terms: [key, label, unit, default, min, max]. Keep in step with upside-salary/terms.js.
const OB_TERMS: [string, string, string, string | number, number | null, number | null][] = [
  ["title", "Title", "text", "Practice Growth Partner", null, null],
  ["pct_lead", "Refers", "%", 5, 0, 5],
  ["pct_meet", "Closes with Aneesh or Steve, extra", "%", 5, 0, 5],
  ["pct_close", "Closes on their own, extra", "%", 5, 0, 5],
  ["pct_intro", "Tenured bonus", "%", 0, 0, 25],
  ["intro_months", "Tenured bonus months", "mo", 0, 0, 3],
  ["pct_lumis", "Lumis brand deals", "%", 0, 0, 10],
  ["lumis_months", "Lumis months counted", "mo", 12, 0, 12],
  ["reports_to", "Reports to", "text", "Aneesh Patel, Co-founder and Chief Executive Officer, Lumis Cognition", null, null],
  ["lead_days", "Lead credit days", "days", 60, 30, 60],
  ["dispute_days", "Dispute days", "days", 30, 10, 30],
  ["refund_days", "Clawback days", "days", 90, 0, 90],
  ["notice_days", "Notice days", "days", 30, 0, 30],
  ["cure_days", "Cure days", "days", 10, 0, 10],
  ["liab_months", "Liability months", "mo", 12, 0, 12],
];
function cleanTerms(t: any): Record<string, string | number> {
  const o: Record<string, string | number> = {}; t = t && typeof t === "object" ? t : {};
  for (const [k, , u, d, mn, mx] of OB_TERMS) {
    const v = t[k];
    if (u === "text") { o[k] = (typeof v === "string" && v.trim()) ? v.trim().slice(0, 140) : d; continue; }
    const n = Number(v);
    o[k] = v === undefined || v === null || v === "" || !isFinite(n) ? d : Math.min(mx as number, Math.max(mn as number, Math.round(n * 100) / 100));
  }
  return o;
}

export async function onboard(route: string, req: Request, url: URL, jsonFn: JsonFn) { json = jsonFn; return await obHandle(route, req, url); }

/* ---------- team onboarding (invites, tracking, e-sign) ----------
   Secrets: GOOGLE_CLIENT_ID (Sign in with Google), TEAM_DOMAINS (comma list of work domains allowed to sign in),
   OB_NOTIFY (comma list of team emails told when someone signs), OB_FROM (sender, on a Resend-verified domain),
   TEXTBEE_KEY + TEXTBEE_DEVICE (texts through your own Android phone) or TEXTBELT_KEY (paid per text). */
const OB_SITE = "https://salesops.localairegistry.com/join/";
const OB_CONSOLE = "https://salesops.localairegistry.com/";
const OB_DOMAINS = () => (env("TEAM_DOMAINS") || "localairegistry.com,lumiscognition.com").split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
const OB_TEAM = () => env("OB_NOTIFY").split(",").map((d) => d.trim()).filter(Boolean);
const OB_FROM = () => env("OB_FROM") || env("MAIL_FROM");
const esc = (s: string) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const firstName = (n: string) => String(n || "").trim().split(/\s+/)[0] || "there";
async function mailHtml(to: string | string[], subject: string, html: string, text: string, replyTo = "") {
  if (!env("RESEND_KEY") || !to || (Array.isArray(to) && !to.length)) return false;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + env("RESEND_KEY"), "content-type": "application/json" },
    body: JSON.stringify({ from: OB_FROM(), to, subject, html, text, ...(replyTo ? { reply_to: replyTo } : {}) }) }).catch(() => null);
  return !!r && r.ok;
}
function obMail(title: string, bodyHtml: string, cta?: { href: string; label: string }, opts: { eyebrow?: string; lead?: string; after?: string } = {}) {
  // Matches the onboarding site: white card, real logo lockups, coral-dot eyebrow, two-tone Hanken headline, pill button.
  const F = "'Hanken Grotesk',Arial,Helvetica,sans-serif", E = "'Bricolage Grotesque',Arial,Helvetica,sans-serif";
  const btn = cta ? `<tr><td align="center" style="padding:26px 0 6px"><a href="${cta.href}" style="display:inline-block;background:#1F4FE0;color:#ffffff;text-decoration:none;font:700 16px/1 ${F};padding:17px 30px;border-radius:999px">${esc(cta.label)}</a></td></tr>` : "";
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700&family=Hanken+Grotesk:wght@400;600;700&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:#F4F1EA"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F1EA"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" align="center" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;margin:0 auto;background:#ffffff;border-radius:22px;border:1px solid #E4DCCB">
<tr><td style="padding:6px 6px 0"><img src="https://salesops.localairegistry.com/email-header.png" width="548" alt="Lumis Cognition and Local AI Registry" style="display:block;width:100%;max-width:548px;height:auto;border:0;border-radius:18px 18px 0 0"></td></tr>
<tr><td style="padding:0 32px"><div style="height:1px;background:#EFE9DD;line-height:1px;font-size:1px">&nbsp;</div></td></tr>
<tr><td align="center" style="padding:34px 32px 6px;text-align:center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${opts.eyebrow ? `<tr><td align="center" style="font:700 12px/1 ${E};letter-spacing:2.4px;text-transform:uppercase;color:#1F4FE0;padding-bottom:16px"><span style="color:#FF5A3C;font-size:14px">&#9679;</span>&nbsp; ${esc(opts.eyebrow)}</td></tr>` : ""}
<tr><td align="center" style="font:400 30px/1.2 ${F};color:#0B1A2E;letter-spacing:-.4px;padding-bottom:18px">${opts.lead ? `<span style="color:#8C94A3">${opts.lead}</span> ` : ""}${title}</td></tr>
<tr><td align="center" style="font:400 17px/1.6 ${F};color:#46526A">${bodyHtml}</td></tr>${btn}
${opts.after ? `<tr><td style="padding:26px 0 0">${opts.after}</td></tr>` : ""}</table></td></tr>
<tr><td align="center" style="padding:30px 32px 30px;font:400 12px/1.7 ${F};color:#8C94A3;text-align:center">Lumis Cognition and Local AI Registry<br>9891 Irvine Center Drive, Irvine, CA 92618<br>Front desk (213) 928-2348</td></tr>
</table></td></tr></table></body></html>`;
}
const obLink = (t: string) => `${OB_SITE}?t=${t}`;
const OB_CONTACT = () => env("OB_SMS_NAME") || "Marcus Hale, Local AI Registry";
// Blooio only allows plain text until the person replies, so the first text has no link or card.
// Blooio allows only plain text until the person replies, so the hello asks a real question. Any reply unlocks the link and card.
const obSms = (inv: any) => `Hey ${firstName(inv.name)}, Marcus here from Local AI Registry and Lumis Cognition. ${inv.invited_by_name ? inv.invited_by_name.trim() + " just" : "We just"} sent your onboarding package to your email. Welcome aboard!\n\nI'm your sales support, so text me anytime you have a question. Did the email come through okay?`;
// One follow-up after they reply: the link, who Marcus is, and his card attached.
const obLinkSms = (inv: any) => `Thanks ${firstName(inv.name)}! Here's your package so it's handy on your phone: ${obLink(inv.token)}\n\nI'm your day-to-day person for anything: how it works, what to say to someone, your leads and commission, sales aids for a prospect. I'm around 9 to 5 Pacific, Monday to Friday. My card's attached so you can save me.`;
const obCongratsSms = (inv: any) => `Congrats ${firstName(inv.name)}, you're officially in! Look out for Bridgette (sales training) and Eric (payments, setup and access). They'll be in touch soon.`;
async function obSendInvite(inv: any) {
  const f = esc(firstName(inv.name)), by = esc(inv.invited_by_name || "The team");
  const F = "'Hanken Grotesk',Arial,Helvetica,sans-serif";
  const row = (n: string, t: string) => `<tr><td width="34" valign="top" style="padding:7px 0"><span style="display:inline-block;width:24px;height:24px;border-radius:50%;background:#1F4FE0;color:#fff;font:700 12px/24px ${F};text-align:center">${n}</span></td><td align="left" style="padding:7px 0;font:400 15px/1.5 ${F};color:#0B1A2E;text-align:left">${t}</td></tr>`;
  const inside = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F1EA;border-radius:16px;text-align:left"><tr><td align="left" style="padding:20px 22px;text-align:left"><div style="font:700 13px/1 ${F};color:#0B1A2E;padding-bottom:8px;text-align:left">What's inside</div><table role="presentation" align="left" cellpadding="0" cellspacing="0" border="0" style="text-align:left">${row("1", "Who we are and why it works")}${row("2", "How you get paid")}${row("3", "How to talk about what we do")}${row("4", "Your agreement, ready to sign")}</table></td></tr></table>
<p style="margin:20px 0 0;font:400 14px/1.6 ${F};color:#46526A;text-align:center">Marcus Hale, your dedicated sales support, will text you to say hi. Save his number so you always know it's him.</p>`;
  const html = obMail(`This is the beginning of the rest of your life.`,
    `${by} put together a custom onboarding package just for you. Take it at your own pace. Everything is in one place.`,
    { href: obLink(inv.token), label: "Open your package" }, { eyebrow: "Your onboarding package", lead: `Welcome, ${f}.`, after: inside });
  const text = `Welcome, ${firstName(inv.name)}. This is the beginning of the rest of your life.\n\n${inv.invited_by_name || "The team"} put together a custom onboarding package just for you: who we are, how you get paid, how to talk about what we do, and your agreement.\n\n${obLink(inv.token).replace("https://", "")}\n\nLocal AI Registry and Lumis Cognition`;
  return await mailHtml(inv.email, `${firstName(inv.name)}, your onboarding package is ready`, html, text, inv.invited_by_email || "");
}

/* Texts: TextBee (your own Android phone as the gateway, 300 free a month) or Textbelt (pay per text). Whichever key is set. */
async function smsSend(to: string, body: string, card = false, tries = 1): Promise<boolean> {
  if (!to) return false;
  if (env("BLOOIO_KEY")) {
    // iMessage (blue bubble) via Blooio; one idempotency key per recipient + text so retries don't double-send.
    const idem = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(to + "|" + body)))).slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
    const r = await fetch(`https://api.blooio.com/v2/api/chats/${encodeURIComponent(to)}/messages`, { method: "POST",
      headers: { authorization: `Bearer ${env("BLOOIO_KEY")}`, "content-type": "application/json", "idempotency-key": "ob-" + idem },
      body: JSON.stringify(card && env("OB_SMS_NUMBER") ? { text: body, attachments: [{ url: "https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-vcard", name: "Local AI Registry.vcf" }] } : { text: body }) }).catch(() => null);
    if (r && r.ok) return true;
    const err = r ? (await r.text().catch(() => "")).slice(0, 300) : "no response";
    console.log("blooio send failed", r?.status, err);
    // Right after their first reply Blooio can still treat the chat as new for a few seconds. Wait and try again.
    if (tries > 1 && /conversation_content_restricted/.test(err)) { await new Promise((ok) => setTimeout(ok, 4000)); return await smsSend(to, body, card, tries - 1); }
  }
  if (env("TEXTBEE_KEY") && env("TEXTBEE_DEVICE")) {
    const r = await fetch(`https://api.textbee.dev/api/v1/gateway/devices/${env("TEXTBEE_DEVICE")}/send-sms`, { method: "POST",
      headers: { "x-api-key": env("TEXTBEE_KEY"), "content-type": "application/json" }, body: JSON.stringify({ recipients: [to], message: body }) }).catch(() => null);
    return !!r && r.ok;
  }
  if (env("TEXTBELT_KEY")) {
    const r = await fetch("https://textbelt.com/text", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ phone: to, message: body, key: env("TEXTBELT_KEY") }) }).catch(() => null);
    const j = r && r.ok ? await r.json().catch(() => ({})) : {};
    return !!j.success;
  }
  return false;
}
const obHookKey = async () => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ob-hook|" + env("BLOOIO_KEY"))))).slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("");
async function obText(inv: any, body: string, card = false, tries = 1) {
  const ok = await smsSend(inv.phone, body, card, tries);
  await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: ok ? "sms_out" : "sms_fail", ms: 0, data: { text: body.slice(0, 1500), card } });
  return ok;
}
const smsReady = () => !!(env("BLOOIO_KEY") || (env("TEXTBEE_KEY") && env("TEXTBEE_DEVICE")) || env("TEXTBELT_KEY"));
async function obSession(req: Request) {
  const t = req.headers.get("x-ob-session") || "";
  if (!t) return null;
  const { data } = await db.from("ob_sessions").select("*").eq("token", t).eq("pending", false).gt("expires_at", new Date().toISOString()).maybeSingle();
  return data;
}
async function obInvite(t: string) {
  if (!t || t.length < 20) return null;
  const { data } = await db.from("ob_invites").select("*").eq("token", t).eq("archived", false).maybeSingle();
  return data;
}
async function obOpened(inviteId: string) {
  const { data } = await db.from("ob_events").select("page,type,ms,data").eq("invite_id", inviteId).in("type", ["open", "tick", "outlink"]).limit(20000);
  const m: Record<string, number> = {};
  for (const e of data || []) {
    const pg = e.type === "outlink" ? String((e as any).data?.key || "") : e.page;
    if (!pg) continue;
    m[pg] = (m[pg] || 0) + (e.type === "tick" ? (e.ms || 0) : 0);
  }
  return m;
}
async function obHandle(route: string, req: Request, url: URL): Promise<Response | null> {
  if (route === "ob-config") return json(req, { google_client_id: env("GOOGLE_CLIENT_ID") || "" });

  if (route === "ob-auth") {
    const b = JSON.parse((await req.text()) || "{}");
    let em = "", name = "", picture = "";
    if (b.credential && env("GOOGLE_CLIENT_ID")) {
      const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(b.credential));
      const j = r.ok ? await r.json() : {};
      if (j.aud !== env("GOOGLE_CLIENT_ID") || String(j.email_verified) !== "true") return json(req, { error: "Google sign-in failed. Try again." }, 401);
      em = String(j.email).toLowerCase(); name = j.name || j.given_name || em; picture = j.picture || "";
    } else return json(req, { error: "Sign in with your Local AI Registry Google account." }, 401);
    if (!OB_DOMAINS().includes(em.split("@")[1] || "")) return json(req, { error: "This is for the Local AI Registry and Lumis team only. Use your work account." }, 403);
    const tok = token();
    await db.from("ob_sessions").insert({ token: tok, email: em, name, picture, expires_at: new Date(Date.now() + 30 * 864e5).toISOString() });
    return json(req, { session: tok, email: em, name, picture });
  }

  if (route === "ob-vcard") {
    // Contact card attached to the first text, so the number saves as us. Number comes from the OB_SMS_NUMBER secret.
    const [nm, org] = OB_CONTACT().split(/,\s*/);
    const parts = (nm || "").split(" ");
    const v: string[] = ["BEGIN:VCARD", "VERSION:3.0", `N:${parts.slice(1).join(" ")};${parts[0] || ""};;;`, `FN:${nm}`, `ORG:${org || "Local AI Registry"}`, "TITLE:Sales support",
      `TEL;TYPE=CELL,VOICE:${env("OB_SMS_NUMBER")}`, "URL:https://localairegistry.com"];
    // Optional photo: a public JPEG URL in the OB_SMS_PHOTO_URL secret, embedded so iPhones show it on the card.
    if (env("OB_SMS_PHOTO_URL")) {
      const pr = await fetch(env("OB_SMS_PHOTO_URL")).catch(() => null);
      if (pr && pr.ok) {
        const bytes = new Uint8Array(await pr.arrayBuffer());
        let bin = ""; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        const b64 = btoa(bin), lines = ["PHOTO;ENCODING=b;TYPE=JPEG:" + b64.slice(0, 60)];
        for (let i = 60; i < b64.length; i += 74) lines.push(" " + b64.slice(i, i + 74));
        v.push(...lines);
      }
    }
    v.push("END:VCARD", "");
    const vc = v.join("\r\n");
    return new Response(vc, { headers: { "content-type": "text/vcard; charset=utf-8", "content-disposition": 'attachment; filename="Local AI Registry.vcf"', "access-control-allow-origin": "*" } });
  }
  if (route === "ob-terms") return json(req, { fields: OB_TERMS });

  if (["ob-invite", "ob-list", "ob-detail", "ob-update", "ob-resend", "ob-hook-setup", "ob-delete", "ob-reply"].includes(route)) {
    const me = await obSession(req);
    if (!me) return json(req, { error: "Please sign in again." }, 401);
    if (route === "ob-invite") {
      const b = JSON.parse((await req.text()) || "{}");
      const s = (k: string, n = 160) => String(b[k] ?? "").trim().slice(0, n);
      const name = s("name", 120), em = s("email").toLowerCase(), phone = s("phone", 40);
      if (!name) return json(req, { error: "Add their name." }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return json(req, { error: "That email doesn't look right." }, 400);
      if (phone && !/^\+1\d{10}$/.test(normPhone(phone))) return json(req, { error: "Enter a 10-digit US mobile number." }, 400);
      const emp_type = b.emp_type === "W-2" ? "W-2" : "1099";
      const role = ["Sales rep", "Referral partner"].includes(b.role) ? b.role : "Sales rep";
      const row = { token: token().slice(0, 32), name, first_name: firstName(name), email: em, phone: phone ? normPhone(phone) : "", emp_type, role, invited_by_email: me.email, invited_by_name: me.name, notes: s("notes", 2000), terms: cleanTerms(b.terms) };
      const { data: inv, error } = await db.from("ob_invites").insert(row).select().single();
      if (error || !inv) return json(req, { error: "Could not save the invite." }, 500);
      const ok = await obSendInvite(inv);
      const texted = inv.phone ? await obText(inv, obSms(inv)) : false;
      await db.from("ob_invites").update({ email_sent: ok, sms_sent: texted }).eq("id", inv.id);
      await slack(`${me.name} invited ${name} (${role}, ${emp_type}) to onboarding.${ok ? " Welcome email sent." : " The email did not send."}${texted ? " Welcome text sent." : ""}`);
      return json(req, { invite: { ...inv, email_sent: ok, sms_sent: texted }, link: obLink(inv.token), sms: obSms(inv), sms_ready: smsReady() });
    }
    if (route === "ob-resend") {
      const b = JSON.parse((await req.text()) || "{}");
      const { data: inv } = await db.from("ob_invites").select("*").eq("id", b.id).single();
      if (!inv) return json(req, { error: "Not found." }, 404);
      const ok = await obSendInvite(inv);
      const { count: replied } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("type", "sms_in");
      const texted = b.text !== false && inv.phone ? await obText(inv, replied ? obLinkSms(inv) : obSms(inv), !!replied) : false;
      return json(req, { ok, texted, sms: obSms(inv), link: obLink(inv.token) });
    }
    if (route === "ob-reply") {
      // A teammate replies as Marcus from the console.
      const b = JSON.parse((await req.text()) || "{}");
      const text = String(b.text || "").trim().slice(0, 1500);
      if (!text) return json(req, { error: "Type a message." }, 400);
      const { data: inv } = await db.from("ob_invites").select("*").eq("id", b.id).single();
      if (!inv || !inv.phone) return json(req, { error: "No phone number for this person." }, 400);
      const ok = await obText(inv, text);
      return json(req, ok ? { ok: true } : { error: "Didn't send. Links only go through after they reply once." }, ok ? 200 : 502);
    }
    if (route === "ob-delete") {
      // Delete forever: only invites already canceled, and never a signed agreement.
      const b = JSON.parse((await req.text()) || "{}");
      const { data: inv } = await db.from("ob_invites").select("id,archived,signed_at,name").eq("id", b.id).single();
      if (!inv) return json(req, { error: "Not found." }, 404);
      if (!inv.archived) return json(req, { error: "Cancel the invite first." }, 409);
      if (inv.signed_at) return json(req, { error: "They signed, so the record is kept." }, 409);
      await db.from("ob_events").delete().eq("invite_id", inv.id);
      await db.from("ob_invites").delete().eq("id", inv.id);
      return json(req, { ok: true });
    }
    if (route === "ob-hook-setup") {
      // Registers the Blooio webhook (replies, delivered, read) using the key that lives only in Supabase.
      const r = await fetch("https://api.blooio.com/v4/webhooks", { method: "POST", headers: { authorization: `Bearer ${env("BLOOIO_KEY")}`, "content-type": "application/json" },
        body: JSON.stringify({ url: `${env("FN_URL") || "https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair"}/ob-hook?k=${await obHookKey()}` }) }).catch(() => null);
      const txt = r ? await r.text().catch(() => "") : "no response";
      return json(req, { ok: !!r && r.ok, status: r?.status || 0, detail: r && r.ok ? "registered" : txt.slice(0, 300) });
    }
    if (route === "ob-update") {
      const b = JSON.parse((await req.text()) || "{}");
      const up: Record<string, unknown> = {};
      if (typeof b.stage === "string") up.stage = b.stage.slice(0, 40);
      if (typeof b.notes === "string") up.notes = b.notes.slice(0, 4000);
      if (typeof b.archived === "boolean") up.archived = b.archived;
      if (b.emp_type === "W-2" || b.emp_type === "1099") up.emp_type = b.emp_type;
      if (["Sales rep", "Referral partner"].includes(b.role)) up.role = b.role;
      if (b.terms && typeof b.terms === "object") {
        const { data: cur } = await db.from("ob_invites").select("signed_at").eq("id", b.id).single();
        if (cur?.signed_at) return json(req, { error: "They already signed. Terms are locked." }, 409);
        up.terms = cleanTerms(b.terms);
      }
      await db.from("ob_invites").update(up).eq("id", b.id);
      return json(req, { ok: true });
    }
    if (route === "ob-list") {
      const { data: invs } = await db.from("ob_invites").select("*").order("sent_at", { ascending: false }).limit(500);
      const ids = (invs || []).map((i) => i.id);
      const evs: any[] = [];
      for (let i = 0; i < ids.length; i += 100) {
        const { data } = await db.from("ob_events").select("invite_id,page,type,ms,at,city,region,data").in("invite_id", ids.slice(i, i + 100)).limit(50000);
        evs.push(...(data || []));
      }
      const out = (invs || []).map((inv) => {
        const mine = evs.filter((e) => e.invite_id === inv.id);
        const pages: Record<string, { ms: number; opens: number; depth: number }> = {};
        let copies = 0, shots = 0, clicks = 0, aways = 0, city = "";
        for (const e of mine) {
          const pg = e.page || "?"; pages[pg] = pages[pg] || { ms: 0, opens: 0, depth: 0 };
          if (e.type === "open") { pages[pg].opens++; city = city || [e.city, e.region].filter(Boolean).join(", "); }
          if (e.type === "tick") pages[pg].ms += e.ms || 0;
          if (e.type === "depth") pages[pg].depth = Math.max(pages[pg].depth, Number(e.data?.pct) || 0);
          if (e.type === "copy") copies++; if (e.type === "shot") shots++; if (e.type === "click") clicks++; if (e.type === "away") aways++;
          if (e.type === "outlink") { const k = String(e.data?.key || ""); if (k) { pages[k] = pages[k] || { ms: 0, opens: 0, depth: 0 }; pages[k].opens++; } }
        }
        const texts = mine.filter((e) => /^sms_/.test(e.type)).sort((a, b) => String(a.at).localeCompare(String(b.at))).map((e) => ({ type: e.type, at: e.at, text: e.data?.text || "", card: !!e.data?.card }));
        return { ...inv, texts, pages, copies, shots, clicks, aways, city, active_ms: Object.values(pages).reduce((a, p) => a + p.ms, 0) };
      });
      return json(req, { me: { email: me.email, name: me.name, picture: me.picture }, now: new Date().toISOString(), invites: out, sms_ready: smsReady() });
    }
    if (route === "ob-detail") {
      const id = url.searchParams.get("id") || "";
      const { data: inv } = await db.from("ob_invites").select("*").eq("id", id).single();
      const { data: evs } = await db.from("ob_events").select("sid,page,type,ms,data,at,city,region,country,ua").eq("invite_id", id).order("at", { ascending: true }).limit(20000);
      const { data: sig } = await db.from("ob_signatures").select("legal_name,signed_at,ip,ua,agreement_version,agreement_sha256,terms").eq("invite_id", id).order("signed_at", { ascending: false }).limit(1).maybeSingle();
      return json(req, { invite: inv, events: evs || [], signature: sig || null, link: inv ? obLink(inv.token) : "", sms: inv ? obSms(inv) : "", congrats_sms: inv ? obCongratsSms(inv) : "" });
    }
  }

  if (route === "ob-hook") {
    // Blooio webhook: their replies, plus delivered and read receipts. The secret k in the URL proves it came from our registration.
    if (url.searchParams.get("k") !== await obHookKey()) return json(req, { ok: false }, 403);
    const ev = JSON.parse((await req.text()) || "{}"); const d = ev.data || {};
    const mine = normPhone(env("OB_SMS_NUMBER") || "");
    const phone = [d.contact?.identifier, d.sender, d.recipient].map((x: any) => normPhone(String(x || ""))).find((x: string) => /^\+1\d{10}$/.test(x) && x !== mine) || "";
    if (!phone) return json(req, { ok: true });
    const { data: inv } = await db.from("ob_invites").select("*").eq("phone", phone).eq("archived", false).order("sent_at", { ascending: false }).limit(1).maybeSingle();
    if (!inv) return json(req, { ok: true });
    const type = ({ "message.received": "sms_in", "message.delivered": "sms_delivered", "message.read": "sms_read", "message.failed": "sms_fail" } as Record<string, string>)[ev.type || ""];
    if (!type) return json(req, { ok: true });
    if (ev.id) { const { count } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("sid", "sms").contains("data", { hook: ev.id }); if (count) return json(req, { ok: true }); }
    await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type, ms: 0, data: { hook: ev.id || "", text: String(d.text || "").slice(0, 1500) } });
    if (type === "sms_in") {
      await slack(`${inv.name} texted Marcus: "${String(d.text || "").slice(0, 300)}"`);
      const { count: sent } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("type", "sms_out").ilike("data->>text", "%" + obLink(inv.token) + "%");
      if (!sent && !inv.signed_at) {
        // Answer Blooio right away (it wants a 2xx within 15s) and send in the background with retries.
        const job = (async () => { await new Promise((ok) => setTimeout(ok, 3000)); await obText(inv, obLinkSms(inv), true, 6); })();
        // deno-lint-ignore no-explicit-any
        const rt = (globalThis as any).EdgeRuntime; if (rt?.waitUntil) rt.waitUntil(job); else await job;
      }
    }
    return json(req, { ok: true });
  }

  if (route === "ob-me") {
    const inv = await obInvite(url.searchParams.get("t") || "");
    if (!inv) return json(req, { error: "This link isn't active." }, 404);
    const opened = await obOpened(inv.id);
    const { data: sig } = await db.from("ob_signatures").select("legal_name,signed_at,sig_png,company_signed_at,terms").eq("invite_id", inv.id).order("signed_at", { ascending: false }).limit(1).maybeSingle();
    return json(req, { name: inv.name, first_name: inv.first_name, email: inv.email, role: inv.role, emp_type: inv.emp_type, invited_by: inv.invited_by_name, sent_at: inv.sent_at, terms: cleanTerms(inv.terms), opened, signed: sig || null, marcus_phone: sig ? env("OB_SMS_NUMBER") : "" });
  }

  if (route === "ob-ev") {
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (!inv || !Array.isArray(b.events)) return json(req, { ok: true });
    const ip = clientIp(req); const ua = (req.headers.get("user-agent") || "").slice(0, 300);
    const hasOpen = b.events.some((e: any) => e && e.t === "open");
    const g = hasOpen ? await geo(ip, req) : { city: "", region: "", country: "" };
    const rows = b.events.slice(0, 150).filter((e: any) => e && typeof e.t === "string").map((e: any) => ({ invite_id: inv.id, sid: String(b.sid || "").slice(0, 40), page: String(e.p || b.page || "").slice(0, 30),
      type: e.t.slice(0, 20), ms: Math.max(0, Math.min(600000, Math.round(Number(e.ms) || 0))), data: JSON.parse(JSON.stringify(e.d || {}).slice(0, 2000) || "{}"),
      ...(e.t === "open" ? { ip, ua, city: g.city, region: g.region, country: g.country } : {}) }));
    if (rows.length) await db.from("ob_events").insert(rows);
    const now = new Date().toISOString();
    const up: Record<string, unknown> = { last_seen_at: now };
    if (!inv.first_open_at && hasOpen) {
      up.first_open_at = now; if (inv.stage === "invited") up.stage = "opened";
      await slack(`${inv.name} just opened their onboarding package for the first time (${String(b.page || "hub")}${g.city ? ", " + g.city : ""}).`);
    }
    await db.from("ob_invites").update(up).eq("id", inv.id);
    return json(req, { ok: true });
  }

  if (route === "ob-sign") {
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (!inv) return json(req, { error: "This link isn't active." }, 404);
    if (inv.emp_type === "W-2") return json(req, { error: "Your offer letter comes from Eric directly." }, 400);
    const legal = String(b.legal_name || "").trim().slice(0, 120);
    if (legal.length < 3) return json(req, { error: "Type your full legal name." }, 400);
    if (!b.consent) return json(req, { error: "Check the box to agree to sign electronically." }, 400);
    const png = String(b.sig_png || "");
    if (!png.startsWith("data:image/png;base64,") || png.length > 400000) return json(req, { error: "Draw your signature in the box." }, 400);
    const { data: prev } = await db.from("ob_signatures").select("id").eq("invite_id", inv.id).limit(1).maybeSingle();
    if (prev) return json(req, { ok: true, already: true });
    await db.from("ob_signatures").insert({ invite_id: inv.id, legal_name: legal, email: inv.email, sig_png: png,
      consent_text: String(b.consent_text || "").slice(0, 1000), agreement_version: String(b.version || "").slice(0, 40), agreement_sha256: String(b.sha || "").slice(0, 80),
      company_signed_at: inv.sent_at, terms: { ...cleanTerms(inv.terms), disclosed: { owns: b.disclosed?.owns === true, name: String(b.disclosed?.name || "").trim().slice(0, 120), what: String(b.disclosed?.what || "").trim().slice(0, 200) } }, ip: clientIp(req), ua: (req.headers.get("user-agent") || "").slice(0, 300) });
    const at = new Date().toISOString();
    await db.from("ob_invites").update({ signed_at: at, stage: "signed", last_seen_at: at }).eq("id", inv.id);
    const f = firstName(inv.name), view = OB_SITE + "agreement/?t=" + inv.token;
    const roles = `<p style="margin:0 0 12px"><b style="color:#0B1A2E">Bridgette DeBrino, VP of Marketing and Sales.</b> She runs your sales training: how we talk about what we do, the tools, and your first intros.</p><p style="margin:0 0 16px"><b style="color:#0B1A2E">Eric Sim, Chief Operating Officer.</b> He handles your payments, operations and access: your Gusto setup for commissions, your email and the systems you'll use.</p>`;
    await mailHtml(inv.email, `Congrats, ${f}. You're officially in.`, obMail(`Congrats, ${esc(f)}. You're officially in.`,
      `<p style="margin:0 0 14px">Your agreement is signed, and the whole team just got the news. Here's who you'll hear from next:</p>${roles}<p style="margin:0">Your signed agreement is saved in your package any time you want it.</p>`,
      { href: view, label: "View your signed agreement" }),
      `Congrats, ${f}. You're officially in.\n\nYour agreement is signed and the team just got the news. Look out for:\n\nBridgette DeBrino, VP of Marketing and Sales: your sales training.\nEric Sim, COO: your payments, operations and access (Gusto, email, systems).\n\n${view.replace("https://", "")}`, inv.invited_by_email || "");
    await mailHtml(OB_TEAM(), `${inv.name} just signed their agreement`, obMail(`${esc(inv.name)} just signed.`,
      `<p style="margin:0 0 12px">${esc(inv.name)} (${esc(inv.role)}, ${esc(inv.emp_type)}) signed their agreement on ${new Date(at).toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} PT.</p><p style="margin:0 0 12px">Email: ${esc(inv.email)}${inv.phone ? "<br>Phone: " + esc(inv.phone) : ""}<br>Invited by: ${esc(inv.invited_by_name || "")}</p><p style="margin:0">Next: Bridgette starts sales training. Eric sets up payments, email and access. Send the congrats text from the dashboard.</p>`,
      { href: OB_CONSOLE, label: "Open the team dashboard" }), `${inv.name} just signed their agreement. Bridgette: sales training. Eric: payments, email and access.`);
    if (inv.phone) await smsSend(inv.phone, obCongratsSms(inv));
    await slack(`:tada: ${inv.name} (${inv.role}, ${inv.emp_type}) just signed their agreement. Bridgette, sales training is yours. Eric, payments, email and access are yours.`);
    return json(req, { ok: true, signed_at: at });
  }
  return null;
}
