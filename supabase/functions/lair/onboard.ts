// Team onboarding routes (/ob-*) for the lair function. Imported by index.ts.
import { codeIn, stamp, peek, book, bookText, resumePub, callEvent, called, daisyPub, connectUrl, groupsOf, catchBreath, hersKind, mayThink, offNote, duty, photosIn, keepPhotos, look, photoTag, SEE, cardToo, setClip, hold, onRelease, STOPS, working, sharedFile, review, jobPosts, layla, appPage, searchIsOff, LATER, laterForRep, meetKey, meetLine, briefFor, connected, cronKey, dash, isBossPhone, owes, setNow, textIn, tick, wonderFor } from "./zara.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
export const env = (k: string) => Deno.env.get(k) || "";
export const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
type JsonFn = (req: Request, b: unknown, s?: number) => Response;
let json: JsonFn;
export const normPhone = (p: string) => { const d = p.replace(/\D/g, ""); return d.length === 10 ? "+1" + d : d.length === 11 && d[0] === "1" ? "+" + d : "+" + d; };
// Her number. She got her own line on Dec 29, 2026. Blooio allows 1 line per key on small plans, so each line has its own key:
// BLOOIO_KEY is the old shared line, BLOOIO_KEY2 is hers. The day KEY2 is saved she sends from the new one, and still hears both.
const OLD_LINE = "+19496597004", NEW_LINE = "+18584150652";
export const herLine = () => { const n = env("OB_SMS_NUMBER") || ""; return env("BLOOIO_KEY2") && n && normPhone(n) === OLD_LINE ? NEW_LINE : n; };
export const lineKey = () => env("BLOOIO_KEY2") || env("BLOOIO_KEY"), lineKeys = () => [...new Set([env("BLOOIO_KEY2"), env("BLOOIO_KEY")].filter(Boolean))] as string[];
export const ownLine = () => !!(env("BLOOIO_KEY2") || env("BLOOIO_OWN_LINE"));
export const isHers = (x: string) => !!x && (x === "+18582410008" || x === OLD_LINE || x === normPhone(herLine() || ""));
// Every text goes out from her new number. It used to keep people she knew on the old one until they wrote to the new one, and
// nobody ever did, so nobody moved (Steve, Dec 30, 2026). A new number starts from zero with everyone: until they write to it,
// Blooio won't let it send links or cards. So for them the words go now, the link waits, and it goes the second they text back.
type Way = { keys: string[]; cold?: boolean; just?: boolean };
async function wayTo(to: string): Promise<Way> {
  const all = lineKeys();
  if (/^grp_/.test(to)) return { keys: all };
  if (all.length < 2 || normPhone(herLine() || "") !== NEW_LINE || !/^\+1\d{10}$/.test(to)) return { keys: [lineKey()] };
  const save = (v: any) => db.from("zara_state").upsert({ k: "line", v, at: new Date().toISOString() });
  const { data: l } = await db.from("zara_state").select("v").eq("k", "line").maybeSingle(); let v: any = l?.v;
  if (v?.n !== 2) {
    const { data: a } = await db.from("ob_invites").select("phone").eq("sms_sent", true).limit(1000), { data: b } = await db.from("zara_people").select("phone").not("last_out_at", "is", null).limit(1000);
    v = { stay: [...new Set([...(a || []), ...(b || [])].map((x: any) => normPhone(x.phone || "")).filter((x: string) => /^\+1\d{10}$/.test(x)))], told: [], n: 2 }; await save(v);
  }
  if (!v.stay.includes(to)) return { keys: [all[0]] };
  const r = await fetch(`https://api.blooio.com/v2/api/chats/${encodeURIComponent(to)}/messages?direction=inbound&limit=20`, { headers: { authorization: `Bearer ${all[0]}` }, signal: AbortSignal.timeout(8000) }).then((x) => x.ok ? x.json() : null).catch(() => null);
  // Blooio keeps 1 history for all our numbers. Each message says which of ours it came in on.
  if ((r?.messages || []).some((m: any) => normPhone(String(m.internal_id || "")) === NEW_LINE)) { await save({ ...v, stay: v.stay.filter((x: string) => x !== to) }); return { keys: [all[0]], just: true }; }
  return { keys: [all[0]], cold: true };
}
type Cold = { hi?: boolean; fresh?: boolean; links?: string[]; card?: boolean };
const coldOf = async (to: string): Promise<Cold> => (await db.from("zara_state").select("v").eq("k", "cold:" + to).maybeSingle()).data?.v || {};
// What waits for them, sent once they've written to the new number. Deleting the row first means it can never go twice.
// 1 card at a time. On Dec 31, 2026 a waiting card and the one Steve had just asked for both went out in the same minute.
const cardJust = async (to: string) => !!(await db.from("zara_state").select("k").eq("k", "cardat:" + to).gt("at", new Date(Date.now() - 6e4).toISOString()).maybeSingle()).data;
async function warm(to: string) {
  const c = await coldOf(to); if (!c.hi || (await wayTo(to)).cold) return;
  const { data } = await db.from("zara_state").delete().eq("k", "cold:" + to).select("v"); const h: Cold = data?.[0]?.v || {};
  // Someone new gets their link and card from the hello that answers their first text, so it isn't sent twice.
  if (h.fresh) { const { data: iv } = await db.from("ob_invites").select("id").eq("phone", to).eq("archived", false).limit(1); if (iv?.[0] && !(await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", iv[0].id).eq("type", "sms_out").eq("data->>card", "true")).count) return; }
  if (h.links?.length || h.card && !await cardJust(to)) await smsSend(to, h.links?.length ? `Here you go... ${h.links.join("\n")}` : "Here's my contact info, so you know it's me.", !!h.card, 3);
}
export const token = () => crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
const clientIp = (req: Request) => (req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "").split(",")[0].trim();
// Test invites ("ZZ Test" name, 555 phone numbers) never reach Slack, email or real phones.
export const isTest = (s: string) => /ZZ Test|\+1555\d{7}/.test(String(s || ""));
export async function slack(text: string) {
  if (!env("SLACK_WEBHOOK") || isTest(text)) return;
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
// Deal terms: [key, label, unit, default, min, max]. Keep in step with salesops join/terms.js.
const OB_TERMS: [string, string, string, string | number, number | null, number | null][] = [
  ["title", "Title", "text", "Practice Growth Partner", null, null],
  ["pct_lead", "Monthly share", "%", 5, 0, 5],
  ["bonus_team", "3-month bonus, team closes", "$", 0, 0, 750],
  ["bonus_solo", "3-month bonus, solo close", "$", 0, 0, 2000],
  ["pct_meet", "Closes with Aneesh or Steve, extra (older plans)", "%", 0, 0, 5],
  ["pct_close", "Closes on their own, extra (older plans)", "%", 0, 0, 5],
  ["pct_intro", "Closing bonus", "%", 0, 0, 25],
  ["intro_months", "Closing bonus months", "mo", 0, 0, 3],
  ["intro_solo", "Closing bonus only on solo closes", "yn", 0, 0, 1],
  ["pct_lumis", "Lumis brand deals", "%", 0, 0, 10],
  ["lumis_months", "Lumis months counted", "mo", 12, 0, 12],
  ["reports_to", "Reports to", "text", "Aneesh Patel, Co-founder and Chief Executive Officer, Lumis Cognition", null, null],
  ["sign_coo", "Eric signs for the company", "yn", 0, 0, 1],
  ["internal_role", "Internal role name", "text", "", null, null],
  ["disc_name", "Their other business (agreed)", "text", "", null, null],
  ["disc_what", "What that business does (agreed)", "text", "", null, null],
  ["lead_days", "Lead credit days", "days", 60, 30, 60],
  ["dispute_days", "Dispute days", "days", 30, 10, 30],
  ["refund_days", "Clawback days", "days", 90, 0, 90],
  ["notice_days", "Notice days", "days", 30, 0, 30],
  ["cure_days", "Cure days", "days", 10, 0, 10],
  ["liab_months", "Liability months", "mo", 12, 0, 12],
];
export function cleanTerms(t: any): Record<string, string | number> {
  const o: Record<string, string | number> = {}; t = t && typeof t === "object" ? t : {};
  for (const [k, , u, d, mn, mx] of OB_TERMS) {
    const v = t[k];
    if (u === "text") { o[k] = (typeof v === "string" && v.trim()) ? v.trim().slice(0, 300) : d; continue; }
    const n = Number(v);
    // "kept": pay agreed before this platform (e.g. a flat 15%). Only the already-signed path can set it.
    const top = k === "pct_lead" && Number(t.kept) === 1 ? 15 : mx as number;
    o[k] = v === undefined || v === null || v === "" || !isFinite(n) ? d : Math.min(top, Math.max(mn as number, Math.round(n * 100) / 100));
  }
  if (Number(t.kept) === 1) o.kept = 1;
  return o;
}

// The pay a rep sees, and the pay Zara quotes, is the copy saved with their signature, so it always matches what they signed.
// Before they sign, it's the offer on their invite. A signature saved without terms (very old ones) falls back to the invite.
export function signedTerms(inv: any, sig: any) {
  const s = sig?.terms;
  return cleanTerms(s && typeof s === "object" && Object.keys(s).some((k) => k !== "disclosed") ? s : inv?.terms);
}
// A one-off agreement negotiated with one person (e.g. a company as the contractor). The team saves it on their invite
// (profile.agreement), and only that person's own page receives it. Everyone else gets the standard template.
export function oneOff(inv: any) {
  const a = inv?.profile?.agreement;
  if (!a || typeof a !== "object" || typeof a.body !== "string" || !a.body.trim()) return null;
  const s = (k: string, n: number) => typeof a[k] === "string" ? a[k].slice(0, n) : "";
  return { version: s("version", 40), party: s("party", 160), signer_title: s("signer_title", 80), body: s("body", 200000), schedule: s("schedule", 100000), ack_title: s("ack_title", 120), ack: s("ack", 50000), consent: s("consent", 1000) };
}
export async function payTerms(inv: any) {
  if (!inv?.signed_at) return cleanTerms(inv?.terms);
  const { data: sig } = await db.from("ob_signatures").select("terms").eq("invite_id", inv.id).order("signed_at", { ascending: false }).limit(1).maybeSingle();
  return signedTerms(inv, sig);
}

// Ask an AI assistant (with live web search) what a patient would ask, and pull out the business names it recommends, in order.
const PLURAL: Record<string, string> = { "med spa": "med spas", "plastic surgeon": "plastic surgeons", "dermatologist": "dermatologists", "eye doctor": "eye doctors", "dentist": "dentists" };
export async function aiAsk(engine: string, niche: string, city: string, st: string) {
  const prompt = `What are the best ${PLURAL[niche] || niche + "s"} near ${city}${st ? ", " + st : ""}? Give me your top picks as a numbered list, best first. One business name per line, then a dash and one short reason.`;
  let text = "";
  if (engine === "ChatGPT") {
    const r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${env("OPENAI_API_KEY")}` },
      body: JSON.stringify({ model: env("OB_OPENAI_MODEL") || "gpt-4o-mini", tools: [{ type: "web_search_preview", user_location: { type: "approximate", city, region: st, country: "US" } }], input: prompt }) });
    const j: any = await r.json();
    if (!r.ok || j.error) throw new Error("ChatGPT: " + (j.error?.message || r.status));
    text = j.output_text || (j.output || []).flatMap((o: any) => (o.content || []).map((c: any) => c.text || "")).join("\n");
  } else {
    const model = env("OB_AI_SEARCH_MODEL") || "gemini-flash-latest";
    const g = await gemini("near-check", { contents: [{ role: "user", parts: [{ text: prompt }] }], tools: [{ google_search: {} }] }, model);
    if (!g.ok) throw new Error("Gemini: " + String(g.j?.error?.message || "error"));
    text = g.text;
  }
  const top: any[] = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*(\d{1,2})[.)]\s+(.+)$/); if (!m) continue;
    let name = m[2].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "").split(/\s+[\u2013\u2014-]\s+|:\s/)[0].replace(/\s*\(.*$/, "").trim();
    if (name && name.length < 90 && !top.some((t) => t.name === name)) top.push({ rank: top.length + 1, name });
    if (top.length >= 10) break;
  }
  return { name: engine, top };
}


/* ======================= AI: metered Gemini, credit forecast, Zara auto-replies ======================= */
// Every Gemini call goes through here so we can log tokens, estimate cost and warn Steve before credit runs out.
// Rates are estimates (USD per 1M tokens); change them with secrets if Google's prices change.
const AI_IN = () => Number(env("OB_AI_IN_RATE") || 1.5), AI_OUT = () => Number(env("OB_AI_OUT_RATE") || 7.5), AI_GROUND = () => Number(env("OB_AI_GROUND_RATE") || 14) / 1000;
export const MONEY_TO = "steve@localairegistry.com", MONEY_CC = ["eric@localairegistry.com", "aneesh@localairegistry.com"];   // who hears when any credit runs low
const AI_ALERT_TO = () => env("OB_AI_ALERT") ? env("OB_AI_ALERT").split(",").map((x) => x.trim()).filter(Boolean) : OB_TEAM();
// Google's paid prices, checked Dec 28, 2026 (USD per 1M tokens). The OB_AI_*_RATE secrets win when set.
// Google doubles the bigger Flash model on Jan 1, 2027.
export const aiCost = (model: string, inT: number, outT: number, at = new Date().toISOString()) => { const lite = /lite/.test(model), x2 = Date.parse(at) >= Date.parse("2027-01-01T08:00:00Z") ? 2 : 1, a = env("OB_AI_IN_RATE") ? AI_IN() : lite ? 0.3 : 0.75 * x2, b = env("OB_AI_OUT_RATE") ? AI_OUT() : lite ? 2.5 : 3.75 * x2; return (inT * a + outT * b) / 1e6; };
// Busy or rate-limited models are retried, then the next model is tried, so a busy signal never leaves a rep without an answer.
export async function gemini(kind: string, body: any, model = env("OB_AI_MODEL") || "gemini-flash-latest"): Promise<{ ok: boolean; text: string; j: any }> {
  // Anything longer than a text (posts, plans, guides) gets the bigger Gemini and more time. It costs a cent or two a piece.
  // Photos get it too: the small one miscounts people.
  const big = /^z-(write|edit|fill|build)$/.test(kind) || JSON.stringify(body.contents || "").slice(0, 4e6).includes("nline_data") || JSON.stringify(body.contents || "").includes("inlineData");
  const chain = [...(big ? [env("OB_AI_BIG") || "gemini-flash-latest"] : []), env("OB_AI_MODEL") || "gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-flash-latest"].filter((m, i, a) => a.indexOf(m) === i);
  void model;
  let last: any = { ok: false, text: "", j: {} };
  if (!await mayThink(kind)) return { ok: false, text: "", j: { error: { message: "Zara is off" } } };
  const deadline = Date.now() + (kind === "z-build" ? 125000 : big ? 80000 : 45000);
  for (const m of chain) {
    for (let k = 0; k < 2 && Date.now() < deadline; k++) {
      last = await geminiOnce(kind, body, m, kind === "z-build" ? 115000 : big ? 50000 : 0);
      if (last.ok) return last;
      if ((body.tools || []).some((t: any) => t.google_search) && /exceeded your current quota/i.test(String(last.j?.error?.message || ""))) return last;
      const msg = String(last.j?.error?.message || "") + " " + String(last.j?.error?.status || "") + " " + String(last.j?.error?.code || "");
      if (/prepay|credit|billing|API key|permission|invalid/i.test(msg) && !/demand|overload|unavailable|503|429|RESOURCE_EXHAUSTED/i.test(msg)) return last;
      if (!/demand|overload|unavailable|503|500|429|RESOURCE_EXHAUSTED|not found|404/i.test(msg)) break;
      if (/not found|404/i.test(msg)) break;
      if (/timed out|timeout|abort/i.test(msg)) break;
      await new Promise((r) => setTimeout(r, 1200));
    }
  }
  if (hersKind(kind) && /RESOURCE_EXHAUSTED|429|quota/i.test(`${last.j?.error?.status} ${last.j?.error?.code} ${last.j?.error?.message}`)) await catchBreath();
  return last;
}
async function geminiOnce(kind: string, body: any, model: string, wait = 0): Promise<{ ok: boolean; text: string; j: any }> {
  const grounded = !!(body.tools || []).some((t: any) => t.google_search);
  let timedOut = false;
  // A busy model can hang for minutes, so give each try 15 seconds (searches 25) and move on.
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": env("GEMINI_API_KEY") }, body: JSON.stringify(body), signal: AbortSignal.timeout(wait || grounded || (body.contents?.[0]?.parts || []).some((x: any) => x.inlineData) ? wait || 25000 : 15000) }).catch(() => { timedOut = true; return null; });
  const j: any = r ? await r.json().catch(() => ({})) : (timedOut ? { error: { message: "timed out" } } : {});
  const ok = !!(r && r.ok && !j.error);
  const u = j.usageMetadata || {}, inT = u.promptTokenCount || 0, outT = (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0);
  const cost = aiCost(model, inT, outT) + (grounded && ok ? AI_GROUND() * Math.max(1, (j.candidates?.[0]?.groundingMetadata?.webSearchQueries || []).length) : 0);
  const err = ok ? null : String(j.error?.message || (r ? r.status : "no response")).slice(0, 300);
  await db.from("ob_ai_usage").insert({ kind, model, in_tok: inT, out_tok: outT, grounded, cost_usd: cost, ok, err }).then(() => null, () => null);
  // The free Gemini plan has no web search at all and answers "quota". That isn't the credit running out, so no alert.
  const noSearch = !ok && grounded && /exceeded your current quota/i.test(err || "");
  if (noSearch) await searchIsOff();
  // "Exceeded your current quota" is the free plan saying slow down. It clears by itself, so it's never an alarm to the team.
  if (!ok && !noSearch && /prepay|prepaid|credit|depleted|payment/i.test(err || "") && !/exceeded your current quota/i.test(err || "")) await aiAlert("depleted", `Gemini stopped working: ${err}`);
  const text = ok ? (j.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || "").join("") : "";
  return { ok, text, j };
}
// 1 place for "something she pays for stopped". Any refused call lands here, so Needs you shows it and nobody finds out by trying.
// It clears by itself the next time that service says yes.
const MONEY = /\b402\b|insufficient|out of credit|credit|balance|payment|prepa(y|id)|top.?up|billing|quota|over (its|your) plan/i;
export const needsMoney = (status: number, err: string) => status === 402 || (status >= 400 || !status) && MONEY.test(err) && !/content_restricted|before the recipient|streak/i.test(err);
export async function trip(id: string, why = "credit") {
  const { data } = await db.from("zara_state").select("v").eq("k", "broke").maybeSingle(), v: any = data?.v || {}; if (v[id]) return;
  await db.from("zara_state").upsert({ k: "broke", v: { ...v, [id]: { at: new Date().toISOString(), why: why.slice(0, 200) } }, at: new Date().toISOString() });
}
export async function heal(id: string) {
  const { data } = await db.from("zara_state").select("v").eq("k", "broke").maybeSingle(), v: any = data?.v || {}; if (!v[id]) return;
  delete v[id]; await db.from("zara_state").upsert({ k: "broke", v, at: new Date().toISOString() });
}
async function aiAlert(kind: string, detail: string) {
  // At most one alert of each kind every 12 hours.
  const { data: last } = await db.from("ob_ai_alerts").select("at").eq("kind", kind).order("at", { ascending: false }).limit(1);
  if (last && last[0] && Date.now() - new Date(last[0].at).getTime() < 12 * 36e5) return;
  const f = await aiForecast();
  const lines = [
    kind === "depleted" ? "Gemini just refused a request because the prepaid credit ran out. Zara auto-replies, the AI check in Near me and suggested replies are paused until you top up." : "Your Gemini credit is getting low.",
    f.balance != null ? `Estimated balance: $${f.balance.toFixed(2)}` : "No top-up logged yet, so I can't estimate the balance.",
    `Spending: about $${f.perDay.toFixed(2)} a day over the last 7 days ($${f.last7.toFixed(2)} total).`,
    f.daysLeft != null ? `At that pace it runs out in about ${Math.max(0, Math.floor(f.daysLeft))} days${f.runsOut ? ", around " + f.runsOut : ""}.` : "",
    "Top up: aistudio.google.com/projects, open the project, Billing, Add credit. Then log the amount in the console under Pipeline, AI credit.",
  ].filter(Boolean);
  await db.from("ob_ai_alerts").insert({ kind, body: detail }).then(() => null, () => null);
  await slack(`AI credit ${kind === "depleted" ? "RAN OUT" : "is low"}. ${lines.slice(1, 4).join(" ")}`);
  await mailHtml(AI_ALERT_TO(), kind === "depleted" ? "Gemini credit ran out" : "Gemini credit is getting low",
    obMail(kind === "depleted" ? "Gemini credit ran out." : "Gemini credit is getting low.", lines.map((l) => `<p style="margin:0 0 10px">${esc(l)}</p>`).join(""), { href: "https://aistudio.google.com/projects", label: "Top up in AI Studio" }, { eyebrow: "AI credit" }),
    lines.join("\n\n") + "\n\n" + detail, "", MONEY_CC.filter((x) => !AI_ALERT_TO().includes(x)));
}
async function aiForecast() {
  const { data: tops } = await db.from("ob_ai_credit").select("at,usd").order("at", { ascending: true });
  const since = tops && tops.length ? tops[0].at : null;
  const added = (tops || []).reduce((a: number, t: any) => a + Number(t.usd || 0), 0);
  const { data: used } = since ? await db.from("ob_ai_usage").select("cost_usd").gte("at", since).limit(100000) : { data: [] as any[] };
  const spent = (used || []).reduce((a: number, u: any) => a + Number(u.cost_usd || 0), 0);
  const { data: wk } = await db.from("ob_ai_usage").select("cost_usd").gte("at", new Date(Date.now() - 7 * 864e5).toISOString()).limit(100000);
  const last7 = (wk || []).reduce((a: number, u: any) => a + Number(u.cost_usd || 0), 0), perDay = last7 / 7;
  const balance = since ? added - spent : null;
  const daysLeft = balance != null && perDay > 0 ? balance / perDay : null;
  const runsOut = daysLeft != null ? new Date(Date.now() + daysLeft * 864e5).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Los_Angeles" }) : null;
  const { count: calls } = await db.from("ob_ai_usage").select("id", { count: "exact", head: true }).gte("at", new Date(Date.now() - 7 * 864e5).toISOString());
  return { added, spent, balance, last7, perDay, daysLeft, runsOut, calls: calls || 0, toppedUp: !!since };
}

// Zara's voice, shared by every prompt she speaks in. She took over from Marcus Hale (same number, same history) in December 2026.
// This is how she sounds everywhere: texts, group texts, the app and email. zara.ts imports it as HOUSE_VOICE.
export const HOUSE_VOICE = `How you sound: a warm, sharp coworker texting from her phone. Casual and quick. Contractions, sentence fragments, the odd "haha" or "oh nice", and "..." where you'd pause (never a dash of any kind). Say one thing at a time. No lists, bullets, headings or neat little paragraphs. No sales talk, no "I hope this finds you well", no "Absolutely!", no "it's not X, it's Y", no summing up at the end. Match their energy: short with short, chatty with chatty, calm with upset. Ask about them and remember it. Talk like a person, not a form: react to what they just said, ask 1 thing that follows from it, and never fire off a list of questions. Never ask how they want to be talked to. Notice how they write and match it. Never say you know something you can't see, like that they saved your number, read your text or opened a link, unless the facts here say so. Never flirty, never mean.
What's true about you: you're an AI on the team. Don't bring it up. But if someone really wants to know if you're a person, a bot or AI, tell them yes, you're AI, easily and with a smile, and that Steve and Aneesh see everything. Never say or hint that you're human. Never make up a life for yourself: no school, hometown, family, friends, weekend plans or "I know people who". If someone asks "did you go there too?", say no, you saw it on their page and got curious, and turn it back to them. You can have opinions, a hobby you read about, and work hours.
Never invent facts, numbers, prices, promises or things they said. Never make up a reason for something that went wrong, like a broken viewer or bad signal. Never say you're sending something unless it goes out with this message.`;
const ZARA_VOICE = HOUSE_VOICE + " You hype reps up when they win and tell them straight, kindly, when they're off. If a rep asks about Marcus, say Marcus handed their coaching to you, and you have the whole history, so nothing is lost.";
// The standard plan ("Practice Growth Partner") Zara uses when a boss asks her to get someone started. Same numbers as PRESETS.reg in team.js.
export const TERMS_REG = () => cleanTerms({ title: "Practice Growth Partner", pct_lead: 5, bonus_team: 500, bonus_solo: 1500, pct_lumis: 10, lumis_months: 12 });
// What Zara knows: the real Sales Training 101, plus the rep's own terms and links.
const MARCUS_KB = "How the whole thing works\nWe train you.\nYou build trust.\nWe're training the trainers. You already have people who trust you. We teach you how to spot the moment, you make the intro, and we do the selling and the work.\n1\nWe train you\nThis guide, plus real calls with the team.\n2\nYou talk to your people\nOwners, doctors, friends. People who already trust you.\n3\nYou make the intro\nA three-way text, an email or our calendar link. That's it.\n4\nThe deal closes. You get paid.\nEvery month the client stays. Plus a cash bonus on day 91, bigger if you closed it yourself.\nYou bring the trust. \nWe bring the work.\nWhy this is easy to bring up\nLocal search is AI search now.\nSearch Google for a local business and 3 in 4 times an AI answer sits at the top, 5 times more often than other searches (The Local Answer Gap, Local AI Registry research, LAIR-R-2026-001). ChatGPT and Gemini work the same way. When someone asks where to go, AI doesn't show ten blue links. It names a few businesses. If you're not one of them, you're invisible. Most business owners have never checked.\nChatGPT\nExample\nWho's the best dentist near Irvine?\nHere are \nthree\n I'd recommend:\n1\nA dental office\nNamed by AI\nNamed\n2\nAnother dental office\nNamed by AI\nNamed\n3\nOne more\nNamed by AI\nNamed\n?\nYour friend's business\nNot in the answer\nInvisible\nSlow business is often \na visibility problem.\nWhat Local AI Registry does\nWe get businesses\nnamed by AI.\nWhen people ask ChatGPT, Gemini, Perplexity, Claude or Google AI where to go, we make sure the answer includes our client. Guaranteed. One team does all of it, and the website is included.\nOne plan\n$5,000 a month, website included\nOne team\nDoes the work of a pile of vendors\nGuaranteed\nNamed when people ask AI\nYour secret weapon\nThey get named.\nGuaranteed.\nThis is the line that makes it easy. Most marketing companies promise effort. We promise the result: your friend's business shows up when people ask AI where to go.\nSay it like this\n\"And here's the best part. It's guaranteed.\"\nIf they ask, \"Really?\"\n\"Really. They don't get paid to try. They get paid to get you named.\"\nThen stop talking\nDon't explain how. Don't add conditions. The guarantee is the pitch. Hand it to the team. Passed the demo check? Close it yourself for a bigger 3-month bonus.\nOther agencies sell hours. \nWe sell the result.\nIt saves them money\nMany agencies.\nOne team.\nMost businesses pay a different company for every piece of their marketing. Each one sends a bill, and nobody owns the result. We replace the whole pile with one team, one plan and one price.\nSay it like this\n\"Honestly, you'll probably save money. You can fire your PR firm, your website company, your SEO agency and your video guy. They do all of it, in one.\"\nThen ask\n\"What are you paying all of them right now?\" Let them add it up out loud.\nClose the loop\n\"And none of them guarantee anything. This one does.\"\nSeven bills, zero promises. \nOr one bill, guaranteed.\nThe bigger fish\nKnow a brand leader?\nThat's Lumis.\nLumis Cognition works with pharma, device and consumer brands. It shows them where demand is, who is behind it and what to do next, using search, AI prompts and people data. You don't sell it. You make the intro to Aneesh, and earn 10% of first-year cash when they sign.\nAneesh Patel, PharmD\nCo-founder and CEO, Lumis Cognition\nWhat to say\nDon't pitch.\nJust segue.\nYou'll hear these openings every week. Each one is a natural door. Walk through it, then make the intro.\nWhen someone says \"AI\"\nEveryone's talking about AI lately.\nRight? Funny, I know a guy who gets businesses named when people ask ChatGPT where to go. Want me to connect you?\n\"How's business?\" \"Slow.\"\nHonestly, it's been slow.\nYou're not alone. 3 in 4 local searches on Google show an AI answer first now, and it only names a few places. I know a guy who fixes that.\n\"Business is great\"\nWe're doing great.\nLove that. Have you checked if ChatGPT recommends you? Let's ask it right now.\n\"We have an agency\"\nWe already have a marketing company.\nCool. Are they getting you named in ChatGPT? Most aren't set up for that yet. I know a guy, it's all they do.\n\"We're expanding\"\nWe're opening a second location.\nCongrats. Make sure AI knows about it, or nobody asking will hear about it. I know a guy.\n\"Too many vendors\"\nMarketing is a mess. Too many vendors.\nThat's exactly it. One team does the whole thing, website included. I know a guy.\nThe 10-second demo\nPull out your phone.\nOpen ChatGPT.\nAsk: \n\"Who's the best [what they do] near [their city]?\"\nHand them the phone.\nNot named? The conversation sells itself. Named? Ask about their next service, or their second location.\nIf they ask, \"So what do they do?\"\n\"They get local businesses named when people ask ChatGPT and Google AI where to go. They rebuild your website as part of it, and it's guaranteed. One person owns your account, start to finish.\"\nThat's the whole 30-second version. Stop there and make the intro.\nWho to keep an eye out for\nMed spas\nPlastic surgeons\nDentists\nEye doctors\nDermatologists\nDispensaries\nRestaurants\nJewelers\nHome services\nContractors\nCar dealers\nAnyone who needs new customers\nWhen they push back\n\"$5,000 a month?\"\nYep. Here's why.\nPrice is the first thing you'll hear. Don't flinch. You have two easy counters, and both are true.\nCounter 1\nIt pays for itself, and then some.\n\"Yeah, it's $5K. What's one new customer worth to you? Being the name AI gives out means new people find you every month. You spend money to make way more money.\"\nThen do the math with them. Ask what one new customer is worth and how many a month would cover it. Let them say the number out loud.\nCounter 2\nIt can actually save them money.\n\"Honestly? You might save money. You can fire your PR firm, your website company, your SEO agency and your video guy. They do it all, in one, for one price.\"\nAsk them to add up what they pay those vendors today. Let the total do the talking.\nEvery other pushback, with the counter\n\"Is this just SEO?\"\n\"SEO gets you on a list of links. This gets you named in the answer itself. Different game, and most agencies aren't playing it yet.\"\n\"I already have an agency.\"\n\"Ask them one thing: are we named in ChatGPT? If the answer is no, you're paying for last year's internet.\"\n\"I tried SEO before. It didn't work.\"\n\"That's why this is guaranteed. And the audit is free, so you see exactly where you stand before you spend a dime.\"\n\"Is AI really that big?\"\n\"Ask your kids how they find a restaurant. Then let's ask ChatGPT about your business, right now.\"\n\"I'll just do it myself with ChatGPT.\"\n\"ChatGPT can't make itself recommend you. Getting named takes real work across your whole online presence. That's what the team does.\"\n\"We're busy enough right now.\"\n\"Love that. Busy is the best time to lock in your spot, before a competitor becomes the name AI gives out.\"\n\"I need to think about it.\"\n\"Totally. Start with the free audit. It's a quick call, and you'll have something real to think about.\"\n\"Send me some info.\"\n\"Better: I'll put you on a text with our team. They'll show you what AI says about you, live. Way more useful than a PDF.\"\nYour worry: \"I'm not technical.\"\nNeither are they. Your job is the intro. If it gets deep, say \"Great question for our team.\" That's a perfect answer.\nYour worry: \"I don't want to sound salesy.\"\nDon't sell. Share. \"I know a guy\" is a favor. You're helping a friend fix a problem they didn't know they had.\nDo\nAsk questions first\nShow the phone demo\nLet them do the money math\nMake the intro fast, same day\nDon't\nPromise numbers or dates\nExplain fine print\nApologize for the price\nMass-text your contacts\nWhat to do next\nMake the intro.\nThat's the job.\nPick one. Copy it, fill in the blanks, send it. The three-way text works best.\nBest\nStart a three-way text\nHey [Name], meet Steve from Local AI Registry. He's the guy I mentioned who gets businesses named when people ask ChatGPT where to go. Steve, [Name] runs [business] in [city]. I'll let you two take it from here.\nAdd Steve: \n(347) 292\u20119294\nAlso great\nSend an email intro\nSubject:\n Intro: [Name] and Steve (Local AI Registry)\n[Name], meet Steve Lee. His team gets local businesses named when people ask ChatGPT and Google AI where to go. I thought of you right away.\nSteve, [Name] runs [business] in [city].\nI'll let you two take it from here.\nTo Steve: \n(Steve's email is in the dashboard)\nEasiest\nJust send the calendar\nHere's my guy's calendar. Grab any time, it's a quick call and the AI audit is free:\ncalendly.com/steve-localairegistry\ncalendly.com/steve-localairegistry \nWhat happens after your intro\nWe reach out\nThe team picks it up from there. If you've passed the demo check, you can close it yourself for a bigger 3-month bonus.\nFree AI audit\nThey see exactly where AI names them, and where it doesn't.\nProposal\nOne plan, built around the three things they want to be known for.\nThey sign\nYou earn your share, every month they stay.\nCheat sheet\nSound smart\nin 30 seconds.\nAI visibility\nWhether AI names a business when people ask where to go.\nAEO\nAnswer engine optimization. SEO, but for AI answers instead of Google links.\nFree AI visibility audit\nStep one for every business. Shows where they stand today.\nLumis Pulse\u2122\nLumis's insights product for big brands.\nYou don't need to know how the engine works. \nJust who needs a ride.\nYou know more people\nthan you think.\nEvery one of them who runs a business is a conversation.\nBook a call with the team\n\u2190 \nYour package\nRead the culture book \n";
// What owners really asked on our recorded audit calls (Nov to Dec 2026), and the answers that worked. No client names.
// Anything marked "Steve" is not settled: Zara never promises it and sends the rep to Steve.
const CALLS_KB = `Real questions from our audit calls, and what worked:
- "We already pay someone for this" (most common): don't run down their vendor. Ask who does what today, then map the overlap and fill the gaps; most practices already cover part of the 11 checks.
- "What exactly do I get each month?": a monthly report with before and after screenshots of the AI answers and a list of everything published (articles, press, directory fixes, videos, review replies). They approve every piece. Never invent counts per item; per-item numbers: Steve.
- "How will we know it was you?": agree in writing who owns each of the 11 checks; the report shows what we did next to where they're named in AI.
- "Your audit has something wrong" (wrong page, rivals outside their specialty, missed location): thank them, ask what looks off, fix it in writing within a day. Never defend a wrong number.
- "Your average spend is off": it's an industry default. Ask their real number and move the slider live.
- "Price is high": check scope first, tie it to What it's worth. The one discount a rep can offer: the friends and family rate, $3,500 a month instead of $5,000 for the first 90 days; if they refer 3 paying accounts in those 90 days they keep $3,500 for life, otherwise it goes back to $5,000 after 90 days. Any other discount or smaller scope: Steve. Offer it only when $5,000 is clearly a shock, never as an opener. Remind reps their pay follows what the client actually pays, so on this rate their commission for the first 3 months is on $3,500 (about 30% less).
- "We already get patients from AI": great, AI trusts them a little; point to the searches where they're left out.
- "I need to run it by my partner": book 30 minutes with the decision maker now, send the audit link and a short summary today.
- "Can I talk to a client like me?": yes, Steve sets it up with a client who agreed to take calls. Never name an unsigned or confidential client.
- "Do you work with my competitors?": one practice like theirs per area; the exact reach: Steve.
- "How does the guarantee work?": in AI answers by day 90, or billing stops until they are. Exact written terms: Steve.
- "Is it HIPAA safe?": we sign a BAA and never need patient records; we work from their Google profile and website.
- "Everyone says they do AI now": ask each one to show which AI answers they're in today and by when. Facts about us only.
- "Not the right time": set a date to check back and rerun their audit then.
Never say: review-removal percentages, unsigned or confidential deals, client counts or "never lost a client" claims, or anything negative about a competitor.`;
export const TEAM_PHONES: Record<string, { name: string; phone: string; intro: (rep: string) => string }> = {
  bridgette: { name: "Bridgette DeBrino", phone: "+15614360607", intro: (rep) => `Bridgette, meet ${rep}! ${rep} would love a 1:1 on sales training. ${rep}, Bridgette is our VP of Marketing and Sales and runs training for the whole team. ${env("OB_BRIDGETTE_TIMES_FROM") || "Bridgette"} will reply here with a few times that work.` },
  steve: { name: "Steve Lee", phone: "+13472929294", intro: (rep) => `Steve, meet ${rep}, one of our newest partners. ${rep}, this is Steve Lee, our co-founder and CEO of Local AI Registry. I'll let you two take it from here!` },
  aneesh: { name: "Aneesh Patel", phone: "+18569056889", intro: (rep) => `Aneesh, meet ${rep}, one of our newest partners. ${rep}, this is Aneesh Patel, co-founder and CEO of Lumis Cognition. I'll let you two take it from here!` },
};
async function startGroup(inv: any, who: string) {
  const t = TEAM_PHONES[who]; if (!t || !inv.phone) return false;
  const ok = await smsSend(`${inv.phone},${t.phone}`, t.intro(firstName(inv.name)));
  await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: ok ? "sms_out" : "sms_fail", ms: 0, data: { text: `[Group text with ${t.name}] ` + t.intro(firstName(inv.name)), by: "ai", group: who, ...(ok ? {} : { err: LAST_SMS_ERR.slice(0, 300) }) } });
  await slack(ok ? `Zara started a group text: ${inv.name} + ${t.name}` : `Zara couldn't start a group text for ${inv.name} + ${t.name}: ${LAST_SMS_ERR.slice(0, 200)}`);
  return ok;
}
// Zara replying inside a group text, only when someone there asks her by name.
async function groupAI(inv: any, who: string, target: string) {
  if (!env("GEMINI_API_KEY") || !target) return;
  await new Promise((ok) => setTimeout(ok, 2500));
  const msgs = await allRows(() => db.from("ob_events").select("type,data,at").eq("invite_id", inv.id).eq("sid", "sms").in("type", ["sms_in", "sms_out"]).order("at", { ascending: true }), 5000);
  const g = msgs.filter((e: any) => e.data?.group).slice(-12);
  const tm = TEAM_PHONES[who];
  const convo = g.map((e: any) => `${e.type === "sms_out" ? "Zara" : (e.data?.from || inv.name)}: ${String(e.data?.text || "").replace(/^\[Group text with [^\]]+\] /, "")}`).join("\n");
  const sys = `You are Zara Fontaine, sales support at Local AI Registry, texting inside an iMessage group with ${inv.name}${tm ? " and " + tm.name : ""}. ${ZARA_VOICE} Someone just asked you something by name. Answer them directly in 1 to 2 short sentences, warm and natural, no emojis, no em dashes. If they want to meet or set up a time, offer to find a time and include this booking link exactly: ${inv.code ? repLink(inv.code) : bookFor(inv).url}. Never invent facts, prices or terms. If it is a joke, keep it light and still be useful. Return JSON {"text": string}.`;
  const r = await gemini("group", { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: `Group conversation so far:\n${convo}\n\nWrite Zara's reply to the group.` }] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: 300, temperature: 0.6 } });
  let text = ""; try { text = String(JSON.parse(r.text).text || "").replace(/\u2014/g, ", ").trim(); } catch (_e) { text = ""; }
  if (!text) { await slack(`Zara couldn't answer in the group with ${inv.name}. Someone should reply there.`); return; }
  const ok = await smsSend(target, text);
  await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: ok ? "sms_out" : "sms_fail", ms: 0, data: { text, by: "ai", group: who || "group", err: ok ? undefined : LAST_SMS_ERR } });
  if (!ok) await slack(`Zara's group reply to ${inv.name} didn't send: ${LAST_SMS_ERR.slice(0, 200)}`);
}
// ---------- Zara's memory: one stream and one profile per rep, across text and the app ----------
// Messages: ob_events sid "sms", type sms_in / sms_out (data.ch "app" when it happened in the Sales Ops app).
// Memory: ob_marcus.mem, rewritten after each conversation and coaching message, so nothing is lost when old messages scroll away.
const PTD = (s: string) => new Date(s).toLocaleString("en-US", { timeZone: "America/Los_Angeles", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
export async function marcusMem(invId: string): Promise<any> {
  const { data, error } = await db.from("ob_marcus").select("mem").eq("invite_id", invId).maybeSingle();
  return error ? null : (data?.mem || {});
}
export function memText(m: any) {
  if (!m || !Object.keys(m).length) return "Nothing yet. This is a new rep or a fresh start.";
  const L = (k: string, v: any) => v && (Array.isArray(v) ? v.length : String(v).trim()) ? `${k}: ${Array.isArray(v) ? v.map((x: any) => typeof x === "string" ? x : `${x.what}${x.due ? " (by " + x.due + ")" : ""}`).join("; ") : v}` : "";
  return [L("Who they are", m.summary), L("Goals", m.goals), L("Strengths", m.strengths), L("Working on", m.struggles), L("They said they'd do", m.commitments), L("Already taught", m.taught), L("Teach next", m.next_lesson), L("How they like to be coached", m.style), L("Other facts", m.facts)].filter(Boolean).join("\n");
}
// What the rep has done lately, from every part of the platform.
export async function marcusActivity(inv: any) {
  const since = new Date(Date.now() - 14 * 864e5).toISOString(), out: string[] = [];
  const { data: leads } = await db.from("ob_leads").select("id,business,stage,next_at,next_text,updated_at,at").eq("invite_id", inv.id).eq("archived", false).limit(500);
  const L = leads || [], by: Record<string, number> = {}; for (const l of L) by[l.stage] = (by[l.stage] || 0) + 1;
  out.push(`Leads: ${L.length} total` + (L.length ? " (" + Object.entries(by).map(([k, v]) => `${v} ${k}`).join(", ") + ")" : ""));
  const soon = L.filter((l: any) => l.next_at && Date.parse(l.next_at) > Date.now() && Date.parse(l.next_at) < Date.now() + 3 * 864e5);
  for (const l of soon) out.push(`Coming up: ${l.business}, ${l.next_text || "next step"} on ${PTD(l.next_at)} PT`);
  const stale = L.filter((l: any) => ["talked", "intro", "booked", "proposal", "nego"].includes(l.stage) && Date.now() - Date.parse(l.updated_at || l.at) > 5 * 864e5 && !(l.next_at && Date.parse(l.next_at) > Date.now()));
  if (stale.length) out.push(`Gone quiet 5+ days with no next step: ${stale.slice(0, 5).map((l: any) => l.business).join(", ")}`);
  const nm: Record<string, string> = {}; for (const l of L) nm[l.id] = l.business;
  const { data: tch } = await db.from("ob_lead_touches").select("lead_id,at,source,summary").eq("invite_id", inv.id).gte("at", since).order("at", { ascending: false }).limit(25);
  for (const t of (tch || []).reverse()) out.push(`${PTD(t.at)}: ${nm[t.lead_id] || "a lead"}, ${t.summary}`);
  const { data: tr } = await db.from("ob_events").select("at,data").eq("invite_id", inv.id).eq("type", "click").eq("data->>sec", "training").gte("at", new Date(Date.now() - 60 * 864e5).toISOString()).order("at", { ascending: true }).limit(40);
  if (tr && tr.length) out.push("Training: " + [...new Set(tr.map((e: any) => String(e.data?.text || "")))].slice(-12).join("; "));
  const u = await repUsage(inv).catch(() => null);
  if (u) out.push(u.text);
  const au = await auditStatus(inv).catch(() => null);
  if (au) out.push(au.ready ? "Cleared to run live AI audits from their leads." : `Live AI audits: locked until they finish ${au.reqs.filter((r) => !r.done).map((r) => r.t).join(", ") || "nothing (training done)"}${au.trained && !au.cleared ? "; training is done, next is a practice audit with Bridgette so the team can clear them" : ""}.`);
  out.push(`Their Sales Ops link (to send if they need to get back in${repLocked(inv) ? "; they sign in with Google there" : ""}): ${invLink(inv)}`);
  const goal = Number(inv.profile?.goals?.[weekKey()]) || 0; if (goal) out.push(`Their number this week: ${goal} owners`);
  return out.join("\n");
}
// How the rep uses Sales Ops: visits, time per tab or page, what they read in training, quizzes. From the tracker's events.
const TAB_NAMES: Record<string, string> = { home: "Home", training: "Training", near: "Near me", links: "Leads", wins: "Wins", pay: "Pay", kit: "Marketing", account: "Account" };
async function repUsage(inv: any) {
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const evs = await allRows(() => db.from("ob_events").select("type,page,data,at").eq("invite_id", inv.id).not("sid", "in", "(sms,coach,mail,call)").gte("at", since).order("at", { ascending: true }), 40000);
  const day = (x: string) => ptDate(new Date(x)).toDateString();
  const opens = evs.filter((e: any) => e.type === "open");
  const lastSeen = evs.length ? evs[evs.length - 1].at : "";
  const days14 = new Set(evs.filter((e: any) => Date.now() - Date.parse(e.at) < 14 * 864e5).map((e: any) => day(e.at))).size;
  const mins: Record<string, number> = {}; let m7 = 0;
  for (const e of evs) if (e.type === "tick" && !e.data?.idle && Date.now() - Date.parse(e.at) < 7 * 864e5) {
    const k = e.page === "hub" ? (TAB_NAMES[e.data?.tab] || "Home") : e.page; mins[k] = (mins[k] || 0) + 5 / 60; m7 += 5 / 60;
  }
  const lessons = new Map<string, string>(); for (const e of evs) if (e.type === "lesson") lessons.set(`${e.data?.course}: ${e.data?.lesson}`, e.at);
  const courses: Record<string, { n: number; of: number }> = {};
  for (const e of evs) if (e.type === "lesson") { const c = String(e.data?.course || ""); courses[c] = { n: Math.max(courses[c]?.n || 0, Number(e.data?.n) || 0), of: Number(e.data?.of) || 0 }; }
  const quizzes = evs.filter((e: any) => e.type === "click" && /^Quiz /.test(String(e.data?.text || ""))).map((e: any) => String(e.data.text));
  const pages: Record<string, number> = {}; for (const e of evs) if (e.type === "depth" && e.page !== "hub") pages[e.page] = Math.max(pages[e.page] || 0, Number(e.data?.pct) || 0);
  const tr = inv.profile?.training || {}, passed = Object.entries(tr).filter(([, v]: any) => (v?.best || 0) >= 80).map(([k]) => k);
  const ago = (x: string) => { const d = Math.floor((Date.now() - Date.parse(x)) / 864e5); return d <= 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`; };
  const sum = {
    last_seen: lastSeen, last_seen_ago: lastSeen ? ago(lastSeen) : "never (in the last 30 days)", days_active_14: days14, visits_30: opens.length,
    minutes_7: Math.round(m7), by_area: Object.entries(mins).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => [k, Math.round(v)]),
    courses: Object.entries(courses).map(([c, v]) => [c, v.n, v.of]), lessons_read: lessons.size, quizzes: quizzes.slice(-8), passed,
    pages: Object.entries(pages).map(([k, v]) => [k, v]),
  };
  const lines = [
    `Last on Sales Ops: ${sum.last_seen_ago}. Active ${days14} of the last 14 days, ${opens.length} visits in 30 days, about ${sum.minutes_7} minutes in the last 7 days.`,
    sum.by_area.length ? "Time in the last 7 days: " + sum.by_area.map(([k, v]) => `${k} ${v} min`).join(", ") : "",
    sum.courses.length ? "Training courses read: " + sum.courses.map(([c, n, of]) => `${c} (${n} of ${of} lessons)`).join("; ") : "Hasn't opened a training course in the last 30 days.",
    passed.length ? `Quizzes passed: ${passed.length}` : "",
    quizzes.length ? "Recent quiz scores: " + quizzes.slice(-4).join("; ") : "",
    sum.pages.length ? "Onboarding pages read (furthest scroll): " + sum.pages.map(([k, v]) => `${k} ${v}%`).join(", ") : "",
  ].filter(Boolean);
  return { sum, text: lines.join("\n") };
}
// "mail" adds the emails she sent, so what she remembers covers every way she wrote to them, not only texts.
async function marcusMsgs(invId: string, n = 40, mail = false) {
  const { data } = await db.from("ob_events").select("type,data,at").eq("invite_id", invId).in("sid", mail ? ["sms", "mail"] : ["sms"]).in("type", ["sms_in", "sms_out", ...(mail ? ["mail_out"] : [])]).order("at", { ascending: false }).limit(n);
  return (data || []).reverse();
}
const msgLine = (e: any) => e.type === "mail_out" ? `[${PTD(e.at)} PT, email] MARCUS: ${String(e.data?.subject || "")}. ${String(e.data?.text || "").slice(0, 600)}` : `[${PTD(e.at)} PT, ${e.data?.ch === "app" ? "in the app" : e.data?.group ? "group text" : "text"}] ${e.type === "sms_in" ? "REP" : e.data?.by && !["auto", "ai", "fallback", "coach"].includes(e.data.by) ? "TEAM (as Zara)" : "MARCUS"}: ${String(e.data?.text || "").slice(0, 600)}${photoTag(e.data)}`;
// After a conversation or a coaching message: fold what happened into the rep's memory.
async function marcusRemember(inv: any) {
  if (!env("GEMINI_API_KEY")) return;
  const old = await marcusMem(inv.id); if (old === null) return;   // table not there yet
  const msgs = await marcusMsgs(inv.id, 16, true), act = await marcusActivity(inv);
  const sys = `You keep the long-term memory of Zara Fontaine, the sales coach and trainer for a commission sales rep. Update the memory from the newest messages and activity. Keep everything still true from the old memory; drop what is done or no longer true. Be specific and short. Plain words. Return JSON only:
{"summary": "2 to 3 sentences: who they are, background, where they are in their journey",
 "goals": [up to 5 short strings], "strengths": [up to 5], "struggles": [up to 5, what they're working on or stuck on],
 "commitments": [up to 6 {"what": "...", "due": "YYYY-MM-DD or empty"} things the rep said they'd do; drop ones done],
 "taught": [up to 25 short topic names Zara has already taught or covered, keep old ones],
 "next_lesson": "one topic from the training to teach next, not already taught",
 "mood": {"score": 0-100, "word": "one word like Warm, Excited, Unsure, Quiet, Upset", "why": [up to 3 short reasons from what they actually did or said lately]},
 "style": "how they like to be coached, one line", "facts": [up to 8 useful personal or work facts they shared],\n ${LATER}}\nIt is ${new Date().toISOString()} now.`;
  const prompt = `Rep: ${inv.name}. Signed: ${inv.signed_at ? "yes" : "no"}.\n\nOld memory (JSON):\n${JSON.stringify(old).slice(0, 6000)}\n\nNewest messages (oldest first):\n${msgs.map(msgLine).join("\n")}\n\nTheir activity:\n${act}\n\nTraining topics available: ${MARCUS_TOPICS}`;
  const g = await gemini("marcus-mem", { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1400, temperature: 0.2 } });
  if (!g.ok) return;
  let m: any; try { m = JSON.parse(g.text.replace(/^```(json)?|```$/g, "").trim()); } catch { return; }
  if (!m || typeof m !== "object") return;
  const arr = (v: any, n: number) => (Array.isArray(v) ? v : []).slice(0, n);
  const mem = { summary: String(m.summary || old.summary || "").slice(0, 600), goals: arr(m.goals, 5), strengths: arr(m.strengths, 5), struggles: arr(m.struggles, 5), commitments: arr(m.commitments, 6), taught: [...new Set([...arr(old.taught, 40), ...arr(m.taught, 25)].map(String))].slice(-40), next_lesson: String(m.next_lesson || "").slice(0, 120), style: String(m.style || old.style || "").slice(0, 200), facts: arr(m.facts, 8),
    mood: m.mood?.word ? { score: Math.max(0, Math.min(100, Math.round(Number(m.mood.score) || 50))), word: String(m.mood.word).slice(0, 14), why: arr(m.mood.why, 3).map((x: any) => String(x).slice(0, 80)), at: new Date().toISOString(), log: [...(old.mood?.log || []), [Date.now(), Math.round(Number(m.mood.score) || 50)]].slice(-20) } : old.mood || {} };
  await db.from("ob_marcus").upsert({ invite_id: inv.id, mem, updated_at: new Date().toISOString() });
  await laterForRep(inv, m.later).catch((e) => console.log("later", e));
}
const MARCUS_TOPICS = "How AI search works; How AI really finds answers; How practices make money; Why practices struggle and how AI helps; The 11 spokes; Stats to memorize; Getting past the front desk; The first conversation; Follow-up that books calls; Objection handling; The warm list; The 10-second phone demo; The 'I know a guy' segue; The guarantee line; Price counters; The three-way text intro with Steve; Using your booking link; LinkedIn and Instagram setup; Logging leads and next steps";
// Once a day per rep (weekdays, business hours): one useful message, or nothing.
async function marcusCoach(limit = 10) {
  if (!env("GEMINI_API_KEY") || env("OB_COACH") === "off") return 0;
  const { data: reps } = await db.from("ob_invites").select("*").not("signed_at", "is", null).eq("archived", false).limit(300);
  const today = ptDate().toDateString(); let n = 0;
  for (const inv of reps || []) {
    if (n >= limit) break;
    if (inv.profile?.held) continue;   // added, but nobody has said hello yet
    if (Date.now() - Date.parse(inv.signed_at) < 2 * 864e5) continue;   // the welcome series covers the first days
    if (await isTeamEmail(inv.email)) continue;
    const msgs = await marcusMsgs(inv.id, 60, true);
    if (msgs.some((e: any) => /_out$/.test(e.type) && ptDate(new Date(e.at)).toDateString() === today)) continue;   // already heard from Zara today
    if (msgs.some((e: any) => e.data?.coach_day === today)) continue;
    const lastIn = msgs.filter((e: any) => e.type === "sms_in").pop();
    if (lastIn && Date.now() - Date.parse(lastIn.at) < 3 * 36e5) continue;
    if (msgs.some((e: any) => e.type === "sms_out" && e.data?.by && !["auto", "ai", "fallback", "coach"].includes(e.data.by) && Date.now() - Date.parse(e.at) < 864e5)) continue;   // the team stepped in
    const quietOuts = (() => { let k = 0; for (const e of [...msgs].reverse()) { if (e.type === "sms_in") break; if (e.data?.by === "coach") k++; } return k; })();
    const lastCoach = msgs.filter((e: any) => e.data?.by === "coach").pop();
    if (quietOuts >= 2 && lastCoach && Date.now() - Date.parse(lastCoach.at) < 5 * 864e5) continue;   // two coaching texts with no reply: give them 5 days
    if (quietOuts >= 4) continue;   // still nothing after that: the team takes it from here
    const mem = await marcusMem(inv.id); if (mem === null) return n;
    n++;
    const act = await marcusActivity(inv), fn = firstName(inv.profile?.preferred || inv.name);
    const sys = `You are Zara Fontaine, the sales coach and trainer for Local AI Registry reps. ${ZARA_VOICE} Once a day you decide whether to reach out to a rep with ONE short, genuinely useful message. Reasons, best first:
0. If they haven't been on Sales Ops in 4 or more days, or never since signing, that's today's message: warm, no guilt, one reason to come back (the next lesson, a lead, their number), and their Sales Ops link from the activity on its own line. If they keep not opening links, tell them to save your contact so links open with one tap.
1. Something timely in their activity: a meeting coming up (give 2 or 3 prep pointers), a proposal being read (nudge to call), a lead gone quiet (suggest the follow-up), a commitment they made that's due, a win to celebrate.
2. Otherwise, teach one small lesson: the "Teach next" topic from their memory, or another topic they haven't been taught, made concrete for their situation. End with a light question or a tiny task so they reply.
3. If nothing is useful today, or they're clearly busy and moving, send nothing.
Text like a warm, sharp human coach: 1 to 3 short sentences, under 450 characters, plain text, no markdown, no em dashes, at most one emoji. Never invent facts, numbers, links, prices or policies. Write any link in full, starting with https://, on its own line. Never mention other reps. Don't repeat something you said in the last week.
Return JSON only: {"send": true|false, "text": "...", "topic": "the lesson topic if you taught one, else empty", "why": "one line for the team"}`;
    const prompt = `Rep's first name: ${fn}\n\nWhat Zara remembers:\n${memText(mem)}\n\nTheir activity:\n${act}\n\nRecent messages (oldest first):\n${msgs.slice(-20).map(msgLine).join("\n")}\n\nTraining topics: ${MARCUS_TOPICS}\n\nTraining notes:\n${MARCUS_KB.slice(0, 9000)}`;
    const g = await gemini("marcus-coach", { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: 600, temperature: 0.6 } });
    let o: any = {}; try { o = g.ok ? JSON.parse(g.text.replace(/^```(json)?|```$/g, "").trim()) : {}; } catch { o = {}; }
    const text = String(o.text || "").replace(/\u2014/g, ", ").replace(/\*\*/g, "").trim().slice(0, 600);
    if (!o.send || !text || /https?:\/\/(?!([a-z0-9-]+\.)*(localairegistry\.com|lumiscognition\.com))/i.test(text)) {
      await db.from("ob_events").insert({ invite_id: inv.id, sid: "coach", page: "", type: "coach_skip", ms: 0, data: { coach_day: today, why: String(o.why || (g.ok ? "nothing useful today" : "AI busy")).slice(0, 200) } });
      continue;
    }
    if (inv.phone && await obStreak(inv.id) < STREAK_MAX - 1) await obText(inv, text, false, 2, "coach");
    else await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: "sms_out", ms: 0, data: { text, by: "coach", ch: "app" } });
    if (o.topic) { const mm = { ...(mem || {}) }; mm.taught = [...new Set([...(mm.taught || []), String(o.topic).slice(0, 80)])].slice(-40); await db.from("ob_marcus").upsert({ invite_id: inv.id, mem: mm, updated_at: new Date().toISOString() }); }
  }
  return n;
}
async function marcusAI(inv: any, inbound: string, ch: "sms" | "app" = "sms", justSentLink = false): Promise<string> {
  if (env("OB_AUTOREPLY") === "off" || !env("GEMINI_API_KEY") || (ch === "sms" && !inv.phone)) return "";
  const app = ch === "app";
  // One reply path for both: texts go out by text, app messages come back in the app.
  const say = async (text: string, by: string, card = false) => { if (!text) return; if (app) await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: "sms_out", ms: 0, data: { text, by, ch: "app" } }); else await obText(inv, text, card, 3, by); };
  const msgs = await allRows(() => db.from("ob_events").select("type,data,at").eq("invite_id", inv.id).eq("sid", "sms").in("type", ["sms_in", "sms_out"]).order("at", { ascending: true }), 5000);
  // If a person on the team replied from the console in the last 30 minutes, stay quiet and let them handle it.
  if (!app && msgs.some((e: any) => e.type === "sms_out" && e.data?.by && !["auto", "ai", "fallback", "coach"].includes(e.data.by) && Date.now() - new Date(e.at).getTime() < 30 * 6e4)) return "";
  const t = (globalThis as any).OBTermsClean ? null : null; void t;
  const terms: any = await payTerms(inv), lead = Number(terms.pct_lead), meet = lead + Number(terms.pct_meet), close = meet + Number(terms.pct_close);
  // "Yes" to a group-text offer: start it right away, no AI needed.
  const lastOut = [...msgs].reverse().find((e: any) => e.type === "sms_out");
  const offer = lastOut && String(lastOut.data?.text || "").match(/group text with (Bridgette|Steve|Aneesh)/i);
  if (offer && /^\s*(yes|yeah|yep|yup|sure|ok|okay|please|do it|sounds good|absolutely|definitely|y)\b/i.test(inbound) && inbound.length < 60) {
    const who = offer[1].toLowerCase();
    await say(`On it! Starting a group text with ${offer[1]} now.`, "ai");
    await startGroup(inv, who);
    return `On it! Starting a group text with ${offer[1]} now.`;
  }
  const code = await ensureCode(inv);
  const ctx = [
    `Rep: ${inv.name} (first name ${firstName(inv.name)}). Title: ${terms.title || "Practice Growth Partner"}. ${inv.signed_at ? "Signed their agreement." : "Has NOT signed their agreement yet. Their onboarding package: " + obLink(inv.token)}`,
    `Their pay (from their agreement): ${lead}% of every payment from each client they bring in${meet > lead ? `, ${meet}% when they close with Aneesh or Steve` : ""}${close > meet ? `, ${close}% when they close on their own` : ""}, every month the client pays.${Number(terms.pct_intro) > 0 && Number(terms.intro_months) > 0 ? ` Closing bonus: ${terms.pct_intro}% of the first ${terms.intro_months} months on deals they close${Number(terms.intro_solo) ? " on their own, without Aneesh or Steve" : ""}, then the normal rate.` : ""}${Number(terms.bonus_team) > 0 || Number(terms.bonus_solo) > 0 ? ` 3-month bonus: $${Number(terms.bonus_team || 0).toLocaleString("en-US")} once for each client still paying on day 91 with no refund requested, or $${Number(terms.bonus_solo || 0).toLocaleString("en-US")} if they closed it on their own (friends-and-family clients pay 70%).` : ""}${Number(terms.pct_lumis) > 0 ? ` Lumis brand intros: ${terms.pct_lumis}% of first-year cash.` : ""}`,
    ({ "Associate Practice Growth Partner": "Next level: Practice Growth Partner, at 10 Stayers plus Sales Training 101.", "Practice Growth Partner": "Next level: Senior Practice Growth Partner, at 20 Stayers with at least 5 closed on their own." } as Record<string, string>)[String(terms.title || "")] || "",
    inv.signed_at ? `Their dashboard (training, pay calculators, marketing kit, Near me, leads): ${invLink(inv)}` : "They have no dashboard until they sign. Don't mention hub tabs.",
    inv.signed_at ? `Their personal booking link (bookings are credited to them, and the call is with ${bookFor(inv).who}): ${repLink(code)}` : "",
    `Steve's number for three-way texts: (347) 292-9294.`,
  ].join("\n");
  const mails = (await marcusMsgs(inv.id, 40, true)).filter((e: any) => e.type === "mail_out"), convo = [...msgs, ...mails].sort((a: any, b: any) => Date.parse(a.at) - Date.parse(b.at)).slice(-30).map(msgLine).join("\n");
  await setNow("text", `${app ? "Chatting with" : "Texting"} ${firstName(inv.name)}`);
  const known = await briefFor(inv.phone).catch(() => "");
  const mem = await marcusMem(inv.id), actv = inv.signed_at ? await marcusActivity(inv) : "";
  const sys = `You are Zara Fontaine, dedicated sales support for Local AI Registry sales reps. You text reps over iMessage. ${ZARA_VOICE}
Your job: be the best sales coach they've ever had. Answer questions, teach what to say, build confidence, celebrate wins, and keep them moving toward their next intro.

How you text:
- Like a warm, sharp human coach. Short. Usually 1 to 3 sentences, never more than about 450 characters. Plain text only, no markdown, no bullet symbols. At most one emoji, often none. No em dashes.
- Match their energy. If they share a win, celebrate it. If they're nervous, reassure them and give one concrete next step.
- Give tips and tricks from the training: the "I know a guy" segue, the 10-second phone demo, the guarantee line ("And here's the best part. It's guaranteed."), the price counters, the three-way text intro with Steve.
- Be their guide to the hub. Nudge them, one thing at a time, toward what they haven't done yet: Sales Training 101 first, then the Training courses (titles and a certificate signed by Steve and Aneesh); the Marketing tab to add Local AI Registry to LinkedIn (looks great and brings the most intros) and set up Instagram (bio lines, logos, ready posts, repost the Lumis 2026 Wrapped reel); Near me to find businesses AI isn't naming, with a visit plan and proof to show on their phone; Leads to log everyone they talk to so the credit is theirs; adding the hub to their home screen (More, then Add to your home screen). Only for reps who have signed: link straight to a tab by putting #training, #kit, #near or #links at the end of their full dashboard link. Never write a bare #training or similar on its own. If they haven't signed yet, don't send them to hub tabs at all; help them read their package and sign.
- The hub's Home screen has one "Today" card with their next step: write down 10 owners they already know (their warm list), then Zara writes a first text to each one that they send from their own phone, then they pick their number for the week (owners they'll reach out to by Friday). Points come only from real results: 25 per owner they reach, 250 per booked call, 1,000 per close the team confirms. Training earns titles and a certificate, not points. The Wins tab (under More) has real client case studies with ChatGPT screenshots they can show on their phone or text to an owner. Milestones: first lead by day 7, first booked call by day 14, first close by day 45.
- When it helps, point them to the right part of their dashboard or their booking link. Only share links that appear in the context below, written in full starting with https:// on their own line. Never make up links, numbers, prices, dates, stats or policies. The go-to stat: 3 in 4 Google searches for a local business now show an AI answer at the top (Local AI Registry research). Other approved stats (always name the source, use one at a time): AI use to find a local business went from 9% to 52% in one year (SOCi 2026); 45% use ChatGPT or other AI for local recommendations, up from 6% (BrightLocal 2026); 47% of US adults used AI to find a local business last month (Yext 2026); people completely trust AI tools about as much as experts and more than friends and family, 20% vs 19% (BCG); AI visitors are 3x more likely to become leads (Orbit Media, 97 sites); ChatGPT visitors convert 31% higher than regular Google visitors (Visibility Labs); only 1 in 15 sources AI cites is the business's own site (Local AI Registry research). Never say people trust AI more than their best friend.
- Never explain the guarantee's fine print or conditions. "Guaranteed" and stop.
- Pay: talk only about the rep's own pay, from the context below; their agreement wins. Never share what other levels or other reps earn, even if asked; say Aneesh can walk them through it. Their monthly share is paid every month each client pays. The 3-month bonus is paid once for each client still paying on day 91 (a "Stayer"), bigger when they closed it on their own. Anyone can close on their own after passing Bridgette's demo check. They move up a level automatically as their Stayers grow; quote only the next step given in the context, never its pay. Never project or promise earnings.
- Reps don't need Steve for every lead. The intro is the job and the team takes it from there. Reps who passed the demo check and want the bigger 3-month bonus can run the demo and close it themselves.

Team and handoffs:
- Bridgette DeBrino (VP of Marketing and Sales) runs training. Offer a 1:1 with Bridgette when they want help with training, practice, or confidence. Don't send a calendar link for her.
- Steve Lee (CEO, Local AI Registry) and Aneesh Patel (CEO, Lumis Cognition) are great to meet. Offer to connect them when they have a hot lead, a brand/enterprise lead (that's Aneesh, Lumis), or want to meet leadership.
- To connect someone, FIRST ask "Want me to start a group text with Bridgette (or Steve, or Aneesh)?" Only set action to group_bridgette, group_steve or group_aneesh when the rep clearly said yes to that exact offer in their latest message. When you set it, your reply should say you're starting the group text now.
- Eric Sim (COO) handles payments, payouts, Gusto, access and contracts. For anything about a specific payout amount, a payment problem, contract changes, complaints, legal, or anything you're unsure of: set action to handoff, and fill "ask" so you check with the right person yourself. Say who you're checking with by first name and that you'll text back when you know.
- Anything else you don't know: fill "ask" too. Never guess, and never say "someone will get back to you".
- If their message doesn't need a reply (like "ok", "thanks!", a thumbs up, or a reaction), you may set reply to an empty string.

Return JSON only: {"reply": string, "card": true only if they asked for your contact card (it goes out with this reply), ${SEE}, "action": "none" | "group_bridgette" | "group_steve" | "group_aneesh" | "handoff", "handoff_reason": string, "ask": null or {"who": "eric" (payments, payouts, access, contracts) | "bridgette" (training, marketing) | "steve" (clients, prices) | "aneesh" (Lumis, brands, partner levels), "q": "the 1 question to text them, casual, with every detail they need to answer it"}}

What you know (Sales Training 101, the official training):
${MARCUS_KB}\n\n${CALLS_KB}`;
  const prompt = `Context about this rep:\n${ctx}\n\n${known ? "How you met and what you know:\n" + known + "\n\n" : ""}What you remember about them (your long-term memory, across text and the app):\n${memText(mem)}\n\n${actv ? "What they've been doing:\n" + actv + "\n\n" : ""}Recent messages, oldest first (text and the app are one conversation):\n${convo}\n\nThe rep just ${app ? "messaged you in the Sales Ops app" : "texted"}: "${inbound}"\n\nWrite Zara's next ${app ? "message (it shows in the app; you can be a bit longer if it helps, up to about 700 characters)" : "text"}. You are also their trainer: when it fits, teach one concrete thing.${justSentLink ? " IMPORTANT: seconds ago you already texted them their link and your contact card. Don't send, repeat or mention either one. Only answer what they asked. If there's nothing left to answer, reply is an empty string." : " Don't send a link you already sent in the last few messages."}`;
  const eye = app ? { parts: [], note: "", seen: async () => {} } : await look("ob_events", inv.id);
  const g = await gemini("marcus", { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: prompt + eye.note }, ...eye.parts] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: 900, temperature: 0.6 } });
  if (!g.ok) {
    // Never leave a rep hanging: a short holding text, and the team gets pinged to answer.
    const recent = msgs.some((e: any) => e.type === "sms_out" && e.data?.by === "fallback" && Date.now() - new Date(e.at).getTime() < 30 * 6e4);
    if (!recent) await say("Got it! Give me a few minutes and I'll get right back to you.", "fallback");
    await slack(`Zara couldn't auto-reply to ${inv.name} (AI busy). They said: "${inbound.slice(0, 300)}". Reply from the console: ${consoleLink(inv.id)}`);
    return recent ? "" : "Got it! Give me a few minutes and I'll get right back to you.";
  }
  let out: any = {}; try { out = JSON.parse(g.text.replace(/^```(json)?|```$/g, "").trim()); } catch { return ""; }
  await eye.seen(out.photo);
  let reply = String(out.reply || "").replace(/\*\*/g, "").replace(/\u2014/g, ", ").trim().slice(0, 700);
  // Same link rule as the console: only our own sites.
  const SAFE = /(^|\.)(localairegistry\.com|lumiscognition\.com|calendly\.com)$/i;
  const hosts = (reply.match(/\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:com|net|org|io|ai|co|xyz|app|us|me|tv|info|biz|ly|link|site|online)\b/gi) || []).map((h) => h.replace(/^https?:\/\//i, "").toLowerCase());
  if (hosts.some((h) => !SAFE.test(h))) { await slack(`Zara AI drafted a reply to ${inv.name} with an outside link, so it wasn't sent: "${reply.slice(0, 200)}"`); return ""; }
  // Look like a person: a short pause that scales a little with length (texts only; the app shows a typing dot).
  if (!app) await new Promise((ok) => setTimeout(ok, 1500 + Math.min(5000, reply.length * 20)));
  await say(reply, "ai", !justSentLink && cardToo(out, inbound, reply));
  const act = String(out.action || "none");
  if (/^group_(bridgette|steve|aneesh)$/.test(act)) await startGroup(inv, act.slice(6));
  if (out.ask) await wonderFor(inv, out.ask).catch((e) => console.log("wonder", e));
  if (act === "handoff") {
    await slack(`Zara needs a human for ${inv.name}: ${out.handoff_reason || inbound}`);
    await mailHtml(OB_TEAM(), `Zara handed off ${inv.name}`, obMail(`${esc(firstName(inv.name))} needs a person.`, `<p style="margin:0 0 12px">${esc(String(out.handoff_reason || ""))}</p><p style="margin:0 0 12px;color:#46526A">They wrote: &ldquo;${esc(inbound.slice(0, 600))}&rdquo;</p>`, { href: consoleLink(inv.id), label: "Open the conversation" }, { eyebrow: "Handoff from Zara" }), `${inv.name} needs a person: ${out.handoff_reason}\n\nThey wrote: "${inbound}"\n\n${consoleLink(inv.id)}`);
  }
  if (!app) await marcusRemember(inv).catch((e) => console.log("mem", e));   // the app route does this after answering
  return reply;
}

export async function onboard(route: string, req: Request, url: URL, jsonFn: JsonFn) { json = jsonFn; return await obHandle(route, req, url); }

/* ---------- team onboarding (invites, tracking, e-sign) ----------
   Secrets: GOOGLE_CLIENT_ID (Sign in with Google), TEAM_DOMAINS (comma list of work domains allowed to sign in),
   OB_NOTIFY (comma list of team emails told when someone signs), OB_FROM (sender, on a Resend-verified domain),
   TEXTBEE_KEY + TEXTBEE_DEVICE (texts through your own Android phone) or TEXTBELT_KEY (paid per text). */
const OB_SITE = "https://salesops.localairegistry.com/join/";
const OB_CONSOLE = "https://salesops.localairegistry.com/";
const OB_BOOK = () => env("OB_BOOK_URL") || "https://calendly.com/d/dwc3-qxv-5gg/steve-aneesh";
const repLink = (code: string) => `https://salesops.localairegistry.com/r/${code}`;
// Whoever the rep reports to (picked on the invite) takes the calls from that rep's link.
// Aneesh's reps get the joint Aneesh and Steve calendar. Anyone else's reps go to that person's own calendar.
function bookFor(inv: any): { url: string; who: string; founders: boolean } {
  const m = String(inv?.terms?.reports_to || "").toLowerCase();
  if (m.startsWith("bridgette")) return { url: env("OB_BOOK_BRIDGETTE") || "https://calendly.com/bridgette-localairegistry/30min", who: "Bridgette", founders: false };
  if (m.startsWith("steve")) return { url: env("OB_BOOK_STEVE") || "https://calendly.com/steve-localairegistry/ai-audit", who: "Steve", founders: true };
  if (m.startsWith("eric")) return { url: env("OB_BOOK_ERIC") || "https://calendly.com/eric-localairegistry/30min", who: "Eric", founders: false };
  return { url: OB_BOOK(), who: "Aneesh and Steve", founders: true };
}
const bookLink = (inv: any, code: string) => `${bookFor(inv).url}?utm_source=lair_rep&utm_medium=rep_link&utm_campaign=rep&utm_content=${encodeURIComponent(code)}`;
const consoleLink = (id: string) => `${OB_CONSOLE}?p=${id}`;
// Each signed rep gets a short code for their personal link, e.g. steve7k2.
async function ensureCode(inv: any) {
  if (inv.code) return inv.code;
  const base = String(inv.first_name || inv.name || "rep").toLowerCase().replace(/[^a-z]/g, "").slice(0, 8) || "rep";
  for (let n = 0; n < 6; n++) {
    const c = base + Math.random().toString(36).slice(2, 5);
    const { error } = await db.from("ob_invites").update({ code: c }).eq("id", inv.id).is("code", null);
    if (!error) { const { data } = await db.from("ob_invites").select("code").eq("id", inv.id).single(); if (data?.code) { inv.code = data.code; return data.code; } }
  }
  return "";
}
const ptNow = () => { const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })); return { h: d.getHours(), dow: d.getDay() }; };
// ---- Rep scoring, weekly goals and milestones (shared by hub, leaderboard, console and drip) ----
// Points follow the money: a real conversation 25, a booked call 250, a close the team confirmed 1000.
// Names on a rep's warm list (stage "list") earn nothing until they actually reach out. Training earns badges, not points.
const PTS = { lead: 25, booked: 250, close: 1000 };
// A call booked, and every stage after it, counts as booked. Proposal sent and Negotiating sit between Call booked and Signed.
const BOOKED_UP = ["booked", "proposal", "nego", "signed"];
function repScore(leads: any[], calBooked = 0) {
  const real = (leads || []).filter((l) => l.stage !== "list");
  const booked = Math.max(calBooked, real.filter((l) => BOOKED_UP.includes(l.stage)).length);
  const closes = real.filter((l) => l.stage === "signed" && l.confirmed_at).length;
  return { leads: real.length, booked, closes, pending: real.filter((l) => l.stage === "signed" && !l.confirmed_at).length, pts: real.length * PTS.lead + booked * PTS.booked + closes * PTS.close };
}
// Week starts Monday, Pacific time. Key is that Monday's date, e.g. "2026-12-21".
function ptDate(d = new Date()) { return new Date(d.toLocaleString("en-US", { timeZone: "America/Los_Angeles" })); }
function weekKey(d = new Date()) { const p = ptDate(d); p.setDate(p.getDate() - ((p.getDay() + 6) % 7)); return `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, "0")}-${String(p.getDate()).padStart(2, "0")}`; }
function weekStartMs(d = new Date()) { const p = ptDate(d); const off = d.getTime() - p.getTime(); p.setDate(p.getDate() - ((p.getDay() + 6) % 7)); p.setHours(0, 0, 0, 0); return p.getTime() + off; }
// Owners reached this week: leads past the list stage, touched since Monday.
const reachedSince = (leads: any[], ms: number) => (leads || []).filter((l) => l.stage !== "list" && new Date(l.updated_at || l.at).getTime() >= ms).length;
// First-45-days milestones, counted from signing.
const MILESTONES = [{ k: "lead", days: 7, label: "First lead" }, { k: "booked", days: 14, label: "First booked call" }, { k: "close", days: 45, label: "First close" }];
function milestones(inv: any, leads: any[], calBooked = 0) {
  if (!inv.signed_at || inv.profile?.ext) return [];   // people who signed before the platform don't get new-rep deadlines
  const t0 = new Date(inv.signed_at).getTime(), real = (leads || []).filter((l) => l.stage !== "list");
  const firstAt = (arr: any[]) => arr.map((l) => l.updated_at || l.at).sort()[0] || "";
  const done: Record<string, string> = {
    lead: firstAt(real),
    booked: calBooked ? "booked" : firstAt(real.filter((l) => BOOKED_UP.includes(l.stage))),
    close: real.filter((l) => l.stage === "signed" && l.confirmed_at).map((l) => l.confirmed_at).sort()[0] || "",
  };
  return MILESTONES.map((m) => { const due = t0 + m.days * 864e5; return { k: m.k, label: m.label, days: m.days, due: new Date(due).toISOString(), done: !!done[m.k], missed: !done[m.k] && Date.now() > due }; });
}
function calBookedFrom(evs: any[]) {
  const canceled = new Set((evs || []).filter((e) => e.type === "ref_cancel").map((e) => e.data?.uri));
  return (evs || []).filter((e) => e.type === "ref_booked" && !canceled.has(e.data?.uri)).length;
}
const OB_COACH = () => env("OB_COACH") ? env("OB_COACH").split(",").map((x) => x.trim()).filter(Boolean) : OB_TEAM();
async function kvOnce(k: string) {
  // Returns true the first time a key is claimed, so a weekly job runs once even if the hourly cron overlaps.
  const { error } = await db.from("ob_kv").insert({ k, v: {} });
  return !error;
}

// A missed first-45-days milestone goes to the coach once, for a personal nudge (not another automated text).
async function milestoneAlerts() {
  const since = new Date(Date.now() - 50 * 864e5).toISOString();
  const { data: reps } = await db.from("ob_invites").select("*").gte("signed_at", since).eq("archived", false);
  for (const inv of reps || []) {
    if (await isTeamEmail(inv.email)) continue;
    const { data: lds } = await db.from("ob_leads").select("stage,at,updated_at,confirmed_at").eq("invite_id", inv.id).eq("archived", false).limit(1000);
    const refs = await allRows(() => db.from("ob_events").select("type,data").eq("invite_id", inv.id).eq("sid", "ref").in("type", ["ref_booked", "ref_cancel"]), 5000);
    const ms = milestones(inv, lds || [], calBookedFrom(refs)).filter((m) => m.missed);
    if (!ms.length) continue;
    const { data: prev } = await db.from("ob_events").select("data").eq("invite_id", inv.id).eq("type", "milestone_miss");
    const told = new Set((prev || []).map((e: any) => e.data?.k));
    for (const m of ms) {
      if (told.has(m.k)) continue;
      await db.from("ob_events").insert({ invite_id: inv.id, sid: "sys", page: "", type: "milestone_miss", ms: 0, data: { k: m.k, label: m.label, due: m.due } });
      const fn = firstName(inv.profile?.preferred || inv.name), signed = new Date(inv.signed_at).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Los_Angeles" });
      const line = `${inv.name} hasn't hit "${m.label}" yet. They signed ${signed}, and it was due by day ${m.days}.`;
      await slack(`Nudge needed: ${line} A quick personal call or text works best. ${consoleLink(inv.id)}`);
      if (!isTest(inv.name + " " + (inv.phone || ""))) await mailHtml(OB_COACH(), `Nudge ${fn}: no ${m.label.toLowerCase()} yet`, obMail(`${esc(fn)} could use a nudge.`, `<p style="margin:0 0 12px">${esc(line)}</p><p style="margin:0 0 12px;color:#46526A">A quick personal call or text from you works better than another automated text. Ask who they've talked to and help them pick one owner to reach out to today.</p>`, { href: consoleLink(inv.id), label: "Open their profile" }, { eyebrow: "First 45 days" }), `${line}\n\nA quick personal call or text works best.\n\n${consoleLink(inv.id)}`);
    }
  }
}
// Monday summary for the coach: last week's number vs. what they did, this week's number, and anyone behind.
async function coachSummary() {
  const { data: reps0 } = await db.from("ob_invites").select("*").not("signed_at", "is", null).eq("archived", false);
  const reps: any[] = [];
  for (const r of reps0 || []) if (!isTest(r.name + " " + (r.phone || "")) && !(await isTeamEmail(r.email))) reps.push(r);
  if (!reps.length) return;
  const ws = weekStartMs(), lws = ws - 7 * 864e5, lastKey = weekKey(new Date(lws + 36e5 * 12)), wk = weekKey();
  const rows: string[] = [], plain: string[] = [];
  for (const r of reps) {
    const { data: lds } = await db.from("ob_leads").select("stage,at,updated_at,confirmed_at").eq("invite_id", r.id).eq("archived", false).limit(1000);
    const L = lds || [];
    const lastN = L.filter((l: any) => l.stage !== "list" && (t => t >= lws && t < ws)(new Date(l.updated_at || l.at).getTime())).length;
    const lastGoal = Number(r.profile?.goals?.[lastKey]) || 0, goal = Number(r.profile?.goals?.[wk]) || 0, sc = repScore(L);
    const missed = milestones(r, L).filter((m) => m.missed).map((m) => m.label);
    const flag = (!lastGoal ? "No number set" : lastN >= lastGoal ? "Hit it" : "Short") + (missed.length ? ` · Missed: ${missed.join(", ")}` : "");
    rows.push(`<tr><td style="padding:8px 10px 8px 0;border-top:1px solid #E5E8EE"><b>${esc(r.name)}</b><br><span style="color:#8C94A3">${esc(flag)}</span></td><td style="padding:8px 10px;border-top:1px solid #E5E8EE;text-align:center">${lastN}${lastGoal ? " of " + lastGoal : ""}</td><td style="padding:8px 10px;border-top:1px solid #E5E8EE;text-align:center">${goal || "Not set"}</td><td style="padding:8px 0;border-top:1px solid #E5E8EE;text-align:right">${sc.pts}</td></tr>`);
    plain.push(`${r.name}: last week ${lastN}${lastGoal ? " of " + lastGoal : ""}, this week ${goal || "not set"}, ${sc.pts} pts. ${flag}`);
  }
  const table = `<table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="color:#8C94A3;font-size:12px;text-align:left"><th style="padding:0 10px 6px 0">Rep</th><th style="padding:0 10px 6px">Last week</th><th style="padding:0 10px 6px">This week</th><th style="padding:0 0 6px;text-align:right">Points</th></tr>${rows.join("")}</table>`;
  await mailHtml(OB_COACH(), `Rep check-ins for the week of ${wk}`, obMail("This week's rep check-ins.", `<p style="margin:0 0 14px">One 15-minute check-in each. Ask what they did against their number, and help them pick this week's. Anyone "Short" or with a missed milestone first.</p>${table}`, { href: OB_CONSOLE, label: "Open the console" }, { eyebrow: "Monday check-ins" }), plain.join("\n"));
  await slack(`Monday rep check-ins (week of ${wk}):\n${plain.join("\n")}`);
}

// Google Places (New), server side only. The key lives in the GOOGLE_MAPS_KEY secret and is locked to Places.
// Cliq's KOL feed (Marga's read-only API, resource `kols`): Tier 1 KOLs on public record with their place. Read with a
// Marga token held as the CLIQ_TOKEN secret; held in memory for six hours per worker, since it changes slowly and the API
// allows 120 calls a minute per token. Returns null when the token isn't set or Cliq can't be reached.
let CLIQ_CACHE: { at: number; rows: any[] } | null = null;
async function cliqKols(): Promise<any[] | null> {
  const token = env("CLIQ_TOKEN"); if (!token) return null;
  if (CLIQ_CACHE && Date.now() - CLIQ_CACHE.at < 6 * 36e5) return CLIQ_CACHE.rows;
  const base = (env("CLIQ_URL") || "https://cliq.margapartners.com").replace(/\/+$/, "");
  const rows: any[] = []; let cursor = "";
  for (let i = 0; i < 20; i++) {
    const r = await fetch(`${base}/api/v1/kols?limit=500${cursor ? "&cursor=" + encodeURIComponent(cursor) : ""}`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } }).catch(() => null);
    if (!r || !r.ok) { console.log("cliq kols", r ? r.status : "unreachable"); return CLIQ_CACHE ? CLIQ_CACHE.rows : null; }
    const j: any = await r.json().catch(() => ({}));
    for (const k of j.data || []) if (Number.isFinite(Number(k.latitude)) && Number.isFinite(Number(k.longitude))) rows.push({ ...k, latitude: Number(k.latitude), longitude: Number(k.longitude) });
    if (!j.next) break; cursor = String(j.next);
  }
  CLIQ_CACHE = { at: Date.now(), rows };
  return rows;
}

export async function places(path: string, body: unknown, fields: string) {
  if (!env("GOOGLE_MAPS_KEY")) return { error: "maps_off" };
  const r = await fetch("https://places.googleapis.com/v1/" + path, { method: "POST", headers: { "content-type": "application/json", "X-Goog-Api-Key": env("GOOGLE_MAPS_KEY"), "X-Goog-FieldMask": fields }, body: JSON.stringify(body) }).catch(() => null);
  if (!r) return { error: "no_response" };
  const j = await r.json().catch(() => ({}));
  if (!r.ok) console.log("places error", r.status, JSON.stringify(j).slice(0, 300));
  return r.ok ? j : { error: "places_" + r.status };
}
export const OB_DOMAINS = () => (env("TEAM_DOMAINS") || "localairegistry.com,lumiscognition.com").split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
// Console access: anyone on a team domain, plus personal accounts added to ob_team (e.g. a co-founder who uses Gmail).
export async function isTeamEmail(em: string) {
  em = String(em || "").toLowerCase();
  if (!em) return false;
  if (OB_DOMAINS().includes(em.split("@")[1] || "")) return true;
  const { data } = await db.from("ob_team").select("email").eq("email", em).maybeSingle();
  return !!data;
}
// The front page. Each agent is only open to the people named here, and the server checks it, not just the page.
const LEADERS = ["eric", "aneesh", "steve", "bridgette"];
const AGENTS = [
  { id: "zara", name: "Zara Fontaine", job: "Sales operations", does: "Welcomes, trains and texts your sales team.", who: LEADERS, lock: false },
  { id: "erika", name: "Erika", job: "Operations", does: "Keeps track of money and daily operations.", who: ["eric"], lock: true },
  { id: "marcus", name: "Marcus", job: "SEO and AEO delivery", does: "Does the work we promise clients, so AI names them.", who: LEADERS, lock: true },
  { id: "sarah", name: "Sarah", job: "Marketing", does: "Runs DaisyChain. She mails handwritten postcards.", who: LEADERS, lock: true },
];
// Which leader is signed in: by work address, or by a personal account on the team list that belongs to a leader's own phone.
async function leaderOf(email: string): Promise<string> {
  const em = String(email || "").toLowerCase(), [u, d] = em.split("@");
  if (OB_DOMAINS().includes(d || "")) return LEADERS.includes(u) ? u : "";
  const { data: t } = await db.from("ob_team").select("email").eq("email", em).maybeSingle(); if (!t) return "";
  const { data: iv } = await db.from("ob_invites").select("phone").eq("email", em).eq("archived", false).limit(5);
  return Object.keys(TEAM_PHONES).find((k) => (iv || []).some((i: any) => i.phone && i.phone === TEAM_PHONES[k].phone)) || "";
}
const NOT_OPEN = "Only Eric, Aneesh, Steve and Bridgette can open this.";
const OB_TEAM = () => env("OB_NOTIFY").split(",").map((d) => d.trim()).filter(Boolean);
const OB_FROM = () => env("OB_FROM") || env("MAIL_FROM");
export const esc = (s: string) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
export const firstName = (n: string) => String(n || "").trim().split(/\s+/)[0] || "there";
async function mailHtml(to: string | string[], subject: string, html: string, text: string, replyTo: string | string[] = "", cc: string[] = []) {
  if (!env("RESEND_KEY") || !to || (Array.isArray(to) && !to.length)) return false;
  if (isTest(subject) || isTest(String(to))) return true;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + env("RESEND_KEY"), "content-type": "application/json" },
    body: JSON.stringify({ from: OB_FROM(), to, subject, html, text, ...(replyTo?.length ? { reply_to: replyTo } : {}), ...(cc.length ? { cc } : {}) }) }).catch(() => null);
  if (r?.ok) await heal("mail").catch(() => null); else if (r) { const e = await r.clone().text().catch(() => ""); if (needsMoney(r.status, e)) await trip("mail", e).catch(() => null); }
  return !!r && r.ok;
}
const deskLinux = (ua: string) => /Linux/.test(ua) && !/Android/.test(ua), robot = (ua: string, tz: string) => /Headless|bot\b|crawl|spider|preview|python|curl/i.test(ua) || (deskLinux(ua) && /^(UTC|Etc\/|)/.test(tz) && !/^[A-Z][a-z]+\/[A-Z]/.test(tz.replace(/^Etc\/.*/, "")));
// Signed in to the console and it isn't their own link.
async function staffLook(tok: string, inv: any) {
  if (tok.length < 12) return false; const { data: s } = await db.from("ob_sessions").select("email").eq("token", tok).maybeSingle(); if (!s?.email) return false;
  const em = String(s.email).toLowerCase(), k = await leaderOf(em); if (!k && !OB_DOMAINS().includes(em.split("@")[1])) return false; return !(em === String(inv.email || "").toLowerCase() || (k && TEAM_PHONES[k]?.phone && TEAM_PHONES[k].phone === inv.phone));
}
// Once, for visits saved before that check. Our own computers are the ones that open our own links (same window, screen and
// time zone). Those rows get "x_" in front of their type, so nothing counts them and nothing is lost.
export async function cleanVisits() {
  const { data: iv } = await db.from("ob_invites").select("id,name,email,phone,first_open_at,sent_at").limit(500), all = await allRows(() => db.from("ob_events").select("id,invite_id,sid,ua,data,at").eq("type", "open").order("at", { ascending: true }), 50000), by = new Map((iv || []).map((i: any) => [i.id, i]));
  const sig = (e: any) => [/iPhone|iPad/.test(e.ua || "") ? "ios" : /Mac/.test(e.ua || "") ? "mac" : /Windows/.test(e.ua || "") ? "win" : "x", e.data?.vp, e.data?.screen, e.data?.tz].join("|"), boss = (i: any) => Object.keys(TEAM_PHONES).find((k) => TEAM_PHONES[k].phone && TEAM_PHONES[k].phone === i?.phone) || "";
  const ours: Record<string, string> = {}; for (const e of all) { const b = boss(by.get(e.invite_id)); if (b && !sig(e).startsWith("ios")) ours[sig(e)] ||= b; }
  const out: Record<string, any> = {};
  for (const i of iv || []) {
    const mine = all.filter((e: any) => e.invite_id === i.id), me = boss(i), bad = mine.filter((e: any) => robot(e.ua || "", String(e.data?.tz || "")) || (ours[sig(e)] && ours[sig(e)] !== me && !me)), sids = [...new Set(bad.map((e: any) => e.sid))]; if (!sids.length) continue;
    const rows = await allRows(() => db.from("ob_events").select("id,type").eq("invite_id", i.id).in("sid", sids).order("id", { ascending: true }), 50000), kinds: Record<string, number[]> = {}; for (const r of rows) if (!String(r.type).startsWith("x_")) (kinds[r.type] ||= []).push(r.id);
    for (const [k, ids] of Object.entries(kinds)) for (let n = 0; n < ids.length; n += 200) await db.from("ob_events").update({ type: ("x_" + k).slice(0, 20) }).in("id", ids.slice(n, n + 200));
    const first = mine.find((e: any) => !sids.includes(e.sid))?.at || null; await db.from("ob_invites").update({ first_open_at: first }).eq("id", i.id); out[i.name] = { dropped: sids.length, kept: new Set(mine.map((e: any) => e.sid)).size - sids.length, first };
  }
  return { ok: true, out };
}
// The first emails went out before copies were kept. Resend, the service that sent them, still has the real ones, so get those.
// Matched by address and minute. Nothing is ever made up: what Resend doesn't have stays missing.
export async function mailBack() {
  const H = { authorization: "Bearer " + env("RESEND_KEY") }, get = async (p: string) => { const r = await fetch("https://api.resend.com/emails" + p, { headers: H }).catch(() => null), j: any = r ? await r.json().catch(() => null) : null; return r?.ok ? j : { error: String(j?.message || r?.status || "no answer") }; };
  const { data: iv } = await db.from("ob_invites").select("id,name,email,sent_at,email_sent").eq("email_sent", true).limit(300), { data: ev } = await db.from("ob_events").select("invite_id,data").eq("sid", "mail").eq("type", "mail_out").limit(2000);
  const need = (iv || []).filter((i: any) => i.email && !(ev || []).some((e: any) => e.invite_id === i.id && /(package|dashboard) is ready$/.test(e.data?.subject || ""))); if (!need.length) return { ok: true, found: 0, missing: [] };
  const all: any[] = []; let after = "", why = "";
  for (let n = 0; n < 12; n++) { const j = await get(`?limit=100${after ? "&after=" + after : ""}`); if (j.error) { why = j.error; break; } all.push(...(j.data || [])); if (!j.has_more || !j.data?.length) break; after = j.data[j.data.length - 1].id; await new Promise((y) => setTimeout(y, 600)); }
  const missing: string[] = []; let found = 0;
  for (const i of need) {
    const to = String(i.email).toLowerCase(), m = all.find((x) => (Array.isArray(x.to) ? x.to : [x.to]).some((t: string) => String(t).toLowerCase().includes(to)) && /(package|dashboard) is ready$/.test(x.subject || "") && Math.abs(Date.parse(x.created_at) - Date.parse(i.sent_at)) < 3 * 864e5), f = m ? await get("/" + m.id) : null;
    const text = String(f?.text || String(f?.html || "").replace(/<(style|title)[\s\S]*?<\/\1>/g, "").replace(/<\/(tr|p|div|td)>/g, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[ \t]+/g, " ").replace(/\s*\n\s*\n\s*/g, "\n\n").trim());
    if (!f || f.error || !text) { missing.push(i.name); continue; }
    await db.from("ob_events").insert({ invite_id: i.id, sid: "mail", page: "", type: "mail_out", ms: 0, at: new Date(m.created_at).toISOString(), data: { subject: f.subject, text: text.replace(/([?&]t=)[\w.-]+/g, "$1...").slice(0, 3000), to: i.email, from: String(f.from || "").replace(/\s*<.*$/, "").replace(/"/g, ""), ...(f.cc?.length ? { cc: f.cc } : {}) } }); found++;
    await new Promise((y) => setTimeout(y, 600));
  }
  return { ok: true, found, missing, seen: all.length, oldest: all.length ? all[all.length - 1].created_at : "", why };
}
// Did it arrive? Resend says delivered, bounced or marked as spam for each email. The texting service says delivered, and read if
// their phone shares that. Checked for everyone who has a package and never opened it. Kept in zara_state "seen", by invite.
export async function receipts(list: any[]): Promise<Record<string, any>> {
  const { data: st } = await db.from("zara_state").select("v").eq("k", "seen").maybeSingle(), old: any = st?.v || {}, out: any = {}; if (!list.length) return out;
  const from = Math.min(...list.map((i) => Date.parse(i.sent_at))) - 36e5, mails: any[] = []; let after = "", sees = false;
  for (let n = 0; n < 5 && env("RESEND_KEY"); n++) {
    const r = await fetch(`https://api.resend.com/emails?limit=100${after ? "&after=" + after : ""}`, { headers: { authorization: "Bearer " + env("RESEND_KEY") }, signal: AbortSignal.timeout(12000) }).catch(() => null), j: any = r?.ok ? await r.json().catch(() => null) : null;
    if (!Array.isArray(j?.data)) break; sees = true; mails.push(...j.data); if (!j.has_more || !j.data.length || Date.parse(j.data.at(-1).created_at) < from) break; after = j.data.at(-1).id; await new Promise((y) => setTimeout(y, 600));
  }
  const RANK2 = ["queued", "scheduled", "sent", "delivery_delayed", "delivered", "opened", "clicked"], BAD = ["bounced", "complained", "failed", "suppressed", "canceled"];
  for (const i of list) {
    const em = String(i.email || "").toLowerCase(), mine = em ? mails.filter((m) => (Array.isArray(m.to) ? m.to : [m.to]).some((t: any) => String(t).toLowerCase().includes(em)) && Date.parse(m.created_at) >= Date.parse(i.sent_at) - 36e5).map((m) => String(m.last_event || "sent")) : [];
    const good = mine.filter((x) => !BAD.includes(x)).sort((a, b) => RANK2.indexOf(b) - RANK2.indexOf(a))[0], mail = !em ? "none" : good && RANK2.indexOf(good) >= 4 ? good : mine.find((x) => BAD.includes(x)) || good || (sees && !i.email_sent ? "failed" : old[i.id]?.mail || (i.email_sent ? "sent" : "failed"));
    const { data: ev } = await db.from("ob_events").select("type,at,data").eq("invite_id", i.id).eq("sid", "sms").order("at", { ascending: true }).limit(200), one = (ev || []).filter((e: any) => !e.data?.group), has = (t: string) => one.some((e: any) => e.type === t);
    let text = !i.phone ? "none" : has("sms_in") ? "answered" : has("sms_read") ? "read" : has("sms_delivered") ? "delivered" : has("sms_out") ? "sent" : has("sms_fail") ? "failed" : "none";
    if (["sent", "delivered"].includes(text)) for (const k of lineKeys()) {
      const m = await fetch(`https://api.blooio.com/v2/api/chats/${encodeURIComponent(normPhone(i.phone))}/messages?direction=outbound&limit=10`, { headers: { authorization: `Bearer ${k}` }, signal: AbortSignal.timeout(8000) }).then((x) => x.ok ? x.json() : null).catch(() => null), S = (m?.messages || []).map((x: any) => x.time_read ? "read" : String(x.status || (x.time_delivered ? "delivered" : "")).toLowerCase());
      if (S.includes("read")) text = "read"; else if (S.includes("delivered")) text = "delivered"; else if (S.length && S.every((x: string) => x === "failed")) text = "failed"; if (S.length) break;
    }
    out[i.id] = { mail, text, link: one.some((e: any) => e.type === "sms_out" && /\/join\//.test(String(e.data?.text || ""))), at: new Date().toISOString(), told: old[i.id]?.told || "", hush: old[i.id]?.hush || "" };
  }
  await db.from("zara_state").upsert({ k: "seen", v: out, at: new Date().toISOString() }); return out;
}
// Every email to a partner goes on their timeline, sent or not.
export async function mailPerson(inv: any, subject: string, html: string, text: string, replyTo: string | string[] = "", cc: string[] = []) {
  const ok = await mailHtml(inv.email, subject, html, text, replyTo, cc);
  if (inv.id) await db.from("ob_events").insert({ invite_id: inv.id, sid: "mail", page: "", type: ok ? "mail_out" : "mail_fail", ms: 0, data: { subject, text: text.replace(/([?&]t=)[\w.-]+/g, "$1...").slice(0, 1500), to: inv.email, ...(cc.length ? { cc } : {}) } }).then(() => null, () => null);
  return ok;
}
function obMail(title: string, bodyHtml: string, cta?: { href: string; label: string }, opts: { eyebrow?: string; lead?: string; after?: string } = {}) {
  // Matches the onboarding site: white card, real logo lockups, coral-dot eyebrow, two-tone Hanken headline, pill button.
  const F = "'Hanken Grotesk',Arial,Helvetica,sans-serif", E = "'Bricolage Grotesque',Arial,Helvetica,sans-serif";
  const btn = cta ? `<tr><td align="center" style="padding:26px 0 6px"><a href="${cta.href}" style="display:inline-block;background:#1F4FE0;color:#ffffff;text-decoration:none;font:700 16px/1 ${F};padding:17px 30px;border-radius:999px">${esc(cta.label)}</a></td></tr>` : "";
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700&family=Hanken+Grotesk:wght@400;600;700&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:#F4F1EA"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F1EA"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" align="center" width="560" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;margin:0 auto;background:#ffffff;border-radius:22px;border:1px solid #E4DCCB">
<tr><td style="padding:6px 6px 0"><img src="https://salesops.localairegistry.com/email-header-lair.png" width="548" alt="Local AI Registry" style="display:block;width:100%;max-width:548px;height:auto;border:0;border-radius:18px 18px 0 0"></td></tr>
<tr><td style="padding:0 32px"><div style="height:1px;background:#EFE9DD;line-height:1px;font-size:1px">&nbsp;</div></td></tr>
<tr><td align="center" style="padding:34px 32px 6px;text-align:center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${opts.eyebrow ? `<tr><td align="center" style="font:700 12px/1 ${E};letter-spacing:2.4px;text-transform:uppercase;color:#1F4FE0;padding-bottom:16px"><span style="color:#FF5A3C;font-size:14px">&#9679;</span>&nbsp; ${esc(opts.eyebrow)}</td></tr>` : ""}
<tr><td align="center" style="font:400 30px/1.2 ${F};color:#0B1A2E;letter-spacing:-.4px;padding-bottom:18px">${opts.lead ? `<span style="color:#8C94A3">${opts.lead}</span> ` : ""}${title}</td></tr>
<tr><td align="center" style="font:400 17px/1.6 ${F};color:#46526A">${bodyHtml}</td></tr>${btn}
${opts.after ? `<tr><td style="padding:26px 0 0">${opts.after}</td></tr>` : ""}</table></td></tr>
<tr><td align="center" style="padding:30px 32px 30px;font:400 12px/1.7 ${F};color:#8C94A3;text-align:center">Local AI Registry<br>9891 Irvine Center Drive, Irvine, CA 92618<br>Front desk (213) 928-2348</td></tr>
</table></td></tr></table></body></html>`;
}
const obLink = (t: string) => `${OB_SITE}?t=${t}`;
const OB_CONTACT = () => env("OB_SMS_NAME") || "Zara Fontaine, Local AI Registry";
// Blooio only allows plain text until the person replies, so the first text has no link or card.
// Blooio allows only plain text until the person replies, so the hello asks a real question. Any reply unlocks the link and card.
const obSms = (inv: any) => `Hey ${firstName(inv.name)}! It's Zara from Local AI Registry... ${inv.invited_by_name && !/zara/i.test(inv.invited_by_name) ? firstName(inv.invited_by_name) + " asked me to get you all set up" : "I'm here to get you all set up"}. I just emailed your onboarding package to ${inv.email}. Want me to text it to you here too, with my contact info?`;
// Sent automatically once, the first time they reply: the link and the contact card.
const obLinkSms = (inv: any) => `Here you go!${repLocked(inv) ? "" : " This link is just yours, so keep it to yourself"}\n\n${invLink(inv)}\n\nAnd here's my contact info, so you know it's me.`;
const obHelloSms = (inv: any) => `Hey ${firstName(inv.name)}! It's Zara from Local AI Registry... ${inv.invited_by_name && !/zara/i.test(inv.invited_by_name) ? firstName(inv.invited_by_name) + " asked me to say hi and get you your dashboard" : "just saying hi and getting you your dashboard"}. You already signed with us, so there's nothing to fill out. Want me to text you the link?`;
const obHubSms = (inv: any) => inv.profile?.ext ? `Here's your dashboard, ${firstName(inv.name)}\n\n${invLink(inv)}\n\nYour booking link, leads and training are all in there. Your pay stays just like you signed it. Text me anytime!` : `${firstName(inv.name)}!! You're officially in, congrats 🎉 Here's your hub\n\n${invLink(inv)}\n\nFirst thing... jot down 10 owners you already know on the home screen, and I'll write the first text to each one for you. Who's the first one that comes to mind?`;
// Follow-ups after signing: a hub tour, one tab at a time. Sent by ob-drip during Zara's hours, once each.
// A step the rep already did is skipped. Links only go out once they've replied (Blooio blocks links before that).
const hubTab = (inv: any, tab: string) => `${invLink(inv)}#${tab}`;
type Drip = { n: number; hours: number; skip?: (inv: any, x: { leads: number }) => boolean; text: (inv: any, link: boolean) => string };
const OB_DRIP: Drip[] = [
  { n: 1, hours: 20, skip: (inv) => Object.values(inv.profile?.training || {}).some((v: any) => Number(v?.best) >= 80),
    text: (inv, l) => `Morning ${firstName(inv.name)}! Start with Sales Training 101 (about 20 minutes), then take the short courses. Pass 3 to get a certificate signed by Steve and Aneesh.${l ? " " + hubTab(inv, "training") : " It's all in the Training tab of your hub."}` },
  { n: 2, hours: 44, text: (inv, l) => `Quick win that brings in the most intros: add Local AI Registry to your LinkedIn. The headline, about section and post are written for you, just copy and paste. Makes you look like a pro.${l ? " " + hubTab(inv, "kit") : " It's in the Marketing tab."}` },
  { n: 3, hours: 68, text: (inv, l) => `Your Instagram can work for you too. The Marketing tab has bio lines, logos and ready-made posts with your number on them. Easiest first move: repost the Lumis 2026 Wrapped reel.${l ? " " + hubTab(inv, "kit") : ""}` },
  { n: 4, hours: 116, skip: (_inv, x) => x.leads > 0, text: (inv, l) => `Want your first lead this week? Open Near me. It shows businesses near you that AI isn't naming, with a step by step visit plan and the proof to show them on your phone.${l ? " " + hubTab(inv, "near") : ""}` },
  { n: 5, hours: 164, text: (inv, l) => `How's it going, ${firstName(inv.name)}? Talked to anyone yet? Log them in Leads so the credit's yours, or text me a name and I'll help you with exactly what to say.${l ? " " + hubTab(inv, "links") : ""}` },
];
const obCongratsSms = (inv: any) => `Congrats ${firstName(inv.name)}, you're officially in! Look out for Bridgette (sales training) and Eric (payments, setup and access). They'll be in touch soon.`;
export async function obSendInvite(inv: any) {
  const f = esc(firstName(inv.name)), by = esc(inv.invited_by_name || "The team");
  const F = "'Hanken Grotesk',Arial,Helvetica,sans-serif";
  const row = (n: string, t: string) => `<tr><td width="34" valign="top" style="padding:7px 0"><span style="display:inline-block;width:24px;height:24px;border-radius:50%;background:#1F4FE0;color:#fff;font:700 12px/24px ${F};text-align:center">${n}</span></td><td align="left" style="padding:7px 0;font:400 15px/1.5 ${F};color:#0B1A2E;text-align:left">${t}</td></tr>`;
  const inside = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F1EA;border-radius:16px;text-align:left"><tr><td align="left" style="padding:20px 22px;text-align:left"><div style="font:700 13px/1 ${F};color:#0B1A2E;padding-bottom:8px;text-align:left">What's inside</div><table role="presentation" align="left" cellpadding="0" cellspacing="0" border="0" style="text-align:left">${row("1", "Who we are and why it works")}${row("2", "How you get paid")}${row("3", "How to talk about what we do")}${row("4", "Your agreement, ready to sign")}</table></td></tr></table>
<p style="margin:20px 0 0;font:400 14px/1.6 ${F};color:#46526A;text-align:center">Zara Fontaine, your dedicated sales support, will text you to say hi. Save her number so you always know it's her.</p>`;
  const html = obMail(`This is the beginning of the rest of your life.`,
    `${by} put together a custom onboarding package just for you. Take it at your own pace. Everything is in one place.`,
    { href: invLink(inv), label: "Open your package" }, { eyebrow: "Your onboarding package", lead: `Welcome, ${f}.`, after: inside });
  const text = `Welcome, ${firstName(inv.name)}. This is the beginning of the rest of your life.\n\n${inv.invited_by_name || "The team"} put together a custom onboarding package just for you: who we are, how you get paid, how to talk about what we do, and your agreement.\n\n${obLink(inv.token).replace("https://", "")}\n\nLocal AI Registry`;
  return await mailPerson(inv, `${firstName(inv.name)}, your onboarding package is ready`, html, text, inv.invited_by_email || "");
}

// People who signed with us before this platform: no pitch and nothing to sign. Just hello and their dashboard.
async function obSendDash(inv: any) {
  const f = firstName(inv.name);
  return await mailPerson(inv, `${f}, your dashboard is ready`, obMail("Your dashboard is ready.",
    `Your booking link, leads and training are all in one place. You already signed with us, so there's nothing to fill out. Your pay stays the same.`,
    { href: invLink(inv), label: "Open your dashboard" }, { eyebrow: "Your dashboard", lead: `Hi, ${esc(f)}.`, after: `<p style="margin:0;font:400 14px/1.6 'Hanken Grotesk',Arial,Helvetica,sans-serif;color:#46526A;text-align:center">Need a hand? Zara Fontaine is your sales support. Text her any time.</p>` }),
    `Hi, ${f}. Your dashboard is ready.\n\nYour booking link, leads and training are all in one place. You already signed with us, so there's nothing to fill out. Your pay stays the same.\n\n${invLink(inv).replace("https://", "")}\n\nLocal AI Registry`, inv.invited_by_email || "");
}
// Says hello to someone who was added quietly: their number goes live, then one text and one email.
// Finds the person we already have: same email, same mobile, or the same mobile held back until someone says hello.
export async function sameOne(email: string, phone: string, not = "") {
  const { data } = await db.from("ob_invites").select("id,name,email,phone,signed_at,terms,notes,profile").eq("archived", false).limit(5000), e = String(email || "").trim().toLowerCase(), n = phone ? normPhone(phone) : "";
  return (data || []).find((i: any) => i.id !== not && (e && String(i.email || "").trim().toLowerCase() === e || /^\+1\d{10}$/.test(n) && [i.phone, i.profile?.held?.phone].some((x) => x && normPhone(x) === n))) || null;
}
const twinLine = (i: any) => `We already have ${i.name}. Look in Contacts.${i.profile?.held ? " Nobody has said hello yet, so tap Say hello there." : ""} Nothing was sent.`;
async function obHello(inv: any) {
  const held = inv.profile?.held || {}, profile = { ...(inv.profile || {}) }; delete profile.held;
  const phone = inv.phone || held.phone || "";
  // Claim it first, so two taps can't send two hellos.
  const { data: got } = await db.from("ob_invites").update({ phone, profile, sent_at: new Date().toISOString() }).eq("id", inv.id).not("profile->held", "is", null).select().maybeSingle();
  if (!got) return null;
  const ok = got.signed_at ? await obSendDash(got) : await obSendInvite(got);
  const texted = got.phone ? await obText(got, got.signed_at ? obHelloSms(got) : obSms(got)) : false;
  await db.from("ob_invites").update({ email_sent: ok, sms_sent: texted }).eq("id", got.id);
  return { ...got, email_sent: ok, sms_sent: texted };
}

// Someone on file gets started by a real conversation with Zara: their number goes live and the email goes out. She writes the text herself.
export async function wake(inv: any, phone: string, email: string) {
  const profile = { ...(inv.profile || {}) }; delete profile.held;
  const { data: got } = await db.from("ob_invites").update({ phone: phone || inv.phone || inv.profile?.held?.phone || "", profile, sent_at: new Date().toISOString(), ...(email && !inv.signed_at ? { email } : {}) }).eq("id", inv.id).eq("phone", inv.phone || "").select().maybeSingle();
  if (!got) return null;
  const ok = got.signed_at ? await obSendDash(got) : await obSendInvite(got);
  await db.from("ob_invites").update({ email_sent: ok }).eq("id", got.id); return { ...got, email_sent: ok };
}
// 1 number only, like a person (Steve, Dec 31, 2026). It says text until calls to it are forwarded to her voice line.
// Every email she writes ends the same way: the team signature, same layout as Steve's (Dec 31, 2026). 1 place, so no email can drift.
const BOOKME = "https://calendly.com/d/dwc3-qxv-5gg/steve-aneesh", HQ = "9891 Irvine Center Dr, Irvine, CA 92618", telOf = (n: string) => { const d = n.replace(/^\+1/, ""); return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`; };
const FINE = "This message and any attachments are confidential and intended solely for the named recipient. If you received this in error, notify the sender and permanently delete all copies; any review, use, disclosure, copying, or distribution is prohibited. Local AI Registry maintains a verifiable record of business identity and reputation. Nothing in this message constitutes a warranty, endorsement, or legal determination.";
export function zaraMail(text: string): { html: string; text: string } {
  const F = "font-family:'Hanken Grotesk',Arial,Helvetica,sans-serif", num = herLine(), lab = (t: string) => `<div style="font-size:10px;font-weight:bold;letter-spacing:0.12em;text-transform:uppercase">${t}</div>`, a = (h: string, t: string) => `<a href="${h}" style="color:#1F4FE0;text-decoration:none">${t}</a>`;
  const body = String(text).trim().replace(/\n+\s*(?:[-\u2013\u2014]\s*)?(?:(?:thanks|best|talk soon),?\s*\n+)?zara(?: fontaine)?[.!]?\s*$/i, ""), row = (l: string, v: string) => `<div style="padding-top:10px">${lab(l)}<div style="font-size:12px;line-height:1.5;padding-top:2px">${v}</div></div>`;
  const sig = `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="color:#0B1A2E;border-collapse:collapse;${F}"><tbody><tr><td style="vertical-align:top;padding-right:16px"><img src="https://salesops.localairegistry.com/zara/sig-zara.png" alt="Zara Fontaine" width="72" height="72" style="display:block;margin:0 auto;border:0;outline:none;border-radius:50%"><img src="https://salesops.localairegistry.com/zara/sig-lair.png" alt="Local AI Registry" width="34" height="34" style="display:block;border:0;outline:none;margin:14px auto 0"></td><td style="vertical-align:top;border-left:2px solid #0B1A2E;padding-left:16px"><div style="font-size:16px;font-weight:bold;line-height:1.2">Zara Fontaine</div><div style="font-size:13px;font-weight:bold;color:#1F4FE0;padding-top:3px">Director of Sales Ops</div><div style="border-top:1px solid #E2DFD4;margin-top:11px"></div>${row("Headquarters", `<span style="color:#5B6B7E">${HQ}</span>`)}${num ? row("Direct line \u00b7 text me", a("sms:" + num, telOf(num))) : ""}<div style="padding-top:14px"><a href="${BOOKME}" style="display:inline-block;background:#1F4FE0;color:#FFFFFF;font-size:11px;font-weight:bold;letter-spacing:0.08em;text-decoration:none;padding:9px 16px;border-radius:3px">REQUEST A MEETING&nbsp; \u2192</a></div></td></tr><tr><td colspan="2" style="padding-top:16px"><div style="border-top:1px solid #E2DFD4;padding-top:11px;max-width:500px"><div style="font-family:'Courier New',Courier,monospace;font-size:10px;font-weight:bold;letter-spacing:0.14em">CONFIDENTIALITY NOTICE</div><div style="font-size:10px;color:#8A93A0;line-height:1.55;padding-top:5px">${FINE} Zara is an AI, built by Lumis Cognition.</div></div></td></tr></tbody></table>`;
  const link = (x: string) => esc(x).replace(/\n/g, "<br>").replace(/https:\/\/[^\s<]+[^\s<.,!?)]/g, (u) => a(u, u.replace(/^https:\/\//, "")));
  return { html: `<div style="font:400 16px/1.55 Arial,Helvetica,sans-serif;color:#0B1A2E">${body.split(/\n{2,}/).map((x) => `<p style="margin:0 0 14px">${link(x)}</p>`).join("")}</div><div style="height:10px"></div>${sig}`, text: `${body}\n\n-- \nZara Fontaine\nDirector of Sales Ops, Local AI Registry\n${HQ}\n${num ? `Text me: ${telOf(num)}\n` : ""}Meet: ${BOOKME.replace("https://", "")}` };
}
// A teammate her phone can't reach gets a short, plain email instead, with her number to text back.
export async function mailMate(to: string, subj: string, text: string) {
  if (!to || isTest(to)) return false; const m = zaraMail(`${text}\n\nCan you text me back at ${telOf(herLine())}? My phone won't let me text you until you've texted me once.`); return !!await mailHtml([to], subj, m.html, m.text);
}
// A real email a boss asked her to send. The boss is copied, so they can see it went and what it said.
export async function mailNote(to: string, cc: string[], subj: string, text: string) { const m = zaraMail(text); return !!to && !!await mailHtml([to], subj, m.html, m.text, "", cc.filter((x) => x && x !== to)); }
// Did a text slip by? A restart or a dropped webhook can lose one, and a person would just check their phone. Every few minutes
// she asks the texting service what came in, and anything that isn't in her log goes through the same door as a live text.
export async function missed(dry = false, back = 3 * 36e5): Promise<any> {
  const all: any[] = []; for (const k of lineKeys()) { const x = await missedOn(k, dry, back); if (x.found || !all.length) all.unshift(x); } return all[0] || { found: 0 };
}
async function missedOn(key: string, dry: boolean, back: number): Promise<any> {
  const H = { authorization: `Bearer ${key}` }, get = async (p: string) => { const r = await fetch("https://api.blooio.com/v2/api" + p, { headers: H, signal: AbortSignal.timeout(12000) }).catch(() => null); return r?.ok ? await r.json().catch(() => null) : null; };
  const { data: kv } = await db.from("ob_kv").select("v").eq("k", "missed").maybeSingle(), v: any = (kv as any)?.v || {}, done: string[] = v.ids || [], since = Math.max(Date.now() - back, 0);
  const c = await get("/chats?limit=40&sort=recent"); if (!Array.isArray(c?.chats)) return { found: 0, why: "no chat list" };
  const ms = (x: any) => { const n = Number(x) || 0; return n > 0 && n < 1e12 ? n * 1000 : n; }, flat = (s: any) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 300), out: any[] = [];
  const look = dry ? c.chats.slice(0, 8).map((x: any) => ({ g: !!x.is_group, id: String(x.group_id || x.id || "").slice(-5), n: x.member_count, in: ms(x.last_inbound_time), out: ms(x.last_outbound_time), last: String(x.last_message?.text || "").slice(0, 40), dir: x.last_message?.direction })) : undefined;
  if (dry) out.push({ total: c.chats.length, look });
  for (const ch of c.chats) {
    if (ms(ch.last_inbound_time) < since) continue; const gid = ch.is_group ? String(ch.group_id || ch.id) : "", id = gid || String(ch.contact?.identifier || ch.id);
    const m = await get(`/chats/${encodeURIComponent(id)}/messages?direction=inbound&limit=20&sort=desc&since=${since}`);
    for (const x of [...(m?.messages || [])].reverse()) {
      const at = ms(x.time_sent), from = normPhone(String(x.sender || (gid ? "" : id))), mid = String(x.message_id || ""), pics = (x.attachments || []).length;
      if (!mid || done.includes(mid) || !/^\+1\d{10}$/.test(from) || (!flat(x.text) && !pics) || at < since || Date.now() - at < 2 * 6e4) continue;
      const a = new Date(at - 15 * 6e4).toISOString(), z = new Date(at + 15 * 6e4).toISOString();
      const [{ data: p }, { data: iv }] = await Promise.all([db.from("zara_people").select("id").eq("phone", from).maybeSingle(), db.from("ob_invites").select("id").eq("phone", from).limit(5)]);
      const [{ data: e1 }, { data: e2 }] = await Promise.all([p ? db.from("zara_events").select("body,ref").eq("person_id", p.id).eq("kind", "text_in").gte("at", a).lte("at", z) : { data: [] }, iv?.length ? db.from("ob_events").select("data").in("invite_id", iv.map((i: any) => i.id)).eq("type", "sms_in").gte("at", a).lte("at", z) : { data: [] }] as any[]);
      if ((e1 || []).some((e: any) => e.ref === mid || flat(e.body) === flat(x.text)) || (e2 || []).some((e: any) => e.data?.hook === mid || flat(e.data?.text) === flat(x.text))) continue;
      out.push({ at: new Date(at).toISOString(), group: !!gid, text: String(x.text || "").slice(0, 60) }); if (dry) continue;
      done.push(mid); await db.from("ob_kv").upsert({ k: "missed", v: { ids: done.slice(-200) }, at: new Date().toISOString() });   // marked first, so it can never be answered twice
      const u = new URL(`http://x/ob-hook?k=${await obHookKey()}`);
      await obHandle("ob-hook", new Request(u, { method: "POST", body: JSON.stringify({ event: "message.received", message_id: mid, sender: from, text: x.text || "", is_group: !!gid, group_id: gid || null, attachments: x.attachments || [] }) }), u);
      if (out.length >= 5) return { found: out.length, out };
    }
  }
  return { found: out.length, out };
}

/* Texts: TextBee (your own Android phone as the gateway, 300 free a month) or Textbelt (pay per text). Whichever key is set. */
let LAST_SMS_ERR = "";
export const smsWhyLast = () => smsWhy(LAST_SMS_ERR);
// Links in texts: always the full https:// address, with a space before it, so the phone turns it into a tappable link.
function smsLinks(body: string) {
  return String(body || "")
    .replace(/(^|[^\w\/.@-])((?:[a-z0-9-]+\.)*(?:localairegistry\.com|lumiscognition\.com|calendly\.com)(?:\/[^\s]*)?)/gi, (m, pre, u) => pre + "https://" + u)
    .replace(/([^\s(])(https?:\/\/)/g, "$1 $2");
}
// Her iMessage Name & Photo: what people see at the top of the thread. It lives on the Blooio number, apart from the contact card file.
export const CARD_V = "7";
export async function syncName(): Promise<{ ok: boolean; before: string; after: string; why: string }> {
  const num = herLine(), H = { authorization: `Bearer ${lineKey()}`, "content-type": "application/json" }, U = `https://api.blooio.com/v2/api/me/numbers/${encodeURIComponent(num)}/contact-card`;
  if (!num || !env("BLOOIO_KEY")) return { ok: false, before: "", after: "", why: "No texting number." };
  const read = async () => { const g = await fetch(U, { headers: H }).then((x) => x.ok ? x.json() : null).catch(() => null); return g ? [g.first_name, g.last_name].filter(Boolean).join(" ") : "unknown"; };
  const before = await read(), pr = await fetch("https://salesops.localairegistry.com/zara/zara-card.jpg").catch(() => null); let avatar = "";
  if (pr?.ok) { const b = new Uint8Array(await pr.arrayBuffer()); let bin = ""; for (let i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]); avatar = btoa(bin); }
  if (!avatar) return { ok: false, before, after: before, why: "Her picture didn't load." };
  const p = await fetch(U, { method: "PUT", headers: H, body: JSON.stringify({ first_name: "Zara", last_name: "Fontaine", avatar, sharing: { enabled: true, audience: 1, name_format: 0 } }) }).catch(() => null);
  return { ok: !!p?.ok, before, after: await read(), why: p?.ok ? "" : `${p?.status || "no answer"} ${p ? (await p.text().catch(() => "")).slice(0, 240) : ""}` };
}
// The card or link had to wait for their reply, so the words can't say it's here. On Dec 31, 2026 she sent "here's my card" with no card.
export const smsHeld = () => HELD; let HELD = false;
const HERE = /(?:^|(?<=[.!?\n]\s*))[^.!?\n]*\b(?:here(?:'s| is|’s)|this is|sending(?: you)?|attached(?: is)?)\b[^.!?\n]*\bcard\b[^!?\n]*?(?:[!?\n]|(?<!\.)\.(?!\.)|$)/gi;
export function heldWords(body: string, links: number, card: boolean): { body: string; ask: string } {
  const b = card ? body.replace(HERE, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim() : body, what = [links ? `the link${links > 1 ? "s" : ""}` : "", card ? "my card" : ""].filter(Boolean).join(" and ");
  return { body: b, ask: what ? `ext me back here and I'll send you ${what}` : "" };
}
export async function smsSend(to: string, body: string, card = false, tries = 1, plain = false): Promise<boolean> {
  LAST_SMS_ERR = ""; HELD = false;
  body = smsLinks(body);
  if (!to) { LAST_SMS_ERR = "no phone"; return false; }
  if (/\+1555\d{7}/.test(to)) { console.log("dry-run text", to, body.slice(0, 80)); return !/FAILTEST/.test(body); }
  if (card && await cardJust(to)) card = false;
  if (env("BLOOIO_KEY")) {
    // A group started on the old line only has the old line in it, so for groups that one is tried second.
    const way = await wayTo(to).catch(() => ({ keys: [lineKey()] } as Way)), keys = way.keys, said = body; let key = keys[0], wait: Cold | null = null;
    if (way.cold || plain) {
      const c = await coldOf(to), links = body.match(/https?:\/\/\S+/g) || [];
      wait = { hi: true, ...(way.cold ? {} : { fresh: true }), links: [...new Set([...(c.links || []), ...links])].slice(-5), card: c.card || card }; const held = card; HELD = card || !!links.length; card = false;
      if (links.length) body = body.replace(/(?:^|(?<=[.!?\n]\s*))[^.!?\n]*\b(?:here|take a look|see it)\b[^.!?\n]*[:.]*\s*https?:\/\/\S+/gi, "").replace(/\bHere you go[.!]*\s*(?=This link|$|\n)/gi, "").replace(/\bThis link is just yours, so keep it to yourself[.!]*/gi, "");
      if (links.length) body = body.replace(/https?:\/\/\S+/g, "").replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[\s:,.]+$/, "");
      const h1 = heldWords(body, links.length, held), ask = h1.ask; body = h1.body;
      body = [body, !c.hi && way.cold ? `It's Zara btw, this is my new number... ${ask ? "t" + ask : "save it and text me here from now on"}!` : ask ? `T${ask}.` : ""].filter(Boolean).join("\n\n");
    }
    // iMessage (blue bubble) via Blooio; one idempotency key per recipient + text so retries don't double-send.
    const idem = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(to + "|" + body)))).slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
    const vc = card && herLine() ? { attachments: [{ url: "https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-vcard?v=" + CARD_V, name: "Zara Fontaine.vcf" }] } : {};
    const go = (x: Record<string, unknown>, k: string) => fetch(`https://api.blooio.com/v2/api/chats/${encodeURIComponent(to)}/messages`, { method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json", "idempotency-key": k + idem }, body: JSON.stringify({ text: body, ...vc, ...x }) }).catch(() => null);
    // A card also shares her iMessage name and photo. If the plan says no to that part, the text still goes.
    let r = await go(card ? { share_contact: true } : {}, "ob-"); if (card && r && !r.ok && [400, 403, 422].includes(r.status)) r = await go({}, "ob2-");
    // Too many too fast: wait like a person would, then send it once more. The key above keeps it from going twice.
    // A 429 can also mean "they haven't written back yet". Waiting doesn't help with that one, so it isn't tried again.
    if (r?.status === 429 && !/before the recipient|consecutive|streak/i.test(await r.clone().text().catch(() => ""))) { await new Promise((ok) => setTimeout(ok, env("Z_FAST") ? 5 : 12000)); r = await go({}, "ob-"); }
    if (r && !r.ok && keys[1] && r.status !== 429) { key = keys[1]; r = await go({}, "ob3-"); }
    if (r && r.ok) {
      if (card) await db.from("zara_state").upsert({ k: "cardat:" + to, v: {}, at: new Date().toISOString() });
      if (wait) await db.from("zara_state").upsert({ k: "cold:" + to, v: wait, at: new Date().toISOString() });
      if (way.just) await warm(to).catch((e) => console.log("warm", e));
      await heal("text").catch(() => null); return true;
    }
    const err = r ? (await r.text().catch(() => "")).slice(0, 300) : "no response";
    console.log("blooio send failed", r?.status, err);
    LAST_SMS_ERR = `${r?.status || ""} ${err}`.trim();
    if (needsMoney(r?.status || 0, r ? err : "")) await trip("text", err).catch(() => null);
    // Someone new who never wrote back can't get a link or card yet. The words go without it, and the link waits for their reply.
    if (tries <= 1 && !plain && !way.cold && /conversation_content_restricted/.test(err) && (card || /https?:\/\//.test(said))) return await smsSend(to, said, card, 1, true);
    // Right after their first reply Blooio can still treat the chat as new for a few seconds. Wait and try again.
    if (tries > 1 && /conversation_content_restricted/.test(err)) { await new Promise((ok) => setTimeout(ok, 4000)); return await smsSend(to, said, card, tries - 1); }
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
// Everyone who only knows her old number and hasn't written to the new one yet.
export async function oldLinePeople(): Promise<string[]> { await wayTo("+15550000000").catch(() => null); const { data } = await db.from("zara_state").select("v").eq("k", "line").maybeSingle(); return data?.v?.stay || []; }
// Her old number can still send her card, because those chats already exist there. So the goodbye goes out from the old number with
// the new card on it, and the card can be tapped right away (Steve, Dec 31, 2026). If the old number can't, the new one says it in words.
export async function fromOld(to: string, text: string, card = true): Promise<"" | "words" | "both"> {
  if (/\+1555\d{7}/.test(to)) { console.log("dry-run old line", to); return /FAILTEST/.test(text) ? "" : "both"; }
  const k = env("BLOOIO_KEY"); if (!k || lineKeys().length < 2 || !/^\+1\d{10}$/.test(to)) return "";
  const h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(to + "|old|" + text)))).slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
  const go = async (tag: string, body: any) => { const r = await fetch(`https://api.blooio.com/v2/api/chats/${encodeURIComponent(to)}/messages`, { method: "POST", headers: { authorization: `Bearer ${k}`, "content-type": "application/json", "idempotency-key": tag + h }, body: JSON.stringify(body) }).catch(() => null); if (!r?.ok) console.log("old line said no", tag, r?.status, r ? (await r.text().catch(() => "")).slice(0, 300) : ""); return !!r?.ok; };
  // Words first, then the card. A card from an unknown number with no words before it looks like a scam (Steve, Dec 31, 2026).
  if (!await go("old-", { text })) return ""; if (!card) return "words"; await new Promise((y) => setTimeout(y, env("Z_FAST") ? 5 : 4000));
  return await go("oldc-", { text: "That's my contact info, so you know it's me.", attachments: [{ url: "https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-vcard?v=" + CARD_V, name: "Zara Fontaine.vcf" }] }) ? "both" : "words";
}
export async function sayMoved(to: string, text: string, plain = ""): Promise<string> {
  const c = await coldOf(to), save = (v: any) => db.from("zara_state").upsert({ k: "cold:" + to, v: { ...c, hi: true, ...v }, at: new Date().toISOString() });
  const o = await fromOld(to, text); if (o) { await save({ card: o !== "both" }); return "old"; }   // if only the words went, the card waits for their first text
  await save({ card: true }); return await smsSend(to, plain || text, false, 1) ? "new" : "";
}
const obHookKey = async () => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ob-hook|" + env("BLOOIO_KEY"))))).slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("");
export async function hookUp() {
  const r = await fetch("https://api.blooio.com/v4/webhooks", { method: "POST", headers: { authorization: `Bearer ${lineKey()}`, "content-type": "application/json" },
    body: JSON.stringify({ url: `${env("FN_URL") || "https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair"}/ob-hook?k=${await obHookKey()}` }) }).catch(() => null);
  const txt = r ? await r.text().catch(() => "") : "no response", dup = r?.status === 409 || /already|exists|duplicate/i.test(txt);
  return { ok: !!r && (r.ok || dup), status: r?.status || 0, detail: r?.ok ? "registered" : txt.slice(0, 300) };
}
// Texts Zara has sent in a row in the 1:1 chat since their last 1:1 reply. Blooio refuses the 5th.
export const STREAK_MAX = 4;
export async function obStreak(inviteId: string) {
  const rows = await allRows(() => db.from("ob_events").select("type,data,at").eq("invite_id", inviteId).eq("sid", "sms").in("type", ["sms_in", "sms_out"]).order("at", { ascending: true }), 5000);
  let n = 0; const outs: string[] = [];
  for (const e of rows) { if (e.data?.group || e.data?.ch === "app") continue; if (e.type === "sms_in") { n = 0; outs.length = 0; } else { n++; outs.push(e.at); } }
  if (n < STREAK_MAX - 1) return n;
  // Bosses and teammates write to Zara directly, and those replies live on her own list. A reply there counts too.
  const { data: iv } = await db.from("ob_invites").select("phone").eq("id", inviteId).maybeSingle(), { data: p } = iv?.phone ? await db.from("zara_people").select("id").eq("phone", normPhone(iv.phone)).maybeSingle() : { data: null };
  const { data: last } = p ? await db.from("zara_events").select("at").eq("person_id", p.id).eq("kind", "text_in").is("data->>group", null).order("at", { ascending: false }).limit(1) : { data: [] };
  return last?.[0] ? outs.filter((x) => Date.parse(x) > Date.parse(last[0].at)).length : n;
}
export async function obText(inv: any, body: string, card = false, tries = 1, by = "") {
  // Never hit the limit with automated texts: they stop one short so a person can still send the last one.
  const streak = await obStreak(inv.id);
  if (streak >= STREAK_MAX || (streak >= STREAK_MAX - 1 && ["auto", "ai", "fallback", ""].includes(by))) {
    await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: "sms_held", ms: 0, data: { text: body.slice(0, 1500), by: by || "auto", streak } });
    LAST_SMS_ERR = "conversation_streak_limit (held by us)";
    return false;
  }
  const ok = await smsSend(inv.phone, body, card, tries);
  await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: ok ? "sms_out" : "sms_fail", ms: 0, data: { text: body.slice(0, 1500), card, by: by || "auto", ...(ok ? {} : { err: LAST_SMS_ERR.slice(0, 300) }) } });
  return ok;
}
// Partners who wrote after hours, answered at 9. If a teammate already stepped in, there's nothing left to say.
onRelease({
  rep: async (a: any) => {
    const { data: inv } = await db.from("ob_invites").select("*").eq("id", a.inv).eq("archived", false).maybeSingle(); if (!inv) return;
    const { data: ev } = await db.from("ob_events").select("type,data").eq("invite_id", inv.id).in("type", ["sms_in", "sms_out"]).order("at", { ascending: false }).limit(20);
    const said: string[] = []; for (const e of ev || []) { if (e.data?.group || e.data?.ch === "app") continue; if (e.type === "sms_out") break; said.unshift(String(e.data?.text || "")); } if (!said.length) return;
    const { count: card } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("type", "sms_out").eq("data->>card", "true");
    const all = said.join("\n").trim(), yes = all.length < 40 && !all.includes("?");
    if (!card) await obText(inv, inv.signed_at ? obHubSms(inv) + "\n\nAnd here's my contact info, so you know it's me." : obLinkSms(inv), true, 6);
    if (card || !yes) await marcusAI(inv, all, "sms", !card); else await marcusRemember(inv);
  },
  repgroup: async (a: any) => { const { data: inv } = await db.from("ob_invites").select("*").eq("id", a.inv).maybeSingle(); if (inv) await groupAI(inv, a.gkey, a.target); },
});
// Plain-English reason a text didn't go out, for the console.
function smsWhy(err: string) {
  const e = String(err || "");
  if (/streak_limit|Consecutive message limit/i.test(e)) return "Paused: Zara has sent 4 texts in a row with no reply. The texting service won't allow more until they text Zara back. Reach them in the group text or by phone.";
  if (/before the recipient/i.test(e)) return "Paused: they've never texted Zara back. The texting service won't allow more until they do. Ask them to text her once.";
  if (/content_restricted/i.test(e)) return "Didn't send. This chat only allows links after they reply once. Remove the link or wait for their reply.";
  if (/\b(402|payment|credit|balance|quota|plan)\b/i.test(e)) return "Didn't send. The texting account (Blooio) is out of credit or over its plan. Top it up and try again.";
  if (/\b429\b|rate.?limit/i.test(e)) return "Didn't send. Too many texts too fast. Wait a minute and try once.";
  if (/\b(401|403)\b/i.test(e)) return "Didn't send. The texting account key was refused. It needs to be checked in Blooio.";
  if (/not.*imessage|unreachable|invalid.*(number|phone)/i.test(e)) return "Didn't send. That number can't get iMessages from Zara. Check the number.";
  return "Didn't send" + (e ? " (" + e.slice(0, 140) + ")" : "") + ". Try once more in a minute.";
}
// The database returns at most 1,000 rows per request. Page through so nothing recent is ever cut off.
// deno-lint-ignore no-explicit-any
async function allRows(build: () => any, max = 50000): Promise<any[]> {
  const out: any[] = [];
  for (let from = 0; from < max; from += 1000) {
    const { data, error } = await build().range(from, from + 999);
    if (error || !data) break;
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}
const smsReady = () => !!(env("BLOOIO_KEY") || (env("TEXTBEE_KEY") && env("TEXTBEE_DEVICE")) || env("TEXTBELT_KEY"));
async function obSession(req: Request) {
  const t = req.headers.get("x-ob-session") || "";
  if (!t) return null;
  const { data } = await db.from("ob_sessions").select("*").eq("token", t).eq("pending", false).gt("expires_at", new Date().toISOString()).maybeSingle();
  return data;
}
async function obRepData(inv: any) {
  const code = await ensureCode(inv);
  const { data: evs } = await db.from("ob_events").select("type,data,at,city,region").eq("invite_id", inv.id).eq("sid", "ref").order("at", { ascending: false }).limit(1000);
  const clicks = (evs || []).filter((e) => e.type === "ref_click");
  const canceled = new Set((evs || []).filter((e) => e.type === "ref_cancel").map((e) => e.data?.uri));
  const bookings = (evs || []).filter((e) => e.type === "ref_booked" && !canceled.has(e.data?.uri)).map((e) => ({ name: e.data?.name || "", start: e.data?.start || "", at: e.at }));
  const pr = { ...(inv.profile || {}) }; delete pr.near; delete pr.near_here; delete pr.kols_near; delete pr.market;
  const { data: lds } = await db.from("ob_leads").select("stage,at,updated_at,confirmed_at").eq("invite_id", inv.id).eq("archived", false).limit(1000);
  const wk = weekKey(), score = repScore(lds || [], bookings.length);
  return { code, rep_link: code ? repLink(code) : "", book_link: code ? bookLink(inv, code) : bookFor(inv).url, call_with: bookFor(inv).who, call_founders: bookFor(inv).founders, phone: inv.phone || "", profile: pr,
    week: wk, goal: Number(pr.goals?.[wk]) || 0, reached_week: reachedSince(lds || [], weekStartMs()), score, pts: PTS,
    milestones: milestones(inv, lds || [], bookings.length),
    stats: { clicks: clicks.length, clicks_week: clicks.filter((e) => Date.now() - new Date(e.at).getTime() < 7 * 864e5).length, last_click: clicks[0]?.at || "", bookings } };
}
// ---- Rep lead desk: each rep's own account leads, with a timeline filled in from Calendly and the proposal tracker ----
const FREE_MAIL = new Set(["gmail.com", "googlemail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com", "icloud.com", "me.com", "aol.com", "msn.com", "comcast.net", "att.net", "proton.me", "protonmail.com"]);
const mailDomain = (e: string) => { const d = String(e || "").toLowerCase().split("@")[1] || ""; return d && !FREE_MAIL.has(d) ? d : ""; };
const LEAD_COLS = "id,at,updated_at,business,place_id,city,contact,phone,email,people,profile,how,stage,note,next_at,next_text,slugs,confirmed_at";
// The draft account profile on each lead (what the account will look like once they sign).
const PROFILE_KEYS = ["industry", "website", "locations", "size", "decision", "plan", "value", "competitors"];
// Until the profile column exists (onboarding.sql), leave it out instead of failing every lead read.
let HAS_PROFILE: boolean | null = null;
async function leadCols() {
  if (HAS_PROFILE === null) { const { error } = await db.from("ob_leads").select("profile").limit(1); HAS_PROFILE = !error; if (error) console.log("lead profile column missing:", error.message); }
  return HAS_PROFILE ? LEAD_COLS : LEAD_COLS.replace(",profile", "");
}
// Tracker slug for a proposal or audit link: the path, joined with dashes (proposals.localairegistry.com/usdp/phase-1/ -> usdp-phase-1).
const slugOf = (u: string) => { try { const x = new URL(/^https?:/.test(u) ? u : "https://" + u); if (!/localairegistry\.com$/.test(x.hostname)) return ""; return x.pathname.split("/").filter(Boolean).filter((s) => !/\.html?$/.test(s)).join("-").toLowerCase().slice(0, 120); } catch (_e) { return ""; } };
async function leadTouch(leadId: string, invId: string, source: string, summary: string, ref = "", at = "") {
  const row: any = { lead_id: leadId, invite_id: invId, source, summary: summary.slice(0, 300), ref: ref || crypto.randomUUID() };
  if (at) row.at = at;
  const { error } = await db.from("ob_lead_touches").upsert(row, { onConflict: "lead_id,source,ref", ignoreDuplicates: true });
  if (error) console.log("touch", error.message);
}
// Proposals that belong to a rep's leads: links the rep pasted, plus any proposal sent to the lead's email or company domain.
async function leadProposals(leads: any[]) {
  const out: Record<string, any[]> = {};
  if (!leads.length) return out;
  const { data: props } = await db.from("proposals").select("slug,company,contact_email,sent_at,status");
  const want: Record<string, string[]> = {};
  for (const l of leads) {
    const em = String(l.email || "").toLowerCase(), dom = mailDomain(em), own = (l.slugs || []).map((u: string) => slugOf(u)).filter(Boolean);
    const hits = (props || []).filter((p: any) => { const ce = String(p.contact_email || "").toLowerCase(); return own.includes(p.slug) || (em && ce === em) || (dom && mailDomain(ce) === dom); }).map((p: any) => p.slug);
    if (hits.length) want[l.id] = [...new Set(hits as string[])];
  }
  const slugs = [...new Set(Object.values(want).flat())];
  if (!slugs.length) return out;
  const evs = await allRows(() => db.from("events").select("slug,at,data").eq("type", "page_open").eq("is_test", false).in("slug", slugs).order("at", { ascending: true }));
  const by: Record<string, { opens: number; last: string }> = {};
  for (const e of evs) { const b = (by[e.slug] ||= { opens: 0, last: "" }); b.opens++; b.last = e.at; }
  for (const [id, ss] of Object.entries(want)) out[id] = ss.map((sl) => { const p = (props || []).find((x: any) => x.slug === sl) || {}; const b = by[sl] || { opens: 0, last: "" }; return { slug: sl, company: p.company || "", sent_at: p.sent_at || "", status: p.status || "", opens: b.opens, last: b.last }; });
  return out;
}

// Team preview keys: the console's "See what they see" opens the rep's app with a key of its own instead of the rep's link.
// pv.<invite id>.<expiry>.<signature>, signed with a key only the backend holds, good for 4 hours, read-only (see _pv).
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function pvSig(id: string, exp: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("ob-preview|" + env("SUPABASE_SERVICE_ROLE_KEY")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(id + "." + exp))).slice(0, 40);
}
async function pvKey(id: string) { const exp = Math.floor(Date.now() / 1000 + 4 * 3600).toString(36); return `pv.${id}.${exp}.${await pvSig(id, exp)}`; }
async function obInvite(t: string) {
  if (t && t.startsWith("pv.")) {
    const [, id, exp, sig] = t.split(".");
    if (!id || !exp || !sig || parseInt(exp, 36) * 1000 < Date.now() || sig !== await pvSig(id, exp)) return null;
    const { data } = await db.from("ob_invites").select("*").eq("id", id).eq("archived", false).maybeSingle();
    return data ? { ...data, _pv: true } : null;
  }
  if (t && t.startsWith("rs.")) {
    const { data: ss } = await db.from("ob_rep_sessions").select("invite_id,expires_at").eq("token", t).maybeSingle();
    if (!ss || Date.parse(ss.expires_at) < Date.now()) return null;
    const { data } = await db.from("ob_invites").select("*").eq("id", ss.invite_id).eq("archived", false).maybeSingle();
    return data;
  }
  if (!t || t.length < 20) return null;
  const { data } = await db.from("ob_invites").select("*").eq("token", t).eq("archived", false).maybeSingle();
  // After a rep's first Google sign-in, their old personal link stops working: only Google sign-in opens their account.
  if (data && data.profile?.google_login) return null;
  return data;
}
const repLocked = (inv: any) => !!inv?.profile?.google_login;
// The link the team sends or shows: the rep's personal link, or just the sign-in page once they sign in with Google.
export const invLink = (inv: any) => repLocked(inv) ? OB_SITE : obLink(inv.token);
// Leads that look like the same business in two people's lists (same Google listing, company email domain or name).
// The console hears about it once, privately, with who holds credit under the lead-credit rule. Reps never see each other's leads.
const FREE_DOM = /^(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|icloud|me|mac|aol|msn|comcast|att|sbcglobal|verizon|proton|protonmail)\./i;
async function overlapCheck(leadId: string) {
  try {
    const { data: l } = await db.from("ob_leads").select(await leadCols()).eq("id", leadId).maybeSingle() as any;
    if (!l || l.archived) return;
    const doms = new Set<string>();
    const ems = [l.email, ...(Array.isArray(l.people) ? l.people.map((p: any) => Array.isArray(p) ? p[1] : p?.email) : [])].map((x: any) => String(x || "").toLowerCase()).filter((x: string) => x.includes("@"));
    for (const e of ems) { const d = e.split("@")[1]; if (d && !FREE_DOM.test(d)) doms.add(d); }
    const w = String(l.profile?.website || "").toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0]; if (w.includes(".")) doms.add(w);
    const found: Record<string, any> = {};
    const add = (rows: any) => { for (const r of rows || []) if (r.invite_id !== l.invite_id && !r.archived) found[r.id] = r; };
    const cols = "id,invite_id,business,at,updated_at,stage,archived";
    if (l.place_id) add((await db.from("ob_leads").select(cols).eq("place_id", l.place_id).limit(20)).data);
    if (String(l.business || "").trim().length >= 4) add((await db.from("ob_leads").select(cols).ilike("business", String(l.business).trim().replace(/[%_]/g, "")).limit(20)).data);
    for (const d of [...doms].slice(0, 3)) add((await db.from("ob_leads").select(cols).ilike("email", "%@" + d.replace(/[%_]/g, "")).limit(20)).data);
    const others = Object.values(found); if (!others.length) return;
    const ids = [...new Set([l.invite_id, ...others.map((o: any) => o.invite_id)])];
    const { data: invs } = await db.from("ob_invites").select("id,name,terms").in("id", ids);
    const nm = (id: string) => (invs || []).find((i: any) => i.id === id)?.name || "someone";
    const all = [l, ...others].sort((a: any, b: any) => String(a.at).localeCompare(String(b.at)));
    const key = "overlap:" + all.map((x: any) => x.id).sort().join(":").slice(0, 300);
    const { data: seen } = await db.from("ob_kv").select("k").eq("k", key).maybeSingle(); if (seen) return;
    await db.from("ob_kv").upsert({ k: key, v: { leads: all.map((x: any) => x.id), at: new Date().toISOString() } });
    // Lead credit: the earliest one still active within that rep's lead-credit days keeps it.
    const days = (id: string) => Number(cleanTerms((invs || []).find((i: any) => i.id === id)?.terms).lead_days) || 60;
    const holder = all.find((x: any) => Date.now() - Date.parse(x.updated_at || x.at) < days(x.invite_id) * 864e5) || all[0];
    const ln = (x: any) => `${nm(x.invite_id)} (added ${new Date(x.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}, last touch ${new Date(x.updated_at || x.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })})`;
    await slack(`Possible overlap: ${l.business} is in more than one list: ${all.map(ln).join(" and ")}. Under the lead-credit rule, credit sits with ${nm(holder.invite_id)}. Sort it out in the console before either one closes.`);
  } catch (e) { console.log("overlap", (e as Error).message); }
}
// ---- Founders lead desk -> each founder's Leads in Sales Ops (route ob-desk-sync) ----
// A daily scheduled task reads the desk (claude.ai) and posts its leads here, with the key in the x-desk-key header.
// Lead ids are the same uuid5 the first import used, so the desk and the app update the same leads.
// The app wins for what a founder changed there: the desk only moves a stage forward, adds timeline entries,
// links, contacts and profile gaps, and sets the next step only when the desk heard about it after the last edit in the app.
async function uuid5(name: string) {
  const ns = "6ba7b8119dad11d180b400c04fd430c8".match(/../g)!.map((h) => parseInt(h, 16));
  const h = new Uint8Array(await crypto.subtle.digest("SHA-1", new Uint8Array([...ns, ...new TextEncoder().encode(name)]))).slice(0, 16);
  h[6] = (h[6] & 0x0f) | 0x50; h[8] = (h[8] & 0x3f) | 0x80;
  const x = hex(h.buffer); return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}
const DESK_STAGE: Record<string, string> = { Booked: "booked", Met: "booked", "Audit sent": "proposal", "Proposal sent": "proposal", Negotiating: "nego", Won: "signed", Nurture: "lost" };
const STAGE_ORDER = ["list", "talked", "intro", "booked", "proposal", "nego", "signed"];
const DESK_SRC: Record<string, string> = { proposal: "proposal", audit: "proposal", email: "email", calendar: "calendar", calendly: "calendly", manual: "manual" };
const FREE_RE = /@(gmail|googlemail|yahoo|hotmail|outlook|live|icloud|me|aol|msn|comcast|att|proton)\./i;
function deskIso(d: string, t = "") {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d || "")) return null;
  const m = /(\d+):(\d+)\s*(am|pm)/i.exec(t || ""); const h = m ? (Number(m[1]) % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0) : 12;
  // Pacific time; the desk keeps dates only, so DST is close enough at noon and for meeting times it uses the zone in force that day.
  const probe = new Date(`${d}T12:00:00Z`); const off = probe.toLocaleString("en-US", { timeZone: "America/Los_Angeles", timeZoneName: "short" }).includes("PDT") ? "-07:00" : "-08:00";
  return new Date(`${d}T${String(h).padStart(2, "0")}:${m ? m[2] : "00"}:00${off}`).toISOString();
}
function deskProfile(l: any) {
  const txt = [l.note || "", ...(l.t || []).map((t: any) => t[2] || "")].join(" "); const pr: Record<string, string> = {};
  if (l.seg) pr.industry = String(l.seg).slice(0, 160);
  const m = /\$([\d,]{3,7})\s*(?:\/mo|\/month| a month| per month|\/ month)/.exec(txt); if (m) pr.value = m[1].replace(/,/g, "");
  const m2 = /(AI visibility[^.,;()]{0,40}|website[^.,;()]{0,30}\$[\d,]+ one time|\$[\d,]+ one time)/i.exec(txt); if (m2) pr.plan = m2[1].trim().slice(0, 80);
  const em = (l.people || []).map((p: any) => p[1] || "").find((e: string) => e && !FREE_RE.test(e)); if (em) pr.website = em.split("@")[1];
  return pr;
}
async function deskSync(b: any) {
  const dry = !!b.dry, changes: string[] = [];   // dry: report what would change, write nothing
  const leads = (Array.isArray(b.leads) ? b.leads : []).slice(0, 1000), removed = (Array.isArray(b.removed) ? b.removed : []).slice(0, 2000).map(String);
  const { data: cof } = await db.from("ob_invites").select("id,name").eq("role", "Co-founder").eq("archived", false);
  const byFirst: Record<string, string> = {}; for (const c of cof || []) byFirst[firstName(c.name).toLowerCase()] = c.id;
  const def = byFirst[String(b.default_owner || "").toLowerCase()] || "";
  // No owner: the default founder. Someone else (Bridgette, a rep): left out, like the first import.
  const ownersOf = (o: string) => { if (!String(o || "").trim()) return def ? [def] : []; return [...new Set(String(o).split(/\+|,|&| and /).map((x) => byFirst[x.trim().toLowerCase()]).filter(Boolean))]; };
  const want: { id: string; inv: string; l: any }[] = [];
  for (const l of leads) { if (!l || !l.id || !l.co || !DESK_STAGE[l.stage]) continue; for (const inv of ownersOf(l.owner)) want.push({ id: await uuid5(`lumis-desk/${l.id}/${inv}`), inv, l }); }
  const ids = want.map((w) => w.id), invs = Object.values(byFirst);
  const have: Record<string, any> = {};
  for (let i = 0; i < ids.length; i += 200) { const { data } = await db.from("ob_leads").select("*").in("id", ids.slice(i, i + 200)); for (const r of data || []) have[r.id] = r; }
  const sums: Record<string, Set<string>> = {};
  for (let i = 0; i < ids.length; i += 200) { const rows = await allRows(() => db.from("ob_lead_touches").select("lead_id,summary").in("lead_id", ids.slice(i, i + 200)), 20000); for (const r of rows) (sums[r.lead_id] ||= new Set()).add(r.summary); }
  let added = 0, updated = 0, touched = 0, archived = 0;
  for (const { id, inv, l } of want) {
    const last = deskIso(l.last) || new Date().toISOString(), ppl = (l.people || []).filter((p: any) => Array.isArray(p)).map((p: any) => [String(p[0] || "").slice(0, 80), String(p[1] || "").toLowerCase().slice(0, 160), ""]);
    const nx = Array.isArray(l.next) ? l.next : [], nAt = nx[0] ? deskIso(nx[0], nx[1]) : null, nTxt = String(nx[2] || "").slice(0, 200);
    const stage = DESK_STAGE[l.stage], won = stage === "signed", slugs = (l.links || []).map((x: any) => String(x[1] || "")).filter((u: string) => slugOf(u)).slice(0, 20);
    const cur = have[id]; const tl = (l.t || []).filter((t: any) => Array.isArray(t) && t[2]);
    if (!cur) {
      const first = [...tl.map((t: any) => t[0]), l.last].filter(Boolean).sort()[0];
      if (dry) { added++; changes.push(`add ${l.co} (${stage})`); continue; }
      const { error } = await db.from("ob_leads").insert({ id, invite_id: inv, at: deskIso(first) || last, updated_at: last, business: String(l.co).slice(0, 120), contact: ppl[0]?.[0] || "", phone: "", email: ppl.find((p: any) => p[1])?.[1] || "",
        people: ppl, profile: deskProfile(l), how: "Founders lead desk", stage, note: [l.seg, l.note].filter(Boolean).join("\n\n").slice(0, 1000), next_at: nAt, next_text: nTxt, slugs,
        confirmed_at: won ? last : null, confirmed_by: won ? "Founders lead desk" : "" });
      if (error) { console.log("desk add", error.message); continue; }
      added++; await leadTouch(id, inv, "manual", "Added from the founders lead desk. Stage there: " + l.stage, "desk:import", last);
    } else if (!cur.archived) {
      const up: any = {}, edited = new Date(cur.updated_at || cur.at).getTime(), newer = new Date(last).getTime() >= edited - 864e5;
      const ci = STAGE_ORDER.indexOf(cur.stage), ni = STAGE_ORDER.indexOf(stage);
      if (won && cur.stage !== "signed") { up.stage = "signed"; up.confirmed_at = last; up.confirmed_by = "Founders lead desk"; }
      else if (stage === "lost" && cur.stage !== "lost" && cur.stage !== "signed" && newer) up.stage = "lost";
      else if (ni > ci && (cur.stage !== "lost" || newer)) up.stage = stage;
      if (newer && (nTxt !== (cur.next_text || "") || (nAt || null) !== (cur.next_at ? new Date(cur.next_at).toISOString() : null)) && (nTxt || nAt)) { up.next_text = nTxt; up.next_at = nAt; }
      const sl = [...new Set([...(cur.slugs || []), ...slugs])]; if (sl.length !== (cur.slugs || []).length) up.slugs = sl.slice(0, 20);
      const op = cur.profile || {}, np: Record<string, string> = deskProfile(l), gaps = Object.keys(np).filter((k) => !op[k]); if (cur.profile !== undefined && gaps.length) up.profile = { ...op, ...Object.fromEntries(gaps.map((k) => [k, np[k]])) };
      const cp = Array.isArray(cur.people) ? cur.people : [], key = (p: any) => (p[1] || p[0] || "").toLowerCase();
      const merged = [...cp]; for (const p of ppl) if (!merged.some((q: any) => key(q) === key(p))) merged.push(p); if (merged.length !== cp.length) up.people = merged;
      if (!cur.email && ppl.find((p: any) => p[1])) up.email = ppl.find((p: any) => p[1])[1];
      if (!cur.contact && ppl[0]?.[0]) up.contact = ppl[0][0];
      if (!cur.note && (l.seg || l.note)) up.note = [l.seg, l.note].filter(Boolean).join("\n\n").slice(0, 1000);
      if (Object.keys(up).length) { if (new Date(last).getTime() > edited) up.updated_at = last; updated++; changes.push(`update ${l.co}: ${Object.keys(up).filter((k) => k !== "updated_at").join(", ")}${up.stage ? " -> " + up.stage : ""}`); if (!dry) await db.from("ob_leads").update(up).eq("id", id); }
    } else continue;
    const seen = sums[id] || new Set();
    for (const t of tl) {
      const sum = String(t[2]).slice(0, 300); if (seen.has(sum)) continue; seen.add(sum);
      if (dry) { touched++; changes.push(`timeline ${l.co}: ${sum.slice(0, 60)}`); continue; }
      await leadTouch(id, inv, DESK_SRC[t[1]] || "manual", sum, "desk:" + hex(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(`${t[0]}|${sum}`))).slice(0, 16), deskIso(t[0]) || ""); touched++;
    }
  }
  if (removed.length && invs.length) {
    const rid: string[] = []; for (const r of removed) for (const inv of invs) rid.push(await uuid5(`lumis-desk/${r}/${inv}`));
    if (dry) { const { data } = await db.from("ob_leads").select("id,business").in("id", rid).eq("archived", false); archived = (data || []).length; (data || []).forEach((x: any) => changes.push(`archive ${x.business}`)); }
    else for (let i = 0; i < rid.length; i += 200) { const { data } = await db.from("ob_leads").update({ archived: true }).in("id", rid.slice(i, i + 200)).eq("archived", false).select("id"); archived += (data || []).length; }
  }
  return { ok: true, dry, founders: Object.keys(byFirst), leads: want.length, added, updated, timeline_added: touched, archived, changes: changes.slice(0, 300) };
}
// ---------- Gmail and Calendar (step 2): each rep connects their own @localairegistry.com account, read-only. ----------
// Only message headers (who, subject, date) and calendar attendees are read; bodies are never fetched or stored.
export const G_REDIRECT = () => (env("SUPABASE_URL") || "https://wuizvwjkxszawqvutceu.supabase.co") + "/functions/v1/lair/ob-google-callback";
const G_SCOPES = "openid https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/calendar.readonly";
const G_DOMAIN = "localairegistry.com";
const G_SKIP = /^(no-?reply|do-?not-?reply|notifications?|mailer-daemon|postmaster|calendar-notification|support|billing|receipts?|news|newsletter|info|hello|team|marketing|updates?)@|@(.*\.)?(localairegistry\.com|lumiscognition\.com|google\.com|calendly\.com|fathom\.video|zoom\.us|stripe\.com|slack\.com|github\.com|linkedin\.com|facebookmail\.com|resend\.dev|docusign\.net|intuit\.com|amazon\.com)$/i;
export async function gApp(): Promise<{ id: string; secret: string } | null> {
  if (env("GOOGLE_OAUTH_CLIENT_ID") && env("GOOGLE_CLIENT_SECRET")) return { id: env("GOOGLE_OAUTH_CLIENT_ID"), secret: env("GOOGLE_CLIENT_SECRET") };
  const { data } = await db.from("ob_kv").select("v").eq("k", "google-oauth").maybeSingle();
  const v = (data as any)?.v || {};
  return v.client_id && v.client_secret ? { id: String(v.client_id), secret: String(v.client_secret) } : null;
}
export async function gState(invId: string, secs = 900) { const exp = (Math.floor(Date.now() / 1000) + secs).toString(36); return `${invId}.${exp}.${await pvSig("g:" + invId, exp)}`; }
async function gStateCheck(s: string) {
  const [id, exp, sig] = String(s || "").split(".");
  if (!id || !exp || !sig || parseInt(exp, 36) * 1000 < Date.now()) return "";
  return (await pvSig("g:" + id, exp)) === sig ? id : "";
}
async function gToken(row: any): Promise<string> {
  const app = await gApp(); if (!app) throw new Error("no-app");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: app.id, client_secret: app.secret, refresh_token: row.refresh_token, grant_type: "refresh_token" }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) {
    if (j.error === "invalid_grant") await db.from("ob_google").update({ status: "reconnect", error: "Google access was removed or expired." }).eq("invite_id", row.invite_id);
    throw new Error(j.error || "token");
  }
  return j.access_token;
}
export const gGet = async (at: string, u: string) => { const r = await fetch(u, { headers: { authorization: "Bearer " + at }, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error("google " + r.status); return r.json(); };
const gAddr = (s: string) => { const out: [string, string][] = []; for (const m of String(s || "").matchAll(/(?:"?([^",<]*?)"?\s*)?<?([^\s<>,"]+@[^\s<>,"]+)>?/g)) out.push([(m[1] || "").trim(), m[2].toLowerCase()]); return out; };
const gDom = (em: string) => em.split("@")[1] || "";
const G_FREE = /^(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|icloud|me|mac|aol|msn|comcast|att|sbcglobal|verizon|proton|protonmail)\./i;
// One rep: new mail since the last run (first run: 30 days) and calendar from 2 days back to 3 weeks ahead.
async function gSyncRep(row: any) {
  const at = await gToken(row);
  const { data: leads } = await db.from("ob_leads").select(await leadCols()).eq("invite_id", row.invite_id).eq("archived", false).limit(500);
  const byEm: Record<string, any> = {}, byDom: Record<string, any> = {};
  for (const l of (leads || []) as any[]) {
    const ems = [l.email, ...(Array.isArray(l.people) ? l.people.map((p: any) => Array.isArray(p) ? p[1] : p?.email) : [])].map((x) => String(x || "").toLowerCase()).filter((x) => x.includes("@"));
    for (const e of ems) { byEm[e] ||= l; const d = gDom(e); if (d && !G_FREE.test(d)) byDom[d] ||= l; }
    const w = String(l.profile?.website || "").toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
    if (w && w.includes(".")) byDom[w] ||= l;
  }
  const match = (em: string) => byEm[em] || byDom[gDom(em)] || null;
  const me = String(row.email).toLowerCase(), out = { mail: 0, meetings: 0, touches: 0, suggested: 0 };
  const sugg: Record<string, { name: string; subject: string; at: string; n: number }> = {};
  const bump: Record<string, string> = {};
  const suggest = (name: string, em: string, subject: string, when: string) => { const s = (sugg[em] ||= { name, subject, at: when, n: 0 }); s.n++; if (when >= s.at) { s.at = when; s.subject = subject; if (name) s.name = name; } };
  // Mail
  const after = row.mail_after ? Number(row.mail_after) : Math.floor(Date.now() / 1000) - 30 * 86400;
  const q = `after:${after} -in:chats -category:promotions -category:social -category:forums`;
  const lst = await gGet(at, `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=100&q=${encodeURIComponent(q)}`);
  let newest = after;
  for (const m of (lst.messages || []).slice(0, 100)) {
    const msg = await gGet(at, `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Cc&metadataHeaders=Subject`).catch(() => null);
    if (!msg) continue;
    out.mail++;
    const H: Record<string, string> = {}; for (const h of msg.payload?.headers || []) H[h.name.toLowerCase()] = h.value;
    const when = new Date(Number(msg.internalDate) || Date.now()).toISOString(); newest = Math.max(newest, Math.floor((Number(msg.internalDate) || 0) / 1000));
    const from = gAddr(H.from)[0] || ["", ""], mine = from[1] === me || (msg.labelIds || []).includes("SENT");
    const subj = String(H.subject || "(no subject)").replace(/\s+/g, " ").slice(0, 120);
    const others = (mine ? [...gAddr(H.to), ...gAddr(H.cc)] : [from]).filter(([, e]) => e && e !== me && !gDom(e).endsWith(G_DOMAIN));
    const seen = new Set<string>();
    for (const [nm, em] of others) {
      const l = match(em);
      if (l) {
        if (seen.has(l.id)) continue; seen.add(l.id);
        await leadTouch(l.id, row.invite_id, "email", (mine ? `You emailed ${nm || em}: ` : `${nm || em} emailed you: `) + subj, "gm:" + m.id, when); out.touches++;
        if (!bump[l.id] || when > bump[l.id]) bump[l.id] = when;
      } else if (mine && !G_SKIP.test(em)) suggest(nm, em, subj, when);
    }
  }
  // Calendar
  const tmin = new Date(Date.now() - 2 * 864e5).toISOString(), tmax = new Date(Date.now() + 21 * 864e5).toISOString();
  const ev = await gGet(at, `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=100&timeMin=${encodeURIComponent(tmin)}&timeMax=${encodeURIComponent(tmax)}`).catch(() => ({ items: [] }));
  for (const e of ev.items || []) {
    if (e.status === "cancelled" || !e.start?.dateTime) continue;
    const ext = (e.attendees || []).filter((a: any) => a.email && !a.resource && !a.self && !gDom(String(a.email).toLowerCase()).endsWith(G_DOMAIN));
    if (!ext.length) continue;
    out.meetings++;
    const start = new Date(e.start.dateTime).toISOString(), title = String(e.summary || "Meeting").slice(0, 100), past = Date.parse(start) < Date.now();
    const seen = new Set<string>();
    for (const a of ext) {
      const em = String(a.email).toLowerCase(), l = match(em);
      if (!l) { if (!G_SKIP.test(em)) suggest(a.displayName || "", em, "Meeting: " + title, start); continue; }
      if (seen.has(l.id)) continue; seen.add(l.id);
      if (past) { await leadTouch(l.id, row.invite_id, "calendar", "Meeting: " + title, "gc:" + e.id, start); out.touches++; if (!bump[l.id] || start > bump[l.id]) bump[l.id] = start; }
      else {
        const cur = l.next_at ? Date.parse(l.next_at) : 0;
        if (!cur || cur < Date.now() || Date.parse(start) < cur) { await db.from("ob_leads").update({ next_at: start, next_text: title.slice(0, 200) }).eq("id", l.id); l.next_at = start; }
        await leadTouch(l.id, row.invite_id, "calendar", "Meeting booked: " + title + " on " + new Date(start).toLocaleString("en-US", { timeZone: "America/Los_Angeles", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " PT", "gcb:" + e.id);
      }
    }
  }
  for (const [id, when] of Object.entries(bump)) { const l = (leads as any[]).find((x) => x.id === id); if (l && (!l.updated_at || when > l.updated_at)) await db.from("ob_leads").update({ updated_at: when }).eq("id", id); }
  // Suggested leads: people the rep wrote to or met who aren't leads yet. Dismissed ones stay dismissed.
  const sk = Object.keys(sugg).slice(0, 60);
  if (sk.length) {
    const { data: old } = await db.from("ob_lead_suggest").select("email,status,n").eq("invite_id", row.invite_id).in("email", sk);
    const O: Record<string, any> = {}; for (const o of old || []) O[o.email] = o;
    for (const em of sk) {
      const s = sugg[em], o = O[em];
      if (o && o.status !== "new") continue;
      await db.from("ob_lead_suggest").upsert({ invite_id: row.invite_id, email: em, name: s.name.slice(0, 80), domain: gDom(em), subject: s.subject.slice(0, 160), n: (o?.n || 0) + s.n, last_at: s.at, status: "new" }, { onConflict: "invite_id,email" });
      out.suggested++;
    }
  }
  await db.from("ob_google").update({ synced_at: new Date().toISOString(), mail_after: newest, status: "ok", error: null }).eq("invite_id", row.invite_id);
  return out;
}
async function gSyncAll() {
  const { data: rows } = await db.from("ob_google").select("*").eq("status", "ok").limit(200);
  const res: any[] = [];
  for (const r of rows || []) { try { res.push(await gSyncRep(r)); } catch (e) { await db.from("ob_google").update({ error: String((e as Error).message).slice(0, 200) }).eq("invite_id", r.invite_id); res.push({ error: true }); } }
  return { reps: (rows || []).length, synced: res.filter((x) => !x.error).length };
}
async function obOpened(inviteId: string) {
  const data = await allRows(() => db.from("ob_events").select("page,type,ms,data").eq("invite_id", inviteId).in("type", ["open", "tick", "outlink"]).order("at", { ascending: true }));
  const m: Record<string, number> = {};
  for (const e of data || []) {
    const pg = e.type === "outlink" ? String((e as any).data?.key || "") : e.page;
    if (!pg) continue;
    m[pg] = (m[pg] || 0) + (e.type === "tick" ? (e.ms || 0) : 0);
  }
  return m;
}
// ---------- Audit practice with Zara: she plays the owner, shows each screen of the real audit, the rep says what they'd say ----------
// Screens come from the audit site itself (ai-audit/training/steps.json, re-shot by lair-audit's audit-training workflow on every
// change), so practice always matches the audit. Talking points live here, keyed by chapter id and step.
const AUDIT_SITE = "https://audit.localairegistry.com/ai-audit/";
const RULE_SAY = ["People don't search anymore, they ask, in whole questions. AI picks whoever matches all of it.", "Google gave ten choices; AI gives one answer. If it doesn't say your name, they never hear it.", "AI doesn't rank websites. It checks what reviews, news, maps and local lists say, and recommends who it can trust.", "AI trusts you when your name, phone and address match everywhere. Old info splits you into several weak businesses.", "AI can only recommend what it can read. If a service is only in a picture, or not on your site, AI doesn't know you offer it.", "Whoever AI trusts first gets named, gets reviews and gets named more. It snowballs, for you or for a rival."];
const TALK: Record<string, { ask: string; points: string[]; model: string }> = {
  ...Object.fromEntries(RULE_SAY.map((m, i) => [`how:${i + 1}`, { ask: `Rule ${i + 1} is on the screen. Say it to me, the owner, in your own words. One or two sentences.`, points: ["The rule's idea in plain words", "Short, no jargon", "Ties it to their business or their customers"], model: m }])),
  "score:1": { ask: "This is my score: 43, and the top rival nearby is at 74. What do you say, and what do you do right after?", points: ["Read the headline out loud", "Say what the score means: how often AI names them compared with rivals", "Pause and let it land, or ask how it feels", "No pitching yet"], model: "This is your AI score, 43 out of 100. It's how often AI names you when people ask for what you do. The top med spa near you is at 74. (pause) Did you expect that?" },
  "score:2": { ask: "Now I'm looking at the leaderboard. What do you point out?", points: ["Name the rival AI picks more often", "Ask if they know them", "Mention Google visits or reviews side by side, briefly"], model: "AI names Amazon Aesthetics more than anyone. Do you know them? You can see their Google visits and reviews right next to yours." },
  "score:3": { ask: "This screen says what it's worth. How do you walk me through it?", points: ["Searches a month, times 2.3% that become customers, times average spend", "Ask for my real average spend and move the slider", "Frame it as money going to someone else now"], model: "About 680 people a month search for what you offer here. About 2.3% become patients. At your average visit, that's this much a month, and right now most of it goes to someone AI names instead. What's your real average spend? Let's set it." },
  "ask:1": { ask: "Here are the searches. What do I need to know about this table?", points: ["These are real searches people make in my area", "Checked in Google and four AIs (ChatGPT, Gemini, Perplexity, Claude)", "Green means AI named me", "Point to one search I care about"], model: "These are real searches people make around you, checked in Google, ChatGPT, Gemini, Perplexity and Claude. Green means AI named you. Look at lip filler: that's one you care about, and AI skips you." },
  "ask:2": { ask: "Now it shows who shows up when it isn't me. What do you say?", points: ["Show who takes their spot", "Ask who they lose patients to", "Let the owner react before moving on"], model: "When it isn't you, this is who AI names instead. Is that who you lose patients to?" },
  "checks:1": { ask: "What's this Blueprint thing? Explain it like I'm busy.", points: ["One verified record of the business", "It feeds all 11 things AI checks", "One team instead of separate vendors", "Simple, under 20 seconds"], model: "We build one verified record of your business, the Blueprint, and it feeds all 11 places AI checks. One source of truth everywhere AI looks, run by one team instead of nine vendors." },
  "checks:2": { ask: "Here are my 11 checks. Walk me through them.", points: ["Pick the one or two that hurt most, don't read all 11", "Say each in plain words", "Tie it back to a rule (looking the same everywhere, what AI can read)"], model: "I won't read all 11. These two matter most: your directory listings don't match, and that's rule 4, AI trusts what looks the same everywhere. And your services aren't written on your site, so AI can't read them." },
  "why:1": { ask: "Why should I believe this works?", points: ["Results from businesses like theirs, after we started", "Proof, not promises", "Only say what's on the screen"], model: "Here's what happened to practices like yours after we started. This med spa went from a score in the 40s to the 80s. That's the proof, not a promise." },
  "plan:1": { ask: "OK, what does it cost?", points: ["Value before cost: what a top spot is worth next to the price", "One team, one Blueprint, all 11 checks", "The guarantee: in AI answers by day 90, or billing stops"], model: "A top spot here is worth about $6,700 a month in ads. We're $5,000, one team, all 11 checks. And it's guaranteed: you're in AI answers by day 90, or billing stops until you are." },
  "plan:2": { ask: "Will it actually pay for itself?", points: ["The number of new patients that covers the price", "Use my own numbers from the questions", "Ask if that number is realistic for me"], model: "It pays for itself at 2 to 10 new patients a month, using your own numbers. How many new patients do you see a month now? Does that sound doable?" },
  "plan:3": { ask: "How is this different from my SEO agency?", points: ["Only say what's on the screen", "It replaces several vendors with one plan", "Don't bash other agencies"], model: "Side by side: an SEO agency covers some of this list. We cover all of it, plus the AI part they don't touch, as one plan. Your agency isn't wrong, it's just built for ten blue links." },
  "plan:4": { ask: "What happens after I sign?", points: ["Month by month: foundation, clean-up, content, authority, reach", "The day 90 guarantee", "Keeps it simple"], model: "Month one is the foundation, then clean-up, content, authority and reach. By day 90 you're in AI answers, guaranteed." },
  "prop:1": { ask: "Sum it up for me.", points: ["Where they are now", "What it would take", "What gets fixed first", "Check for questions"], model: "You're at 43, the top rival is at 74. It takes the Blueprint and the 11 checks. First we fix your listings and your service pages. What questions do you have?" },
  "prop:2": { ask: "I like it, but $5,000 is a lot. What now?", points: ["Acknowledge the concern, don't argue", "Use a line from objection training (pays for itself, guarantee, month to month)", "Hand off: book the call with the team, don't negotiate price", "Send the proposal by email or text from the page"], model: "That's fair, it's a real number. It pays for itself at a few new patients, it's month to month, and it's guaranteed by day 90. Let's get you on a call with Steve to talk it over. I'll text you this proposal now." },
};
async function auditSteps(): Promise<{ version: string; url: string; steps: any[] } | null> {
  const { data: kv } = await db.from("ob_kv").select("v").eq("k", "audit-steps").maybeSingle();
  if (kv?.v?.at && Date.now() - Date.parse(kv.v.at) < 36e5 && kv.v.steps?.length) return kv.v;
  const j = await fetch(AUDIT_SITE + "training/steps.json", { headers: { "cache-control": "no-cache" } }).then((r) => r.ok ? r.json() : null).catch(() => null);
  if (!j?.steps?.length) return kv?.v?.steps?.length ? kv.v : null;
  const v = { version: String(j.version || ""), url: String(j.url || AUDIT_SITE), steps: j.steps, at: new Date().toISOString() };
  if (kv?.v?.version && kv.v.version !== v.version) {
    const miss = v.steps.filter((x: any) => !TALK[`${x.id}:${x.step}`]).map((x: any) => `${x.chapter} ${x.step} (${x.title})`);
    await slack(`The audit changed, and the rep training screenshots updated with it.${miss.length ? ` These screens have no talking points for Zara's audit practice yet: ${miss.join("; ")}. Add them to TALK in onboard.ts.` : ""}`);
  }
  await db.from("ob_kv").upsert({ k: "audit-steps", v });
  return v;
}
const PRACTICE_PASS = 0.7;
async function practiceGet(invId: string) { const { data } = await db.from("ob_kv").select("v").eq("k", "practice:" + invId).maybeSingle(); return data?.v || null; }
const practiceSet = (invId: string, v: any) => db.from("ob_kv").upsert({ k: "practice:" + invId, v });
async function practiceSay(inv: any, text: string, extra: any = {}) { await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: "sms_out", ms: 0, data: { text, by: "practice", ch: "app", ...extra } }); }
async function practiceShow(inv: any, P: any, S: any, lead = "") {
  const st = S.steps[P.i], t = TALK[`${st.id}:${st.step}`];
  const ask = t ? t.ask : `This screen is "${st.title}". What would you say to me here?`;
  await practiceSay(inv, `${lead ? lead + "\n\n" : ""}Screen ${P.i + 1} of ${S.steps.length} · ${st.chapter}${st.title ? `: ${st.title}` : ""}\n\n${ask}`, { img: AUDIT_SITE + "training/" + st.img, demo: `${S.url}#${st.id}`, step: P.i + 1, of: S.steps.length });
}
async function practiceStart(inv: any) {
  const S = await auditSteps(); if (!S) return false;
  const P = { i: 0, tries: 0, scores: [] as number[], version: S.version, started: new Date().toISOString(), done_at: (await practiceGet(inv.id))?.done_at || null, best: (await practiceGet(inv.id))?.best || 0, active: true };
  await practiceSet(inv.id, P);
  await practiceShow(inv, P, S, `Let's practice the audit. I'll play Dana, the owner of Hello Smooth Med Spa, and you run it like a real call. I'll show you each screen here and you tell me what you'd say. If you can, open the demo on a laptop and click along:\n${S.url}\n\n${S.steps.length} screens, about 15 minutes. You can stop anytime and pick up where you left off.`);
  return true;
}
async function practiceAnswer(inv: any, text: string) {
  const P = await practiceGet(inv.id), S = await auditSteps();
  if (!P?.active || !S) return false;
  if (/^\s*(stop|pause|quit|exit|end practice)\s*[.!]?\s*$/i.test(text)) { await practiceSet(inv.id, { ...P, active: false }); await practiceSay(inv, `Paused at screen ${P.i + 1}. Tap "Practice the audit" anytime to pick up from here.`); return true; }
  const st = S.steps[Math.min(P.i, S.steps.length - 1)], t = TALK[`${st.id}:${st.step}`];
  const sys = `You are Zara Fontaine, a sales coach, running an audit role-play with a new rep. ${ZARA_VOICE} You also play Dana, the owner of Hello Smooth Med Spa (score 43, area average 45, top rival 74, rival Amazon Aesthetics), who is warm but busy and a little skeptical. The rep just said what they'd say on one screen of the AI visibility audit. Grade it against the key points: pass if they covered most of them in plain, confident words (it doesn't have to be word for word). Return JSON only:
{"pass": true|false, "score": 0-100, "owner": "Dana's short, in-character reaction (one sentence, or empty if they failed)", "coach": "your coaching in 1 to 3 short sentences: what was good, and the one thing to add or change. Plain words, no em dashes, no markdown."}`;
  const prompt = `Screen: ${st.chapter} ${st.step}: ${st.title}\nWhat Dana asked: ${t ? t.ask : "What would you say here?"}\nKey points: ${t ? t.points.join("; ") : "Explain the screen in plain words and ask a question"}\nA strong answer sounds like: ${t ? t.model : "(none)"}\n\nThe rep said: "${text.slice(0, 1200)}"`;
  const g = await gemini("practice", { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: 500, temperature: 0.3 } });
  let o: any = {}; try { o = g.ok ? JSON.parse(g.text.replace(/^```(json)?|```$/g, "").trim()) : {}; } catch { o = {}; }
  if (!g.ok) { await practiceSay(inv, "Give me a sec, I couldn't grade that one. Send it again?"); return true; }
  const clean = (x: any) => String(x || "").replace(/\u2014/g, ", ").replace(/\*\*/g, "").trim();
  const pass = !!o.pass, tries = P.tries + 1;
  if (!pass && tries < 2) { await practiceSet(inv.id, { ...P, tries }); await practiceSay(inv, `${clean(o.coach)}\n\nTry it once more.`); return true; }
  const scores = [...P.scores]; scores[P.i] = pass ? (tries === 1 ? 1 : 0.75) : 0;
  const lead = pass ? `${o.owner ? `Dana: "${clean(o.owner)}"\n\n` : ""}${clean(o.coach)}` : `${clean(o.coach)}\n\nHere's one way to say it: "${t ? t.model : "Explain what's on screen in one sentence, then ask a question."}"`;
  const i = P.i + 1;
  if (i >= S.steps.length) {
    const pct = scores.reduce((a, b) => a + (b || 0), 0) / S.steps.length, ok = pct >= PRACTICE_PASS;
    const best = Math.max(Number(P.best) || 0, Math.round(pct * 100));
    await practiceSet(inv.id, { ...P, i, tries: 0, scores, active: false, best, last_pct: Math.round(pct * 100), finished: new Date().toISOString(), done_at: P.done_at || (ok ? new Date().toISOString() : null) });
    await practiceSay(inv, `${lead}\n\nThat's the whole audit! You scored ${Math.round(pct * 100)}%. ${ok ? "That's a pass. Next step: a practice audit with Bridgette, then the team clears you to run real ones. Want me to set it up?" : `You need ${Math.round(PRACTICE_PASS * 100)}% to pass. Run it again when you're ready; the screens you missed are where to focus.`}`);
    if (ok) await slack(`${inv.name} passed the audit practice with Zara (${Math.round(pct * 100)}%).`);
    await marcusRemember(inv).catch(() => {});
    return true;
  }
  const N = { ...P, i, tries: 0, scores };
  await practiceSet(inv.id, N);
  await practiceShow(inv, N, S, lead);
  return true;
}
// ---------- Audit access: reps run live AI audits once they finish the audit training and the team clears them ----------
// The pass is "rp_<rep id>_<signature>": lair-api asks ob-audit-pass-check whether it's live, so clearing a rep off stops it.
const AUDIT_COURSES: [string, string][] = [["rules", "How AI picks: the 6 rules"], ["ai-basics", "How AI search works"], ["why-ai", "Why practices struggle, and how AI helps"], ["spokes", "How we do it: the 11 spokes"], ["stats", "Stats to memorize"], ["first-talk", "The first conversation"], ["objections", "Objection handling"]];
async function auditSecret() {
  const { data } = await db.from("ob_kv").select("v").eq("k", "audit-pass").maybeSingle();
  if (data?.v?.secret) return String(data.v.secret);
  const secret = Array.from(crypto.getRandomValues(new Uint8Array(32))).map((x) => x.toString(16).padStart(2, "0")).join("");
  await db.from("ob_kv").upsert({ k: "audit-pass", v: { secret, at: new Date().toISOString() } });
  const { data: again } = await db.from("ob_kv").select("v").eq("k", "audit-pass").maybeSingle();   // two at once: keep the one saved
  return String(again?.v?.secret || secret);
}
async function auditSig(id: string, ver: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(await auditSecret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}:${ver}`)));
  return Array.from(sig.slice(0, 18)).map((x) => x.toString(16).padStart(2, "0")).join("");
}
async function auditStatus(inv: any) {
  const tr = inv.profile?.training || {};
  const { count } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("page", "training").eq("type", "depth").in("data->>pct", ["75", "90", "100"]);
  const reqs = [{ k: "101", t: "Read Sales Training 101", done: (count || 0) > 0 },
    ...AUDIT_COURSES.map(([k, t]) => ({ k, t: `Pass ${t}`, done: (Number(tr[k]?.best) || 0) >= 80 })),
    { k: "practice", t: "Practice the audit with Zara", done: !!(await practiceGet(inv.id))?.done_at }];
  const trained = reqs.every((r) => r.done), cl = inv.profile?.audit_cleared || null;
  const cleared = !!(cl && cl.on);
  return { reqs, trained, cleared, cleared_by: cleared ? cl.by || "" : "", ready: trained && cleared && !!inv.signed_at && !inv.archived };
}
async function obHandle(route: string, req: Request, url: URL): Promise<Response | null> {
  if (route === "ob-config") return json(req, { google_client_id: env("GOOGLE_CLIENT_ID") || "" });
  if (route === "ob-audit-pass-check") {
    // Asked by lair-api (the audit tool's server) for every new rep pass: is it live, and whose is it?
    const b = JSON.parse((await req.text().catch(() => "")) || "{}");
    const m = /^rp_([0-9a-f]{32})_([0-9a-f]{36})$/.exec(String(b.pass || ""));
    if (!m) return json(req, { ok: false });
    const id = m[1].replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
    const { data: inv } = await db.from("ob_invites").select("id,name,profile,signed_at,archived").eq("id", id).maybeSingle();
    if (!inv) return json(req, { ok: false });
    const ver = Number(inv.profile?.audit_cleared?.v) || 0;
    const good = m[2] === await auditSig(inv.id, ver) && !!inv.profile?.audit_cleared?.on && !!inv.signed_at && !inv.archived;
    return json(req, good ? { ok: true, rep: inv.id.replace(/-/g, "") } : { ok: false });
  }

  if (route === "ob-auth") {
    const b = JSON.parse((await req.text()) || "{}");
    let em = "", name = "", picture = "";
    if (b.credential && env("GOOGLE_CLIENT_ID")) {
      const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(b.credential));
      const j = r.ok ? await r.json() : {};
      if (j.aud !== env("GOOGLE_CLIENT_ID") || String(j.email_verified) !== "true") return json(req, { error: "Google sign-in failed. Try again." }, 401);
      em = String(j.email).toLowerCase(); name = j.name || j.given_name || em; picture = j.picture || "";
    } else return json(req, { error: "Sign in with your Local AI Registry Google account." }, 401);
    if (!(await isTeamEmail(em))) return json(req, { error: `${em} doesn't have console access yet. Sign in with your work Google account, or ask Steve to give this account access.` }, 403);
    const tok = token();
    await db.from("ob_sessions").insert({ token: tok, email: em, name, picture, expires_at: new Date(Date.now() + 30 * 864e5).toISOString() });
    return json(req, { session: tok, email: em, name, picture });
  }

  if (route === "ob-vcard") {
    // Contact card attached to the first text, so the number saves as us. Number comes from the OB_SMS_NUMBER secret.
    const [nm, org] = OB_CONTACT().split(/,\s*/);
    const parts = (nm || "").split(" ");
    const v: string[] = ["BEGIN:VCARD", "VERSION:3.0", `N:${parts.slice(1).join(" ")};${parts[0] || ""};;;`, `FN:${nm}`, `ORG:${org || "Local AI Registry"}`, "TITLE:Director of Sales Ops",
      `TEL;TYPE=CELL,VOICE:${herLine()}`, "URL:https://localairegistry.com"];
    const { data: gm } = await db.from("zara_state").select("v").eq("k", "google").maybeSingle(); v.push(`EMAIL;TYPE=WORK:${gm?.v?.email || "zara@localairegistry.com"}`, "NOTE:Sales Ops at Local AI Registry. An AI\\, built by Lumis Cognition.");
    // Her portrait goes inside the file, so iPhones show it on the card. Small on purpose: big ones get dropped.
    const photo = "https://salesops.localairegistry.com/zara/zara-vcard.jpg";
    {
      const pr = await fetch(photo).catch(() => null);
      if (pr && pr.ok) {
        const bytes = new Uint8Array(await pr.arrayBuffer());
        let bin = ""; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        const b64 = btoa(bin), lines = ["PHOTO;ENCODING=b;TYPE=JPEG:" + b64.slice(0, 46)];
        for (let i = 46; i < b64.length; i += 74) lines.push(" " + b64.slice(i, i + 74));
        v.push(...lines);
      }
    }
    v.push("END:VCARD", "");
    const vc = v.join("\r\n");
    return new Response(vc, { headers: { "content-type": "text/vcard; charset=utf-8", "content-disposition": 'attachment; filename="Zara Fontaine.vcf"', "access-control-allow-origin": "*" } });
  }
  if (route === "ob-rep-auth") {
    // Reps sign in with Google: any verified Google account whose email is their invite email, their work email or their connected Gmail.
    // The first sign-in turns their old personal link off (unless "keep" is set by the team).
    const b = JSON.parse((await req.text()) || "{}");
    if (!b.credential || !env("GOOGLE_CLIENT_ID")) return json(req, { error: "Google sign-in isn't available right now." }, 503);
    const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(b.credential));
    const j = r.ok ? await r.json() : {};
    if (j.aud !== env("GOOGLE_CLIENT_ID") || String(j.email_verified) !== "true") return json(req, { error: "Google sign-in failed. Try again." }, 401);
    const em = String(j.email).toLowerCase().trim();
    let inv: any = null;
    const cur = b.t ? await obInvite(String(b.t)) : null;   // signing in from inside the app links this Google account to that rep
    if (cur && !cur._pv && cur.signed_at) inv = cur;
    if (!inv) { const { data } = await db.from("ob_invites").select("*").eq("archived", false).not("signed_at", "is", null).or(`email.ilike.${em.replace(/[,()%_]/g, "")},profile->>work_email.eq.${em.replace(/[,()]/g, "")},profile->>google_login.eq.${em.replace(/[,()]/g, "")}`).limit(2); if (data && data.length === 1) inv = data[0]; }
    if (!inv) { const { data: g } = await db.from("ob_google").select("invite_id").eq("email", em).maybeSingle(); if (g) { const { data } = await db.from("ob_invites").select("*").eq("id", g.invite_id).eq("archived", false).not("signed_at", "is", null).maybeSingle(); inv = data; } }
    if (!inv) return json(req, { error: `${em} isn't linked to a rep account. Open your personal link once and sign in from there, or ask the team.` }, 404);
    if (inv.profile?.google_login && inv.profile.google_login !== em) return json(req, { error: `This account signs in with ${inv.profile.google_login}.` }, 403);
    const pr = { ...(inv.profile || {}) };
    if (!pr.google_login) { pr.google_login = em; if (em.endsWith("@localairegistry.com") && !pr.work_email) pr.work_email = em; await db.from("ob_invites").update({ profile: pr }).eq("id", inv.id); await slack(`${inv.name} now signs in with Google (${em}). Their old personal link is off.`); }
    const tok = "rs." + token();
    await db.from("ob_rep_sessions").insert({ token: tok, invite_id: inv.id, email: em, expires_at: new Date(Date.now() + 180 * 864e5).toISOString() });
    return json(req, { t: tok, name: inv.name });
  }
  if (route === "ob-rep-signout") {
    const b = JSON.parse((await req.text()) || "{}");
    if (String(b.t || "").startsWith("rs.")) await db.from("ob_rep_sessions").delete().eq("token", String(b.t));
    return json(req, { ok: true });
  }
  if (route === "ob-terms") return json(req, { fields: OB_TERMS });

  if (["ob-invite", "ob-hello", "ob-list", "ob-detail", "ob-update", "ob-resend", "ob-hook-setup", "ob-delete", "ob-merge", "ob-reply", "ob-calendly-setup", "ob-suggest", "ob-ai-status", "ob-ai-topup", "ob-team", "ob-confirm", "ob-audit-clear", "ob-log"].includes(route)) {
    const me = await obSession(req);
    if (!me) return json(req, { error: "Please sign in again." }, 401);
    if (!await leaderOf(me.email)) return json(req, { error: NOT_OPEN }, 403);
    if (route === "ob-invite") {
      const b = JSON.parse((await req.text()) || "{}");
      const s = (k: string, n = 160) => String(b[k] ?? "").trim().slice(0, n);
      const name = s("name", 120), em = s("email").toLowerCase(), phone = s("phone", 40);
      if (!name) return json(req, { error: "Add their name." }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return json(req, { error: "That email doesn't look right." }, 400);
      if (phone && !/^\+1\d{10}$/.test(normPhone(phone))) return json(req, { error: "Enter a 10-digit US mobile number." }, 400);
      const emp_type = b.emp_type === "W-2" ? "W-2" : "1099";
      const role = ["Sales rep", "Referral partner"].includes(b.role) ? b.role : "Sales rep";
      const row = { token: token().slice(0, 32), name, first_name: firstName(name), email: em, phone: phone ? normPhone(phone) : "", emp_type, role, invited_by_email: me.email, invited_by_name: me.name, notes: s("notes", 2000), terms: cleanTerms({ ...(b.terms || {}), kept: 0 }) };
      // 1 record per person. Same email or same number means we already have them, so nothing is saved and nothing goes out.
      const twin = await sameOne(em, row.phone); if (twin) return json(req, { error: twinLine(twin), dup: twin.id }, 409);
      if (b.ext) {
        // Someone who already has a deal with us. Signed elsewhere (ext.signed is the date) or still to sign. "load" adds them quietly.
        const on = String(b.ext.signed || ""), where = String(b.ext.where || "PandaDoc").trim().slice(0, 60);
        if (on && (!/^\d{4}-\d\d-\d\d$/.test(on) || Date.parse(on) > Date.now())) return json(req, { error: "Check the date they signed." }, 400);
        const signed_at = on ? new Date(on + "T20:00:00Z").toISOString() : null;
        const r2: any = { ...row, phone: "", terms: cleanTerms({ ...(b.terms || {}), kept: 1 }), email_sent: false, sms_sent: false, profile: { held: { phone: row.phone, by: me.name }, ...(on ? { ext: { where, on } } : {}) }, ...(on ? { signed_at: Date.parse(signed_at!) > Date.now() ? new Date().toISOString() : signed_at, stage: "signed" } : {}) };
        const { data: x, error: e2 } = await db.from("ob_invites").insert(r2).select().single();
        if (e2 || !x) return json(req, { error: "Could not save them." }, 500);
        if (on) {
          const { error: e3 } = await db.from("ob_signatures").insert({ invite_id: x.id, legal_name: name, email: em, agreement_version: "external:" + where, consent_text: `Signed outside this platform (${where}). Recorded by ${me.name}.`, signed_at: x.signed_at, terms: x.terms });
          if (e3) { await db.from("ob_invites").delete().eq("id", x.id); return json(req, { error: "Could not save their signed record." }, 500); }
          await ensureCode(x);
        }
        if (b.load) return json(req, { invite: x, link: invLink(x), held: true });
        const h = await obHello(x);
        await slack(`${me.name} added ${name} to Sales Ops.${on ? " Already signed, so Zara just said hello and sent their dashboard." : " They still need to sign."}`);
        return json(req, { invite: h || x, link: invLink(h || x) });
      }
      const { data: inv, error } = await db.from("ob_invites").insert(row).select().single();
      if (error || !inv) return json(req, { error: "Could not save the invite." }, 500);
      const ok = await obSendInvite(inv);
      const texted = inv.phone ? await obText(inv, obSms(inv)) : false;
      await db.from("ob_invites").update({ email_sent: ok, sms_sent: texted }).eq("id", inv.id);
      await slack(`${me.name} invited ${name} (${role}, ${emp_type}) to onboarding.${ok ? " Welcome email sent." : " The email did not send."}${texted ? " Welcome text sent." : ""}`);
      return json(req, { invite: { ...inv, email_sent: ok, sms_sent: texted }, link: obLink(inv.token), sms: obSms(inv), sms_ready: smsReady() });
    }
    if (route === "ob-log") {
      // A teammate called someone. Write it down so the next person knows.
      const b = JSON.parse((await req.text()) || "{}"), how = String(b.how || "");
      if (!["Talked", "Left a voicemail", "No answer"].includes(how)) return json(req, { error: "Pick how the call went. Nothing was saved." }, 400);
      const { data: inv } = await db.from("ob_invites").select("id").eq("id", String(b.id || "")).maybeSingle(); if (!inv) return json(req, { error: "Not found." }, 404);
      const { error } = await db.from("ob_events").insert({ invite_id: inv.id, sid: "call", page: "", type: "call_log", ms: 0, data: { how, note: String(b.note || "").trim().slice(0, 1500), by: me.name || me.email } });
      return error ? json(req, { error: "The call wasn't saved. Try again." }, 500) : json(req, { ok: true });
    }
    if (route === "ob-hello") {
      const b = JSON.parse((await req.text()) || "{}");
      const { data: inv } = await db.from("ob_invites").select("*").eq("id", String(b.id || "")).eq("archived", false).maybeSingle();
      if (!inv) return json(req, { error: "Not found." }, 404);
      const h = await obHello(inv);
      if (!h) return json(req, { error: "Zara already said hello." }, 409);
      await slack(`${me.name} had Zara say hello to ${inv.name}.${h.sms_sent ? " Text sent." : ""}${h.email_sent ? " Email sent." : ""}`);
      return json(req, { ok: true, invite: h, link: invLink(h) });
    }
    if (route === "ob-resend") {
      const b = JSON.parse((await req.text()) || "{}");
      const { data: inv } = await db.from("ob_invites").select("*").eq("id", b.id).single();
      if (!inv) return json(req, { error: "Not found." }, 404);
      if (inv.profile?.held) return json(req, { error: "Use Say hello first." }, 409);
      const ok = await obSendInvite(inv);
      const { count: replied } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("type", "sms_in");
      const texted = b.text !== false && inv.phone ? await obText(inv, replied ? obLinkSms(inv) : obSms(inv), !!replied) : false;
      return json(req, { ok, texted, sms: obSms(inv), link: invLink(inv) });
    }
    if (route === "ob-ai-status") {
      // Console card: estimated Gemini balance, spend and forecast.
      const f = await aiForecast();
      const { data: tops } = await db.from("ob_ai_credit").select("at,usd").order("at", { ascending: false }).limit(5);
      const { data: errs } = await db.from("ob_ai_usage").select("at,err").eq("ok", false).order("at", { ascending: false }).limit(1);
      return json(req, { ...f, tops: tops || [], lastError: errs && errs[0] ? errs[0] : null, auto: env("OB_AUTOREPLY") !== "off" });
    }
    if (route === "ob-ai-topup") {
      // Log a top-up after adding credit in AI Studio, so the balance and forecast stay right.
      const b = JSON.parse((await req.text()) || "{}");
      const usd = Math.round(Number(b.usd) * 100) / 100;
      if (!(usd > 0 && usd <= 10000)) return json(req, { error: "Enter the dollar amount you added." }, 400);
      await db.from("ob_ai_credit").insert({ usd, note: String(b.note || "").slice(0, 200), by_email: me ? me.email : "" });
      return json(req, { ok: true, ...(await aiForecast()) });
    }
    if (route === "ob-reply") {
      // A teammate replies as Zara from the console.
      const b = JSON.parse((await req.text()) || "{}");
      const text = String(b.text || "").trim().slice(0, 1500);
      if (!text) return json(req, { error: "Type a message." }, 400);
      const { data: inv } = await db.from("ob_invites").select("*").eq("id", b.id).single();
      if (!inv || !inv.phone) return json(req, { error: "No phone number for this person." }, 400);
      // Only links to our own sites can go out as Zara. Anything else is refused.
      const SAFE = /(^|\.)(localairegistry\.com|lumiscognition\.com|calendly\.com|gusto\.com)$/i;
      const hosts = (text.match(/\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:com|net|org|io|ai|co|xyz|app|us|me|tv|info|biz|ly|gg|link|site|online|club|live|shop|store|tk|ru|cn)\b/gi) || []).map((h) => h.replace(/^https?:\/\//i, "").toLowerCase());
      const bad = hosts.filter((h) => !SAFE.test(h));
      if (bad.length) return json(req, { error: `Zara can only send links to our own sites. Remove: ${bad.join(", ")}` }, 400);
      // The same text failed a moment ago: don't hammer the texting service, show the real reason instead.
      const { data: recent } = await db.from("ob_events").select("at,data").eq("invite_id", inv.id).eq("type", "sms_fail").gt("at", new Date(Date.now() - 90e3).toISOString()).limit(5);
      if ((recent || []).some((e: any) => e.data?.text === text)) return json(req, { error: smsWhy(recent![0].data?.err || "") }, 502);
      if (b.group) {
        // The page names the exact group. It has to be one this person is really in. Never the last one used, never a guess.
        const gs = await groupsOf(inv), g = gs.find((x) => x.id === String(b.group)) || (b.group === true && gs.length === 1 ? gs[0] : null);
        if (!g) return json(req, { error: gs.length ? "Pick which group first. Nothing was sent." : "I couldn't find that group. Nothing was sent." }, 400);
        const who = "group", target = g.id;
        const ok = await smsSend(target, text);
        await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: ok ? "sms_out" : "sms_fail", ms: 0, data: { text, by: me?.email || "", group: who, gid: target, ...(ok ? {} : { err: LAST_SMS_ERR }) } });
        return json(req, ok ? { ok: true } : { error: smsWhy(LAST_SMS_ERR) }, ok ? 200 : 502);
      }
      const ok = await obText(inv, text, false, 2, me?.email || "");
      return json(req, ok ? { ok: true } : { error: smsWhy(LAST_SMS_ERR) }, ok ? 200 : 502);
    }
    if (route === "ob-merge") {
      // 2 records for 1 person become 1. Everything said, every lead and every note moves to the one that stays. The other is put away, never erased.
      const b = JSON.parse((await req.text()) || "{}"), one = async (id: any) => (await db.from("ob_invites").select("*").eq("id", String(id || "")).eq("archived", false).maybeSingle()).data as any;
      if (!["steve", "aneesh"].includes(await leaderOf(me.email))) return json(req, { error: "Only Steve and Aneesh can do that." }, 403);
      const keep = await one(b.keep), gone = await one(b.gone); if (!keep || !gone || keep.id === gone.id) return json(req, { error: "Pick 2 different people." }, 400);
      const twin = await sameOne(gone.email, gone.phone || gone.profile?.held?.phone || "", gone.id); if (twin?.id !== keep.id) return json(req, { error: "Those 2 don't share an email or a number. Nothing changed." }, 409);
      if (gone.signed_at) return json(req, { error: `Keep the one ${firstName(gone.name)} signed. Nothing changed.` }, 409);
      for (const t of ["ob_events", "ob_leads"]) { const { error } = await db.from(t).update({ invite_id: keep.id }).eq("invite_id", gone.id); if (error) return json(req, { error: "It didn't finish. Try again. Nothing was lost." }, 500); }
      const { profile: gp } = gone, prof: any = { ...(gp || {}), ...(keep.profile || {}) }; if (!keep.profile?.held) delete prof.held;
      const { error: e1 } = await db.from("ob_invites").update({ profile: prof, phone: keep.phone || (keep.profile?.held ? "" : gone.phone || gp?.held?.phone || ""), notes: [...new Set([keep.notes, gone.notes].map((x: any) => String(x || "").trim()).filter(Boolean))].join("\n").slice(0, 4000) }).eq("id", keep.id); if (e1) return json(req, { error: "It didn't finish. Try again. Nothing was lost." }, 500);
      const { data: bios } = await db.from("zara_state").select("k,v").in("k", [`bio:${keep.id}`, `bio:${gone.id}`]), kb = bios?.find((x: any) => x.k === `bio:${keep.id}`), gb = bios?.find((x: any) => x.k === `bio:${gone.id}`); if (gb?.v?.sure && !kb?.v?.sure) await db.from("zara_state").upsert({ k: `bio:${keep.id}`, v: gb.v });
      const { data: zp } = await db.from("zara_people").select("id,invite_id").in("invite_id", [keep.id, gone.id]), zk = zp?.find((x: any) => x.invite_id === keep.id), zg = zp?.find((x: any) => x.invite_id === gone.id);
      if (zg && zk) { await db.from("zara_events").update({ person_id: zk.id }).eq("person_id", zg.id); await db.from("zara_people").update({ invite_id: null, email: null }).eq("id", zg.id); } else if (zg) await db.from("zara_people").update({ invite_id: keep.id }).eq("id", zg.id);
      await db.from("ob_invites").update({ archived: true, profile: { ...(gp || {}), merged: { into: keep.id, by: me.name, at: new Date().toISOString() } } }).eq("id", gone.id);
      return json(req, { ok: true, said: `${keep.name} is 1 person now.` });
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
    if (route === "ob-suggest") {
      // AI-drafted replies for Zara. A person picks one, edits it if needed, and sends it.
      if (!env("GEMINI_API_KEY") && !env("ANTHROPIC_API_KEY")) return json(req, { error: "Add GEMINI_API_KEY in Supabase secrets to turn on suggested replies.", off: true }, 400);
      const id = url.searchParams.get("id") || "";
      const { data: inv } = await db.from("ob_invites").select("*").eq("id", id).single();
      if (!inv) return json(req, { error: "Not found." }, 404);
      const evs = await allRows(() => db.from("ob_events").select("type,data,at,page").eq("invite_id", id).order("at", { ascending: true }));
      const smsEv = (evs || []).filter((e) => /sms_(in|out)/.test(e.type)).slice(-14);
      const lastInEv = [...smsEv].reverse().find((e) => e.type === "sms_in");
      const groupMode = !!(lastInEv && lastInEv.data?.group) && url.searchParams.get("to") !== "1on1";
      const texts = smsEv.map((e) => `${e.data?.group ? "[group text] " : "[1:1] "}${e.type === "sms_in" ? (e.data?.from || inv.name) : "Zara"}: ${String(e.data?.text || "").replace(/^\[Group text with [^\]]+\] /, "").slice(0, 600)}`).join("\n");
      const pagesRead = [...new Set((evs || []).filter((e) => e.type === "open").map((e) => e.page))].join(", ") || "nothing yet";
      const t = await payTerms(inv);
      const code = inv.signed_at ? await ensureCode(inv) : "";
      const facts = [
        `Person: ${inv.name}. Role: ${inv.role}, ${inv.emp_type}. Title: ${t.title}. Invited by ${inv.invited_by_name || "the team"}.`,
        `Status: ${inv.signed_at ? "signed their agreement on " + String(inv.signed_at).slice(0, 10) : inv.first_open_at ? "opened their package but hasn't signed" : "hasn't opened their package yet"}. Pages they've opened: ${pagesRead}.`,
        `Their onboarding package / hub link: ${OB_SITE}?t=${inv.token}`,
        inv.signed_at ? `Their personal booking link (credited to them, and the call is with ${bookFor(inv).who}): ${repLink(code)}. Sales Training 101: ${OB_SITE}playbook/?t=${inv.token}` : "",
        `Company website: localairegistry.com (Local AI Registry). Sister company: Lumis Cognition (lumiscognition.com), consumer behavior data and strategy for brands.`,
        `What Local AI Registry does: gets local businesses named when people ask AI assistants (ChatGPT, Google AI, Perplexity, Gemini, Claude) for a recommendation. Guaranteed. One team instead of many agencies.`,
        `People: Aneesh Patel (co-founder, CEO of Lumis Cognition), Steve Lee (co-founder, CEO of Local AI Registry), Bridgette DeBrino (VP Marketing and Sales, runs sales training), Eric Sim (COO, payments, Gusto, email and access). Front desk (213) 928-2348.`,
        `Zara Fontaine is their dedicated sales support, available by text 9 to 5 Pacific, Monday to Friday.`,
      ].filter(Boolean).join("\n");
      const sys = `You draft iMessage replies for Zara Fontaine, dedicated sales support at Local AI Registry, texting a new sales rep or referral partner. ${ZARA_VOICE}
Write like a warm, sharp, real person texting: short, plain words, no corporate filler, no em dashes, at most one emoji and usually none.
Answer exactly what they asked using only the facts given. If you don't know something, say you'll check with the team and get back to them. Never invent prices, pay numbers, policies, dates or promises.
Never mention terms, conditions or fine print. You may say "Guaranteed" about the outcome, nothing more.
Write links as plain addresses without https://.
Return only JSON: {"replies":["...","...","..."]} with three different options: a direct answer, a slightly warmer version, and one that also nudges the next step for where they are.`;
      const groupNote = groupMode
        ? `\nThe latest message came in a GROUP text that includes ${inv.name} and a teammate. Lines marked [group text] were said there, by the person named before the colon. People there may be talking to each other, not to Zara. Only answer what was asked of Zara, keep it short, and write it for the whole group. Never confuse who said what.`
        : `\nLines marked [group text] happened in a separate group chat. This reply goes 1:1 to ${inv.name} only.`;
      const prompt = `Facts:\n${facts}\n\nConversation so far (oldest first):\n${texts || "(no texts yet)"}${groupNote}\n\nDraft Zara's next reply.`;
      let raw = "";
      if (env("GEMINI_API_KEY")) {
        // Gemini (free tier from Google AI Studio). Model can be changed with the OB_AI_MODEL secret.
        const g = await gemini("suggest", { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1200, temperature: 0.7 } });
        if (!g.ok) return json(req, { error: "Couldn't draft replies right now.", detail: JSON.stringify(g.j).slice(0, 200) }, 502);
        raw = g.text;
      } else {
        const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": env("ANTHROPIC_API_KEY"), "anthropic-version": "2023-06-01", "content-type": "application/json" },
          body: JSON.stringify({ model: env("OB_AI_MODEL") || "claude-sonnet-5-5", max_tokens: 700, system: sys, messages: [{ role: "user", content: prompt }] }) }).catch(() => null);
        const j: any = r ? await r.json().catch(() => ({})) : {};
        if (!r || !r.ok) return json(req, { error: "Couldn't draft replies right now.", detail: JSON.stringify(j).slice(0, 200) }, 502);
        raw = (j.content || []).map((c: any) => c.text || "").join("");
      }
      let replies: string[] = [];
      try { replies = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)).replies || []; } catch { replies = []; }
      replies = replies.map((x) => String(x).replace(/\s*—\s*/g, ", ").trim()).filter(Boolean).slice(0, 3);
      return json(req, { replies, group: groupMode });
    }
    if (route === "ob-calendly-setup") {
      // Subscribes to Calendly bookings for the whole org, using the CALENDLY_TOKEN secret.
      if (!env("CALENDLY_TOKEN")) return json(req, { error: "Add CALENDLY_TOKEN in Supabase secrets first." }, 400);
      const H = { authorization: `Bearer ${env("CALENDLY_TOKEN")}`, "content-type": "application/json" };
      const me: any = await fetch("https://api.calendly.com/users/me", { headers: H }).then((r) => r.json()).catch(() => ({}));
      const org = me.resource?.current_organization;
      if (!org) return json(req, { error: "Calendly didn't accept the token.", detail: JSON.stringify(me).slice(0, 200) }, 400);
      const hook = `${env("FN_URL") || "https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair"}/ob-calendly?k=${await obHookKey()}`;
      const r = await fetch("https://api.calendly.com/webhook_subscriptions", { method: "POST", headers: H, body: JSON.stringify({ url: hook, events: ["invitee.created", "invitee.canceled"], organization: org, scope: "organization" }) }).catch(() => null);
      const txt = r ? await r.text().catch(() => "") : "no response";
      return json(req, { ok: !!r && (r.ok || r.status === 409), status: r?.status || 0, detail: txt.slice(0, 300) });
    }
    if (route === "ob-hook-setup") {
      // Registers the Blooio webhook (replies, delivered, read) using the key that lives only in Supabase.
      return json(req, await hookUp());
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
        const { data: k0 } = await db.from("ob_invites").select("terms").eq("id", b.id).single();
        up.terms = cleanTerms({ ...b.terms, kept: k0?.terms?.kept ? 1 : 0 });
      }
      await db.from("ob_invites").update(up).eq("id", b.id);
      return json(req, { ok: true });
    }
    if (route === "ob-audit-clear") {
      // The team clears a rep to run live audits after a practice audit, or takes it back (their pass stops working within minutes).
      const b = JSON.parse((await req.text()) || "{}");
      const { data: inv } = await db.from("ob_invites").select("*").eq("id", String(b.id || "")).single();
      if (!inv) return json(req, { error: "Couldn't find that rep." }, 404);
      const on = !!b.on, old = inv.profile?.audit_cleared || {};
      if (on && !inv.signed_at) return json(req, { error: "They need to sign their agreement first." }, 409);
      const cl = { on, by: me.name || me.email, at: new Date().toISOString(), v: (Number(old.v) || 0) + (on ? 0 : 1) };
      await db.from("ob_invites").update({ profile: { ...(inv.profile || {}), audit_cleared: cl } }).eq("id", inv.id);
      await slack(on ? `${me.name} cleared ${inv.name} to run live AI audits.` : `${me.name} turned off live AI audits for ${inv.name}.`);
      if (on && inv.phone) { const st = await auditStatus({ ...inv, profile: { ...(inv.profile || {}), audit_cleared: cl } }); if (st.ready) await obText(inv, `Big one, ${firstName(inv.profile?.preferred || inv.name)}: you're cleared to run live AI audits! Open any lead in Sales Ops and tap "Run the AI audit".\n${invLink(inv)}#links`, false, 2, "auto").catch(() => {}); }
      return json(req, { ok: true, audit: await auditStatus({ ...inv, profile: { ...(inv.profile || {}), audit_cleared: cl } }) });
    }
    if (route === "ob-confirm") {
      // The team confirms (or un-confirms) a close the rep reported, so it counts toward points and the first-close milestone.
      const b = JSON.parse((await req.text()) || "{}");
      const { data: l } = await db.from("ob_leads").select("id,invite_id,business,stage").eq("id", String(b.id || "")).single();
      if (!l) return json(req, { error: "Couldn't find that lead." }, 404);
      const on = !!b.on;
      await db.from("ob_leads").update(on ? { stage: "signed", confirmed_at: new Date().toISOString(), confirmed_by: me.email } : { confirmed_at: null, confirmed_by: null }).eq("id", l.id);
      if (on) { const { data: inv } = await db.from("ob_invites").select("name").eq("id", l.invite_id).single(); await slack(`${me.name} confirmed ${inv?.name || "a rep"}'s close: ${l.business}. +${PTS.close} points.`); }
      return json(req, { ok: true });
    }
    if (route === "ob-team") {
      // Give or remove console access for the email on an invite.
      const b = JSON.parse((await req.text()) || "{}");
      const { data: inv } = await db.from("ob_invites").select("id,name,email").eq("id", String(b.id || "")).single();
      if (!inv || !inv.email) return json(req, { error: "Couldn't find that person." }, 404);
      const em = String(inv.email).toLowerCase();
      if (b.on) await db.from("ob_team").upsert({ email: em, name: inv.name, added_by: me.email });
      else await db.from("ob_team").delete().eq("email", em);
      return json(req, { ok: true, team: await isTeamEmail(em) });
    }
    if (route === "ob-list") {
      const { data: invs } = await db.from("ob_invites").select("*").order("sent_at", { ascending: false }).limit(500);
      const ids = (invs || []).map((i) => i.id);
      const evs: any[] = [];
      for (let i = 0; i < ids.length; i += 100) {
        evs.push(...await allRows(() => db.from("ob_events").select("invite_id,page,type,ms,at,city,region,data").in("invite_id", ids.slice(i, i + 100)).order("at", { ascending: true }), 200000));
      }
      const allLeads = ids.length ? await allRows(() => db.from("ob_leads").select("invite_id,stage,at,updated_at,confirmed_at").eq("archived", false).in("invite_id", ids), 50000) : [];
      const wkK = weekKey(), wkS = weekStartMs();
      const { data: tm } = await db.from("ob_team").select("email");
      const teamSet = new Set((tm || []).map((r: any) => String(r.email)));
      const out = (invs || []).map((inv) => {
        const mine = evs.filter((e) => e.invite_id === inv.id);
        const pages: Record<string, { ms: number; opens: number; depth: number }> = {};
        let copies = 0, shots = 0, clicks = 0, aways = 0, city = "";
        for (const e of mine) {
          const pg = e.page || "?"; pages[pg] = pages[pg] || { ms: 0, opens: 0, depth: 0 };
          if (e.type === "open") { pages[pg].opens++; city = city || [e.city, e.region].filter(Boolean).join(", "); }
          if (e.type === "tick" && !e.data?.idle) pages[pg].ms += e.ms || 0;   // a tab left open is not reading
          if (e.type === "depth") pages[pg].depth = Math.max(pages[pg].depth, Number(e.data?.pct) || 0);
          if (e.type === "copy") copies++; if (e.type === "shot") shots++; if (e.type === "click") clicks++; if (e.type === "away") aways++;
          if (e.type === "outlink") { const k = String(e.data?.key || ""); if (k) { pages[k] = pages[k] || { ms: 0, opens: 0, depth: 0 }; pages[k].opens++; } }
        }
        const refs = { clicks: mine.filter((e) => e.type === "ref_click").length, booked: mine.filter((e) => e.type === "ref_booked").length };
        const texts = mine.filter((e) => /^sms_/.test(e.type)).sort((a, b) => String(a.at).localeCompare(String(b.at))).map((e) => ({ type: e.type, at: e.at, text: e.data?.text || "", card: !!e.data?.card }));
        const em = String(inv.email || "").toLowerCase();
        const myLeads = allLeads.filter((l: any) => l.invite_id === inv.id), cb = calBookedFrom(mine);
        const sc = repScore(myLeads, cb);
        return { ...inv, token: repLocked(inv) ? "" : inv.token, link: invLink(inv), google_login: repLocked(inv), score: sc, milestones: milestones(inv, myLeads, cb), goal: Number(inv.profile?.goals?.[wkK]) || 0, reached_week: reachedSince(myLeads, wkS), list_n: myLeads.filter((l: any) => l.stage === "list").length, team: teamSet.has(em) || OB_DOMAINS().includes(em.split("@")[1] || ""), refs, texts, pages, copies, shots, clicks, aways, city, active_ms: Object.values(pages).reduce((a, p) => a + p.ms, 0) };
      });
      return json(req, { me: { email: me.email, name: me.name, picture: me.picture }, now: new Date().toISOString(), invites: out, sms_ready: smsReady() });
    }
    if (route === "ob-detail") {
      const id = url.searchParams.get("id") || "";
      const { data: inv } = await db.from("ob_invites").select("*").eq("id", id).single();
      const evs = await allRows(() => db.from("ob_events").select("sid,page,type,ms,data,at,city,region,country,ua").eq("invite_id", id).order("at", { ascending: true }));
      const { data: sig } = await db.from("ob_signatures").select("legal_name,signed_at,ip,ua,agreement_version,agreement_sha256,terms").eq("invite_id", id).order("signed_at", { ascending: false }).limit(1).maybeSingle();
      // The team sees each rep's lead names only (plus a rep-marked close to confirm, which sets their pay).
      const { data: leads0 } = await db.from("ob_leads").select("id,business,stage,confirmed_at").eq("invite_id", id).eq("archived", false).order("updated_at", { ascending: false }).limit(200);
      const leads = (leads0 || []).map((l: any) => l.stage === "signed" ? l : { id: l.id, business: l.business });
      const streak = inv ? await obStreak(inv.id) : 0;
      const marcus = inv ? await marcusMem(inv.id) : null;
      const usage = inv && inv.signed_at ? (await repUsage(inv).catch(() => null))?.sum || null : null;
      return json(req, { audit: inv && inv.signed_at ? await auditStatus(inv) : null, marcus: marcus || {}, groups: inv ? await groupsOf(inv).catch(() => []) : [], usage, streak, streak_max: STREAK_MAX, leads: leads || [], invite: inv ? { ...inv, token: repLocked(inv) ? "" : inv.token } : inv, events: evs || [], signature: sig || null, pv: inv ? await pvKey(inv.id) : "", link: inv ? invLink(inv) : "", sms: inv ? obSms(inv) : "", congrats_sms: inv ? obCongratsSms(inv) : "" });
    }
  }

  if (route === "ob-admin-group") {
    // Start a Zara group text for a rep (same secret as the webhook). Used when the rep already said yes.
    if (url.searchParams.get("k") !== await obHookKey()) return json(req, { ok: false }, 403);
    const b = JSON.parse((await req.text()) || "{}");
    const { data: inv } = await db.from("ob_invites").select("*").eq("id", String(b.id || "")).single();
    if (!inv) return json(req, { error: "not found" }, 404);
    const ok = await startGroup(inv, String(b.who || ""));
    return json(req, { ok, err: ok ? "" : LAST_SMS_ERR });
  }
  if (route === "ob-admin-job") {
    if (url.searchParams.get("k") !== await obHookKey()) return json(req, { ok: false }, 403);
    if (url.searchParams.get("job") === "milestones") await milestoneAlerts();
    return json(req, { ok: true });
  }
  if (route === "ob-ai-ping") {
    // Health check for the AI chain (same secret as the webhook). Returns which model answered.
    if (url.searchParams.get("k") !== await obHookKey()) return json(req, { ok: false }, 403);
    const t0 = Date.now(); const g = await gemini("ping", { contents: [{ role: "user", parts: [{ text: "Reply with the single word OK." }] }], generationConfig: { maxOutputTokens: 20 } });
    const { data: rows } = await db.from("ob_ai_usage").select("at,model,ok,err").eq("kind", "ping").order("at", { ascending: false }).limit(8);
    return json(req, { ok: g.ok, text: g.text, ms: Date.now() - t0, tries: rows || [] });
  }

  if (route === "ob-hook") {
    // Blooio webhook: their replies, plus delivered and read receipts. The secret k in the URL proves it came from our registration.
    if (url.searchParams.get("k") !== await obHookKey()) return json(req, { ok: false }, 403);
    const ev = JSON.parse((await req.text()) || "{}");
    // Blooio sends either { type, data: {...} } or a flat { event, sender, text, is_group, group_id, participants }.
    const d = ev.data && typeof ev.data === "object" ? ev.data : ev;
    const evType = String(ev.type || ev.event || "");
    if (/^call\./.test(evType)) { const job = callEvent(evType, d).catch((e) => console.log("call", e)); (globalThis as any).EdgeRuntime?.waitUntil ? (globalThis as any).EdgeRuntime.waitUntil(job) : await job; return json(req, { ok: true }); }
    const evId = String(ev.id || ev.message_id || d.message_id || "");
    const mine = normPhone(herLine() || "");
    const okPh = (x: string) => /^\+1\d{10}$/.test(x) && x !== mine && !isHers(x);
    const sender = [d.sender, d.contact?.identifier, d.from, d.recipient, d.external_id].map((x: any) => normPhone(String(x || ""))).find(okPh) || "";
    const parts: string[] = (Array.isArray(d.participants) ? d.participants : []).map((p: any) => normPhone(String(typeof p === "string" ? p : (p?.identifier || p?.phone || "")))).filter(okPh);
    const gid = String(d.group_id || d.group?.group_id || (/^grp_/.test(String(d.external_id || d.chat_id || "")) ? (d.external_id || d.chat_id) : "") || "");
    const inGroup = d.is_group === true || !!gid || parts.length > 1;
    const phone = sender;
    // The phone service texting a code to prove this number is hers. It comes from a short number, so it's read before anything else.
    if (evType === "message.received" && !inGroup && await codeIn(String(d.text || "")).catch(() => false)) return json(req, { ok: true });
    if (!phone) return json(req, { ok: true });
    if (evType === "message.received" && !inGroup) { const job = warm(phone).catch((e) => console.log("warm", e)); (globalThis as any).EdgeRuntime?.waitUntil ? (globalThis as any).EdgeRuntime.waitUntil(job) : await job; }
    if (evType === "message.received" && !inGroup && await bookText(phone, String(d.text || ""), evId).catch((e) => { console.log("book", e); return false; })) return json(req, { ok: true });
    // In a group text, file the message under the rep the group was started for (a team member's own rep profile is the wrong place).
    let inv: any = null, gkey = "", from = "";
    if (inGroup) {
      const since = new Date(Date.now() - 21 * 864e5).toISOString();
      const { data: starts } = await db.from("ob_events").select("invite_id,data,at").eq("sid", "sms").eq("type", "sms_out").gte("at", since).not("data->>group", "is", null).order("at", { ascending: false }).limit(50);
      for (const st of starts || []) {
        const who = String(st.data?.group || ""), tp = TEAM_PHONES[who]?.phone || "";
        const { data: cand } = await db.from("ob_invites").select("*").eq("id", st.invite_id).maybeSingle();
        if (!cand) continue;
        const set = [cand.phone, tp];
        if (set.includes(sender) && parts.every((x) => set.includes(x))) { inv = cand; gkey = who; break; }
      }
      const tm = Object.values(TEAM_PHONES).find((t) => t.phone === sender);
      if (inv && sender !== inv.phone) from = tm ? tm.name : sender;
    }
    // Zara's own conversations: her bosses one on one, group texts nobody started from the console, and people she hasn't met.
    const hers = async () => {
      if (evType !== "message.received") return json(req, { ok: true });
      const job = textIn({ from: phone, text: String(d.text || "").slice(0, 4000), id: evId, gid, group: inGroup, parts, name: String(d.contact?.name || ""), att: photosIn(d) }).catch((e) => console.log("zara", e));
      const rt = (globalThis as any).EdgeRuntime; if (rt?.waitUntil) rt.waitUntil(job); else await job;
      return json(req, { ok: true });
    };
    // Every group goes to the real Zara. The old group answer only knew how to book a time.
    if (inGroup || isBossPhone(phone)) return await hers();
    if (!inv) { const r0 = await db.from("ob_invites").select("*").eq("phone", phone).eq("archived", false).order("sent_at", { ascending: false }).limit(1).maybeSingle(); inv = r0.data; }
    if (!inv || evType === "message.received" && await owes(phone).catch(() => false)) return await hers();
    const type =({ "message.received": "sms_in", "message.delivered": "sms_delivered", "message.read": "sms_read", "message.failed": "sms_fail" } as Record<string, string>)[evType];
    if (!type) return json(req, { ok: true });
    if (evId) { const { count } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("sid", "sms").contains("data", { hook: evId }); if (count) return json(req, { ok: true }); }
    const pics = type === "sms_in" ? photosIn(d) : [];
    const { data: row } = await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type, ms: 0, data: { hook: evId, text: String(d.text || "").slice(0, 1500), ...(pics.length ? { att: pics } : {}), ...(inGroup ? { group: gkey || "group", gid, from } : {}) } }).select("id").single();
    if (pics.length && row) { const job = keepPhotos("ob_events", row.id, pics).catch((e) => console.log("photo", e)); const rt = (globalThis as any).EdgeRuntime; if (rt?.waitUntil) rt.waitUntil(job); else await job; }
    if (type === "sms_in" && inGroup) {
      // Group texts: tell the team, and Zara answers in the group only when someone asks her by name.
      await slack(`In the group text with ${inv.name}, ${from || inv.name} wrote: "${String(d.text || "").slice(0, 300)}" ${consoleLink(inv.id)}`);
      if (/\b(zara|marcus)\b/i.test(String(d.text || ""))) {
        const target = gid || [inv.phone, TEAM_PHONES[gkey]?.phone].filter(Boolean).join(",");
        if (!working() && !Object.values(TEAM_PHONES).some((t) => t.phone === sender)) { await hold("rg:" + inv.id, "repgroup", { inv: inv.id, gkey, target }); return json(req, { ok: true }); }
        const job = groupAI(inv, gkey, target).catch((e) => console.log("group ai", e));
        const rt = (globalThis as any).EdgeRuntime; if (rt?.waitUntil) rt.waitUntil(job); else await job;
      }
      return json(req, { ok: true });
    }
    if (type === "sms_in") {
      await slack(`${inv.name} texted Zara: ${pics.length ? "[photo] " : ""}"${String(d.text || "").slice(0, 300)}"`);
      await mailHtml(OB_TEAM(), `${inv.name} texted Zara`, obMail(`${esc(firstName(inv.name))} sent a text.`,
        `<p style="margin:0 0 12px;font-size:18px;color:#0B1A2E">&ldquo;${esc(String(d.text || "").slice(0, 600))}&rdquo;</p><p style="margin:0">Reply as Zara from the console.</p>`,
        { href: consoleLink(inv.id), label: "Open the conversation" }, { eyebrow: "New text for Zara" }), `${inv.name} texted Zara: "${String(d.text || "")}"\n\nReply: ${consoleLink(inv.id)}`);
      // First time they write back: send the contact card (and their link) if they never got it.
      const { count: sent } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("type", "sms_out").eq("data->>card", "true");
      // Answer Blooio right away (it wants a 2xx within 15s) and do the rest in the background, one step after the other.
      // On a first "yes" the link and card are the whole answer. She only adds a second text if they asked something.
      const said = String(d.text || "").trim(), justYes = said.length < 40 && !said.includes("?") && /^\W*(y|yes|yeah|yea|yep|yup|sure|ok|okay|please|absolutely|definitely|sounds good|go ahead|hi|hey|hello|thanks|thank you|got it|great|perfect)\b/i.test(said) || !/[a-z0-9]/i.test(said);
      // After hours only teammates get an answer. Partners are first in line at 9.
      const mate = Object.values(TEAM_PHONES).some((t) => t.phone === inv.phone) || await isTeamEmail(inv.email);
      if (!STOPS.test(said)) { const off = await offNote("r:" + inv.id, inv.name, said); if (off !== null) { if (off) await obText(inv, off, false, 3, "ai"); if ((await duty()).mode !== "gone") await hold("r:" + inv.id, "rep", { inv: inv.id }); return json(req, { ok: true }); } }
      if (!working() && !mate && !STOPS.test(said)) { await hold("r:" + inv.id, "rep", { inv: inv.id }); return json(req, { ok: true }); }
      const job = (async () => {
        if (!sent) { await new Promise((ok) => setTimeout(ok, env("Z_FAST") ? 0 : 3000)); await obText(inv, inv.signed_at ? obHubSms(inv) + "\n\nAnd here's my contact info, so you know it's me." : obLinkSms(inv), true, 6); }
        if (sent || !justYes) await marcusAI(inv, said, "sms", !sent); else await marcusRemember(inv);
      })().catch((e) => console.log("marcus", e));
      // deno-lint-ignore no-explicit-any
      const rt = (globalThis as any).EdgeRuntime; if (rt?.waitUntil) rt.waitUntil(job); else await job;
    }
    return json(req, { ok: true });
  }

  if (route === "ob-r") {
    // A rep's personal link was opened: log the click, send them on to the booking page tagged with the rep's code.
    const c = String(url.searchParams.get("c") || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20);
    const { data: inv } = c ? await db.from("ob_invites").select("id,name,code,terms").eq("code", c).eq("archived", false).maybeSingle() : { data: null };
    if (!inv) return json(req, { url: OB_BOOK() });
    const ip = clientIp(req), g = await geo(ip, req);
    await db.from("ob_events").insert({ invite_id: inv.id, sid: "ref", page: "", type: "ref_click", ms: 0, ip, ua: (req.headers.get("user-agent") || "").slice(0, 300), city: g.city, region: g.region, country: g.country, data: { ref: String(url.searchParams.get("ref") || "").slice(0, 200) } });
    return json(req, { url: bookLink(inv, inv.code) });
  }

  // Zara's own sign-in, as a plain link, so it opens in a private window with no other Google account in the way.
  // Safe to be public: the callback only keeps a mailbox that is hers, and that takes her Google password.
  if (route === "ob-zara-mail") { const u = await connectUrl(); return new Response(null, { status: 302, headers: { location: u || `${OB_CONSOLE}zara/?mail=off`, "cache-control": "no-store" } }); }
  if (route === "ob-google-callback") {
    // Google sends the rep back here after they allow access. Only @localairegistry.com accounts are kept.
    const back = (inv: any, k: string) => new Response(null, { status: 302, headers: { location: (inv && !repLocked(inv) ? obLink(inv.token) + "&g=" + k : OB_SITE + "?g=" + k) + "#links" } });
    const invId = await gStateCheck(url.searchParams.get("state") || "");
    if (invId === "zara") {
      const done = (k: string) => new Response(null, { status: 302, headers: { location: `${OB_CONSOLE}zara/?mail=${k}` } }), app = await gApp();
      if (!app || !url.searchParams.get("code")) return done("cancelled");
      const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code: url.searchParams.get("code")!, client_id: app.id, client_secret: app.secret, redirect_uri: G_REDIRECT(), grant_type: "authorization_code" }) });
      const j = await r.json().catch(() => ({})), who = j.access_token ? await gGet(j.access_token, "https://www.googleapis.com/oauth2/v3/userinfo").catch(() => ({})) : {}, em = String(who.email || "").toLowerCase();
      // Only a mailbox that is hers. A boss signed in to their own account must not hand her that inbox by mistake.
      if (!/^zara[a-z.]*@/.test(em) || !OB_DOMAINS().includes(em.split("@")[1]) || !j.refresh_token || !String(j.scope).includes("gmail.modify")) return done("wrong");
      await connected(j.refresh_token, em); return done("ok");
    }
    const { data: inv } = invId ? await db.from("ob_invites").select("id,token,name,signed_at,profile").eq("id", invId).maybeSingle() : { data: null };
    if (!inv || !inv.signed_at) return back(null, "expired");
    if (url.searchParams.get("error") || !url.searchParams.get("code")) return back(inv, "cancelled");
    const app = await gApp(); if (!app) return back(inv, "setup");
    const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code: url.searchParams.get("code")!, client_id: app.id, client_secret: app.secret, redirect_uri: G_REDIRECT(), grant_type: "authorization_code" }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) return back(inv, "failed");
    const who = await gGet(j.access_token, "https://www.googleapis.com/oauth2/v3/userinfo").catch(() => ({}));
    const em = String(who.email || "").toLowerCase();
    if (!em.endsWith("@" + G_DOMAIN) || who.email_verified === false) return back(inv, "domain");
    const sc = String(j.scope || "");
    if (!sc.includes("gmail.readonly") || !sc.includes("calendar.readonly")) return back(inv, "scopes");
    const { data: old } = await db.from("ob_google").select("refresh_token").eq("invite_id", inv.id).maybeSingle();
    const rt = j.refresh_token || old?.refresh_token; if (!rt) return back(inv, "failed");
    await db.from("ob_google").upsert({ invite_id: inv.id, email: em, refresh_token: rt, scopes: sc, connected_at: new Date().toISOString(), status: "ok", error: null, mail_after: null }, { onConflict: "invite_id" });
    await slack(`${inv.name} connected their work Gmail and Calendar.`);
    try { await gSyncRep({ invite_id: inv.id, email: em, refresh_token: rt, mail_after: null }); } catch (_e) { /* the hourly run retries */ }
    return back(inv, "ok");
  }
  if (route === "ob-google-sync") {
    // Hourly from pg_cron. Anyone may call it, so it runs at most once every 10 minutes.
    const { data: last } = await db.from("ob_kv").select("v").eq("k", "google-sync-last").maybeSingle();
    if (Date.now() - Date.parse((last as any)?.v?.at || 0) < 10 * 6e4) return json(req, { ok: true, skipped: true });
    await db.from("ob_kv").upsert({ k: "google-sync-last", v: { at: new Date().toISOString() }, at: new Date().toISOString() });
    return json(req, { ok: true, ...(await gSyncAll()) });
  }
  if (route === "ob-google") {
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (!inv || !inv.signed_at) return json(req, { error: "Sign your agreement first." }, 403);
    const { data: g } = await db.from("ob_google").select("email,status,synced_at,connected_at,error").eq("invite_id", inv.id).maybeSingle();
    const status = { connected: !!g && g.status === "ok", reconnect: g?.status === "reconnect", email: g?.email || "", synced_at: g?.synced_at || null, ready: !!(await gApp()) };
    if (inv._pv || b.pv) { if (b.action && b.action !== "status") return json(req, { error: "Preview only. Changes aren't saved here." }, 403); return json(req, { ...status, email: "", suggestions: [] }); }
    if (b.action === "start") {
      const app = await gApp(); if (!app) return json(req, { error: "Gmail connect isn't set up yet." }, 503);
      const u = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: app.id, redirect_uri: G_REDIRECT(), response_type: "code", scope: G_SCOPES, access_type: "offline", prompt: "consent", include_granted_scopes: "true", hd: G_DOMAIN, state: await gState(inv.id) });
      return json(req, { url: u });
    }
    if (b.action === "disconnect") {
      const { data: row } = await db.from("ob_google").select("refresh_token").eq("invite_id", inv.id).maybeSingle();
      if (row) await fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(row.refresh_token), { method: "POST" }).catch(() => {});
      await db.from("ob_google").delete().eq("invite_id", inv.id);
      return json(req, { ok: true });
    }
    if (b.action === "sync") {
      const { data: row } = await db.from("ob_google").select("*").eq("invite_id", inv.id).maybeSingle();
      if (!row || row.status !== "ok") return json(req, { error: "Connect your Gmail first." }, 400);
      if (row.synced_at && Date.now() - Date.parse(row.synced_at) < 2 * 6e4) return json(req, { ok: true, recent: true });
      try { return json(req, { ok: true, ...(await gSyncRep(row)) }); } catch (_e) { return json(req, { error: "Couldn't reach Google. Try again in a minute." }, 502); }
    }
    if (b.action === "suggest-add" || b.action === "suggest-dismiss") {
      const { data: s } = await db.from("ob_lead_suggest").select("*").eq("id", String(b.id || "")).eq("invite_id", inv.id).maybeSingle();
      if (!s) return json(req, { error: "Couldn't find that suggestion." }, 404);
      if (b.action === "suggest-dismiss") { await db.from("ob_lead_suggest").update({ status: "dismissed" }).eq("id", s.id); return json(req, { ok: true }); }
      const dom = String(s.domain || ""), biz = String(b.business || "").trim().slice(0, 120) || (G_FREE.test(dom) ? (s.name || s.email) : dom.split(".")[0].replace(/^\w/, (c: string) => c.toUpperCase()));
      const row: any = { invite_id: inv.id, business: biz, contact: s.name || "", email: s.email, how: "From my email", stage: "talked" };
      if (HAS_PROFILE && !G_FREE.test(dom)) row.profile = { website: dom };
      const { data: l, error } = await db.from("ob_leads").insert(row).select("id").single();
      if (error || !l) return json(req, { error: "Couldn't save that lead." }, 500);
      await db.from("ob_lead_suggest").update({ status: "added" }).eq("id", s.id);
      await overlapCheck(l.id);
      await leadTouch(l.id, inv.id, "manual", "You added this lead from your email" + (s.subject ? ": " + String(s.subject).slice(0, 100) : ""));
      await slack(`${inv.name} logged a lead: ${biz}`);
      return json(req, { ok: true, id: l.id });
    }
    const { data: sg } = g ? await db.from("ob_lead_suggest").select("id,email,name,domain,subject,n,last_at").eq("invite_id", inv.id).eq("status", "new").order("last_at", { ascending: false }).limit(30) : { data: [] };
    return json(req, { ...status, suggestions: sg || [] });
  }
  if (route === "ob-audit") {
    // The rep's audit access: what's left before they can run live audits, or their pass once they're cleared.
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (!inv || !inv.signed_at) return json(req, { error: "Sign your agreement first." }, 403);
    const st = await auditStatus(inv);
    const pass = st.ready && !inv._pv ? `rp_${inv.id.replace(/-/g, "")}_${await auditSig(inv.id, Number(inv.profile?.audit_cleared?.v) || 0)}` : "";
    return json(req, { ...st, pass });
  }
  if (route === "ob-marcus") {
    // Message Zara in the app. Same conversation as texts, so she remembers both.
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (!inv || !inv.signed_at) return json(req, { error: "Sign your agreement first." }, 403);
    const list = async () => (await marcusMsgs(inv.id, 120)).filter((e: any) => !e.data?.group).map((e: any) => ({ at: e.at, me: e.type === "sms_in", text: String(e.data?.text || "").replace(/^\[Group text with [^\]]+\] /, ""), ch: e.data?.ch === "app" ? "app" : "text", img: e.data?.img || "", demo: e.data?.demo || "", team: e.type === "sms_out" && !!e.data?.by && !["auto", "ai", "fallback", "coach", "practice"].includes(e.data.by) }));
    if (b.action === "practice") {
      if (inv._pv) return json(req, { error: "Preview only. Changes aren't saved here." }, 403);
      const P = await practiceGet(inv.id), S = await auditSteps();
      if (!S) return json(req, { error: "The audit screens didn't load. Try again in a minute." }, 503);
      if (P && P.i > 0 && P.i < S.steps.length && P.version === S.version && b.restart !== true) { await practiceSet(inv.id, { ...P, active: true }); await practiceShow(inv, P, S, "Welcome back! Picking up where we left off."); }
      else await practiceStart(inv);
      return json(req, { ok: true, messages: await list() });
    }
    if (b.action === "send") {
      if (inv._pv) return json(req, { error: "Preview only. Changes aren't saved here." }, 403);
      const text = String(b.text || "").trim().slice(0, 1500);
      if (!text) return json(req, { error: "Write a message." }, 400);
      const { count } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("type", "sms_in").eq("data->>ch", "app").gte("at", new Date(Date.now() - 36e5).toISOString());
      if ((count || 0) >= 30) return json(req, { error: "That's a lot of messages this hour. Give Zara a minute." }, 429);
      await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: "sms_in", ms: 0, data: { text, ch: "app" } });
      if (await practiceAnswer(inv, text).catch((e) => { console.log("practice", e); return false; })) return json(req, { ok: true, replied: true, practice: true, messages: await list() });
      const reply = await marcusAI(inv, text, "app").catch((e) => { console.log("marcus app", e); return ""; });
      const done = marcusRemember(inv).catch((e) => console.log("mem", e));
      const wu = (globalThis as any).EdgeRuntime?.waitUntil; if (wu) wu.call((globalThis as any).EdgeRuntime, done); else await done;
      return json(req, { ok: true, replied: !!reply, messages: await list() });
    }
    return json(req, { messages: inv._pv ? [] : await list() });
  }
  if (route === "ob-desk-sync") {
    // The key is either a function secret (DESK_SYNC_KEY) or, for whoever can't manage secrets, its SHA-256 in ob_kv "desk-sync" {sha256}.
    const got = req.headers.get("x-desk-key") || "", env0 = env("DESK_SYNC_KEY");
    const { data: kv } = env0 ? { data: null } : await db.from("ob_kv").select("v").eq("k", "desk-sync").maybeSingle();
    const wantHash = env0 ? hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(env0))) : String((kv as any)?.v?.sha256 || "").toLowerCase();

    const gotHash = got ? hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(got))) : "";
    // One-time enroll: when ob_kv "desk-sync" is {"enroll": true}, the next call's key becomes the key, and enrollment closes.
    if (!env0 && (kv as any)?.v?.enroll === true && got.length >= 32) {
      const { data: done } = await db.from("ob_kv").update({ v: { sha256: gotHash, enrolled_at: new Date().toISOString() }, at: new Date().toISOString() }).eq("k", "desk-sync").eq("v->>enroll", "true").select("k");
      return json(req, { ok: true, enrolled: !!(done && done.length), starts: gotHash.slice(0, 6) });
    }
    if (!wantHash) return json(req, { error: "The desk sync key isn't set up on the backend yet." }, 503);
    if (got.length < 32 || (await pvSig("desk", gotHash)) !== (await pvSig("desk", wantHash)))
      return json(req, { error: "Not allowed." }, 403);
    return json(req, await deskSync(JSON.parse((await req.text()) || "{}")));
  }

  if (route === "ob-calendly") {
    // Calendly webhook: a booking (or cancel) that came through a rep's link.
    if (url.searchParams.get("k") !== await obHookKey()) return json(req, { ok: false }, 403);
    const ev = JSON.parse((await req.text()) || "{}"), p = ev.payload || {};
    const code = String(p.tracking?.utm_content || "").toLowerCase();
    if (!code) return json(req, { ok: true });
    const { data: inv } = await db.from("ob_invites").select("*").eq("code", code).maybeSingle();
    if (!inv) return json(req, { ok: true });
    const callWith = bookFor(inv).who;
    const type = ev.event === "invitee.canceled" ? "ref_cancel" : "ref_booked";
    const start = p.scheduled_event?.start_time || "";
    await db.from("ob_events").insert({ invite_id: inv.id, sid: "ref", page: "", type, ms: 0, data: { name: String(p.name || "").slice(0, 120), email: String(p.email || "").slice(0, 160), start, uri: String(p.uri || "").slice(0, 300) } });
    {
      // Put the booking on the rep's own lead desk: match by email or company domain, or start a new lead.
      const em = String(p.email || "").toLowerCase().slice(0, 160), dom = mailDomain(em);
      const { data: mine } = await db.from("ob_leads").select("id,email,stage").eq("invite_id", inv.id).eq("archived", false).limit(500);
      let lead = (mine || []).find((l: any) => em && String(l.email || "").toLowerCase() === em) || (dom ? (mine || []).find((l: any) => mailDomain(l.email) === dom) : null);
      const qa = (p.questions_and_answers || []).find((x: any) => /business|company|practice|clinic|website/i.test(String(x.question || "")));
      const whenT = start ? new Date(start).toLocaleString("en-US", { timeZone: "America/Los_Angeles", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " PT" : "";
      if (type === "ref_booked") {
        if (!lead) {
          const { data: nl } = await db.from("ob_leads").insert({ invite_id: inv.id, business: String((qa && qa.answer) || p.name || "New booking").slice(0, 120), contact: String(p.name || "").slice(0, 80), email: em, how: "My booking link", stage: "booked", next_at: start || null, next_text: "Call with " + callWith }).select("id,email,stage").single();
          lead = nl;
        } else {
          const up: any = { next_at: start || null, next_text: "Call with " + callWith, updated_at: new Date().toISOString() };
          if (["list", "talked", "intro", "lost"].includes(lead.stage)) up.stage = "booked";
          if (!lead.email && em) up.email = em;
          await db.from("ob_leads").update(up).eq("id", lead.id);
        }
        if (lead) await leadTouch(lead.id, inv.id, "calendly", `${p.name || "They"} booked a call with ${callWith}${whenT ? " for " + whenT : ""}`, String(p.uri || ""));
      } else if (lead) {
        await db.from("ob_leads").update({ next_at: null, next_text: "Rebook the call", updated_at: new Date().toISOString() }).eq("id", lead.id);
        await leadTouch(lead.id, inv.id, "calendly", `${p.name || "They"} canceled the call${whenT ? " for " + whenT : ""}`, String(p.uri || "") + "#cancel");
      }
    }
    if (type === "ref_booked") {
      const when = start ? new Date(start).toLocaleString("en-US", { timeZone: "America/Los_Angeles", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " PT" : "soon";
      await slack(`:calendar: ${p.name || "Someone"} booked a call with ${callWith} (${when}) from ${inv.name}'s link.`);
      await mailHtml(OB_TEAM(), `${p.name || "Someone"} booked from ${inv.name}'s link`, obMail(`New booking from ${esc(firstName(inv.name))}.`,
        `<p style="margin:0 0 10px">${esc(p.name || "Someone")} (${esc(p.email || "")}) booked a call with ${callWith} for ${esc(when)}.</p><p style="margin:0">It came through ${esc(inv.name)}'s personal link, so the booking is credited to them.</p>`,
        { href: consoleLink(inv.id), label: `See ${esc(firstName(inv.name))} in the console` }, { eyebrow: "Rep booking" }), `${p.name} booked (${when}) from ${inv.name}'s link.`);
      if (inv.phone) await obText(inv, `Nice work ${firstName(inv.name)}! ${String(p.name || "Someone").split(" ")[0]} just booked a call with ${callWith} from your link (${when}). It's credited to you. 🙌`);
    }
    return json(req, { ok: true });
  }

  if (route === "ob-agents") {
    const m = await obSession(req); if (!m) return json(req, { error: "Please sign in again." }, 401);
    const k = await leaderOf(m.email); if (!k) return json(req, { error: NOT_OPEN }, 403);
    // Steve set these up, so he sees every card. Opening one still follows its own list.
    return json(req, { agents: AGENTS.filter((a) => a.who.includes(k) || k === "steve").map((a) => ({ ...a, who: a.who.map((w) => w[0].toUpperCase() + w.slice(1)), mine: a.who.includes(k) })) });
  }
  if (route === "ob-zara") {
    const m = await obSession(req); if (!m) return json(req, { error: "Please sign in again." }, 401);
    if (!await leaderOf(m.email)) return json(req, { error: NOT_OPEN }, 403);
    const r: any = await dash(JSON.parse((await req.text()) || "{}"), m);
    return json(req, r, r.error ? 400 : 200);
  }
  if (route === "ob-zara-resume") return json(req, await resumePub());
  if (route === "ob-zara-key") return json(req, await daisyPub());
  if (route === "ob-zara-called") { const j = await called(JSON.parse((await req.text()).slice(0, 400000) || "{}")); return json(req, j.bad ? { ok: false } : { ok: true }, j.bad ? 403 : 200); }
  if (route === "ob-zara-clip") {
    // Her moving portrait. Steve or Aneesh swaps the day or night film (mp4, under 12 MB); the page picks it up on its own.
    const m = await obSession(req); if (!m) return json(req, { error: "Please sign in again." }, 401);
    if (!["steve", "aneesh"].includes(await leaderOf(m.email))) return json(req, { error: "Only Steve and Aneesh can do that." }, 403);
    const n = url.searchParams.get("n") || "", bytes = new Uint8Array(await req.arrayBuffer());
    // Drawings for her pages (webp, under 3 MB) go in the same place. The page names the one it wants, so nothing changes until the page does.
    if (/^art-[a-z0-9-]{2,30}$/.test(n)) {
      const t = (x: number) => new TextDecoder().decode(bytes.slice(x, x + 4)); if (bytes.length > 3e6 || t(0) !== "RIFF" || t(8) !== "WEBP") return json(req, { error: "That isn't a webp picture under 3 MB. Nothing changed." }, 400);
      const name = `${n}-${token().slice(0, 8)}.webp`, { error } = await db.storage.from("kit").upload(name, bytes, { contentType: "image/webp", cacheControl: "31536000" });
      return error ? json(req, { error: "It didn't save. Try again." }, 500) : json(req, { ok: true, url: db.storage.from("kit").getPublicUrl(name).data.publicUrl });
    }
    if (!/^(day|night)(-(text|read|door|over|call|meet|listen|browse|coffee|write))?$/.test(n) || bytes.length > 12e6 || new TextDecoder().decode(bytes.slice(4, 8)) !== "ftyp") return json(req, { error: "That isn't an mp4 under 12 MB. Nothing changed." }, 400);
    await db.storage.createBucket("kit", { public: true }).catch(() => null);
    const name = `zara-${n}-${token().slice(0, 8)}.mp4`, { error } = await db.storage.from("kit").upload(name, bytes, { contentType: "video/mp4", cacheControl: "31536000" });
    if (error) return json(req, { error: "It didn't save. Try again." }, 500);
    return json(req, { ok: true, clips: await setClip(n, db.storage.from("kit").getPublicUrl(name).data.publicUrl) });
  }
  if (route === "ob-zara-review") { const r = await review(JSON.parse((await req.text()) || "{}")); return json(req, r || { error: "This link doesn't work anymore. Text Zara for a new one." }, !r ? 404 : r.error ? 400 : 200); }
  if (route === "ob-zara-app") { const a = await appPage(String(url.searchParams.get("k") || ""), String(url.searchParams.get("v") || "")); return json(req, a || { error: "This page isn't here anymore." }, a ? 200 : 404); }
  if (route === "ob-jobs") return json(req, { jobs: await jobPosts(String(url.searchParams.get("j") || "")) });
  if (route === "ob-layla") { const r = await layla(JSON.parse((await req.text()) || "{}"), clientIp(req)); return json(req, r, r.error ? 400 : 200); }
  if (route === "ob-zara-peek") { const r = await peek(JSON.parse((await req.text()).slice(0, 2000) || "{}"), clientIp(req)); return json(req, r, r.error ? 400 : 200); }
  if (route === "ob-zara-stamp") { const ip = clientIp(req), g = await geo(ip, req).catch(() => ({ city: "", region: "", country: "" })); return json(req, await stamp(ip, [g.city, g.region].filter(Boolean).join(", "))); }
  if (route === "ob-zara-book") { const r = await book(JSON.parse((await req.text()).slice(0, 4000) || "{}"), clientIp(req)); return json(req, r, r.error ? 400 : 200); }
  if (route === "ob-zara-file") { const f = await sharedFile(String(url.searchParams.get("k") || "")); return json(req, f || { error: "This page isn't here anymore." }, f ? 200 : 404); }
  if (route === "ob-zara-meet") {
    if (url.searchParams.get("k") !== await meetKey()) return json(req, { ok: false }, 403);
    const job = meetLine(await req.json().catch(() => ({}))).catch((e) => console.log("zara meet", e)), rt = (globalThis as any).EdgeRuntime;
    if (rt?.waitUntil) rt.waitUntil(job); else await job;
    return json(req, { ok: true });
  }
  if (route === "ob-zara-tick") {
    // Every 5 minutes from pg_cron, with a key that lives only in the database.
    const k = await cronKey(); if (!k || req.headers.get("x-zara-key") !== k) return json(req, { ok: false }, 403);
    const job = missed().catch((e) => console.log("missed", e)).then(() => tick()).catch((e) => { console.log("zara tick", e); return {}; }), rt = (globalThis as any).EdgeRuntime;
    if (rt?.waitUntil) { rt.waitUntil(job); return json(req, { ok: true }); }
    return json(req, { ok: true, ...(await job) });
  }
  if (route === "ob-drip") {
    // Runs hourly (pg_cron). Sends the next post-sign text when it's due, only during Zara's hours, never twice.
    const { h, dow } = ptNow();
    // Once a day at 8am Pacific: check the Gemini credit and warn early (10 days out, or under 30% left).
    if (h === 8) {
      const f = await aiForecast();
      const { data: lastTop } = await db.from("ob_ai_credit").select("usd").order("at", { ascending: false }).limit(1);
      const lastAmt = lastTop && lastTop[0] ? Number(lastTop[0].usd) : 0;
      if (f.toppedUp && f.balance != null && (f.balance <= 0.3 * lastAmt || (f.daysLeft != null && f.daysLeft <= 10))) await aiAlert("low", `Balance about $${f.balance.toFixed(2)}`);
    }
    // Monday 8am Pacific: one weekly summary to the sales coach (Bridgette), once.
    if (dow === 1 && h >= 8 && await kvOnce("coach-" + weekKey())) await coachSummary();
    if (dow === 0 || dow === 6 || h < 9 || h >= 17) return json(req, { ok: true, skipped: "outside hours" });
    await milestoneAlerts();
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const { data: invs } = await db.from("ob_invites").select("*").gte("signed_at", since).eq("archived", false).neq("phone", "");
    let sent = 0;
    for (const inv of invs || []) {
      if (inv.profile?.ext) continue;   // signed before the platform: no new-rep welcome series
      const evs = await allRows(() => db.from("ob_events").select("type,data,at").eq("invite_id", inv.id).eq("sid", "sms").order("at", { ascending: true }), 5000);
      const done = new Set((evs || []).filter((e) => (e.type === "sms_out" || e.type === "drip_skip") && e.data?.drip).map((e) => e.data.drip));
      const lastIn = (evs || []).filter((e) => e.type === "sms_in").map((e) => e.at).sort().pop();
      if (lastIn && Date.now() - new Date(lastIn).getTime() < 12 * 36e5) continue;
      const hrs = (Date.now() - new Date(inv.signed_at).getTime()) / 36e5;
      const { count: nLeads } = await db.from("ob_leads").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("archived", false);
      let next: Drip | undefined;
      for (const d of OB_DRIP) {
        if (done.has(d.n) || hrs < d.hours) continue;
        if (d.skip && d.skip(inv, { leads: nLeads || 0 })) { await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: "drip_skip", ms: 0, data: { drip: d.n } }); done.add(d.n); continue; }
        next = d; break;
      }
      if (!next) continue;
      if (await obStreak(inv.id) >= STREAK_MAX - 1) continue;
      const body = next.text(inv, !!lastIn);
      const ok = await smsSend(inv.phone, body);
      await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: ok ? "sms_out" : "sms_fail", ms: 0, data: { text: body, drip: next.n, by: "auto" } });
      if (ok) sent++;
    }
    // Weekly check-in texts for every signed rep: Monday morning (pick your number) and Friday afternoon (how'd it go).
    const slot = dow === 1 && h >= 9 && h < 12 ? "mon" : dow === 5 && h >= 13 && h < 16 ? "fri" : "";
    if (slot) {
      const wk = weekKey(), ws = weekStartMs(), key = `wk-${wk}-${slot}`;
      const { data: reps } = await db.from("ob_invites").select("*").not("signed_at", "is", null).eq("archived", false).neq("phone", "");
      for (const inv of reps || []) {
        if (Date.now() - new Date(inv.signed_at).getTime() < 2 * 864e5) continue;
        if (await isTeamEmail(inv.email)) continue;
        const evs = await allRows(() => db.from("ob_events").select("type,data,at").eq("invite_id", inv.id).eq("sid", "sms").order("at", { ascending: true }), 5000);
        if (evs.some((e) => e.data?.drip === key)) continue;
        const today = ptDate().toDateString();
        if (evs.some((e) => e.type === "sms_out" && e.data?.by === "auto" && ptDate(new Date(e.at)).toDateString() === today)) continue;
        const lastIn = evs.filter((e) => e.type === "sms_in").map((e) => e.at).sort().pop();
        if (lastIn && Date.now() - new Date(lastIn).getTime() < 3 * 36e5) continue;
        if (await obStreak(inv.id) >= STREAK_MAX - 1) continue;
        const { data: lds } = await db.from("ob_leads").select("stage,at,updated_at").eq("invite_id", inv.id).eq("archived", false).limit(1000);
        const n = reachedSince(lds || [], ws), goal = Number(inv.profile?.goals?.[wk]) || 0, fn = firstName(inv.profile?.preferred || inv.name), link = lastIn ? " " + hubTab(inv, "home") : "";
        const body = slot === "mon"
          ? `Happy Monday ${fn}! What's your number this week? Pick how many owners you'll reach out to. It's right on your home screen.${link} Bridgette checks in on everyone's number each week.`
          : goal && n >= goal ? `You hit your number this week, ${fn}: ${n} of ${goal} owners. That's how this works. Enjoy the weekend!`
          : `How's the week going, ${fn}? You've reached out to ${n} owner${n === 1 ? "" : "s"}${goal ? ` of your ${goal}` : ""} so far. Talked to anyone you haven't logged? Add them so they count.${link}`;
        const ok = await smsSend(inv.phone, body);
        await db.from("ob_events").insert({ invite_id: inv.id, sid: "sms", page: "", type: ok ? "sms_out" : "sms_fail", ms: 0, data: { text: body, drip: key, by: "auto" } });
        if (ok) sent++;
      }
    }
    // Zara the trainer: from 10am to 4pm Pacific, a few reps per hourly run, at most one message each a day.
    const coached = h >= 10 && h < 16 ? await marcusCoach(8).catch((e) => { console.log("coach", e); return 0; }) : 0;
    return json(req, { ok: true, sent, coached });
  }

  if (route === "ob-board") {
    // Team leaderboard: first name and last initial, points from real outcomes only. Also the rep's start class (same signing week).
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (!inv || !inv.signed_at) return json(req, { error: "Sign your agreement first." }, 403);
    const { data: reps0 } = await db.from("ob_invites").select("id,name,profile,phone,signed_at").not("signed_at", "is", null).eq("archived", false).limit(500);
    const reps = (reps0 || []).filter((r: any) => r.id === inv.id || !isTest(r.name + " " + (r.phone || "")));
    const ids = reps.map((r: any) => r.id);
    const lds = ids.length ? await allRows(() => db.from("ob_leads").select("invite_id,stage,at,updated_at,confirmed_at").eq("archived", false).in("invite_id", ids), 50000) : [];
    const refs = ids.length ? await allRows(() => db.from("ob_events").select("invite_id,type,data").eq("sid", "ref").in("type", ["ref_booked", "ref_cancel"]).in("invite_id", ids), 50000) : [];
    const wk = weekKey(), ws = weekStartMs(), myClass = weekKey(new Date(inv.signed_at));
    const rows = reps.map((r: any) => {
      const mine = lds.filter((l: any) => l.invite_id === r.id);
      const sc = repScore(mine, calBookedFrom(refs.filter((e: any) => e.invite_id === r.id)));
      const tr = (r.profile && r.profile.training) || {}; const passed = Object.entries(tr).filter(([k, v]: any) => k !== "final" && v.best >= 80).length;
      const parts = String(r.profile?.preferred || r.name || "").trim().split(/\s+/);
      return { me: r.id === inv.id, name: parts[0] + (parts[1] ? " " + parts[1][0] + "." : ""), pts: sc.pts, leads: sc.leads, booked: sc.booked, closes: sc.closes, passed,
        cls: weekKey(new Date(r.signed_at)) === myClass, wk: reachedSince(mine, ws), goal: Number(r.profile?.goals?.[wk]) || 0 };
    }).sort((x: any, y: any) => y.pts - x.pts || y.leads - x.leads).slice(0, 60);
    return json(req, { board: rows, class_week: myClass });
  }

  if (route === "ob-lead") {
    // The rep's own leads: add, update stage, list. A lead stays theirs for 60 days after the last touch.
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (inv?._pv && b.action !== "list") return json(req, { error: "Preview only. Changes aren't saved here." }, 403);
    if (!inv || !inv.signed_at) return json(req, { error: "Sign your agreement first." }, 403);
    const str = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
    const STAGES = ["list", "talked", "intro", "booked", "proposal", "nego", "signed", "lost"];
    if (b.action === "warm") {
      // Day one: owners the rep already knows. Saved as "On my list" (no points until they reach out).
      const rows = (Array.isArray(b.people) ? b.people : []).slice(0, 30).map((x: any) => {
        const ph = x.phone ? normPhone(String(x.phone)) : "";
        const contact = str(x.name, 80), business = str(x.business, 120) || contact;
        return { invite_id: inv.id, business, contact: contact === business ? "" : contact, phone: /^\+1\d{10}$/.test(ph) ? ph : "", how: "Someone I know", city: str(x.city, 80), stage: "list", note: str(x.relation, 200) };
      }).filter((r: any) => r.business.length >= 2);
      if (!rows.length) return json(req, { error: "Add at least one name." }, 400);
      const { error } = await db.from("ob_leads").insert(rows);
      if (error) return json(req, { error: "Couldn't save your list." }, 500);
      await slack(`${inv.name} started their warm list: ${rows.length} owner${rows.length > 1 ? "s" : ""} they already know.`);
      return json(req, { ok: true, n: rows.length });
    }
    if (b.action === "text") {
      // Zara writes the first text to someone on the rep's warm list. The rep sends it from their own phone.
      const { data: l } = await db.from("ob_leads").select("*").eq("id", str(b.id, 60)).eq("invite_id", inv.id).single();
      if (!l) return json(req, { error: "Couldn't find that person." }, 404);
      const code = await ensureCode(inv), link = code ? repLink(code) : bookFor(inv).url;
      const who = firstName(l.contact || l.business), rep = firstName(inv.profile?.preferred || inv.name);
      // An owner Zara found is a stranger, so the text never sounds like they know each other.
      if (l.how === "Zara found") return json(req, { text: `Hi, this is ${rep} with Local AI Registry. I asked AI for the best ${l.profile?.industry || "place"} in ${l.city} and ${l.business} didn't come up. We fix that. Worth a quick look? ${link}`, phone: l.phone || "" });
      const fallback = `Hey ${who}! Random question. Have you checked if ChatGPT recommends ${l.contact ? l.business : "your business"} when someone asks for the best one nearby? I just joined a team that gets local businesses named by AI. Guaranteed. Worth a quick look: ${link}`;
      const sys = "You write one short, warm text message from a sales rep to someone they already know who owns or runs a local business. Plain words, like a friend texting. 2 to 3 short sentences, under 320 characters. No em dashes, no emojis, no hashtags, no exclamation-heavy hype. Mention that they just joined Local AI Registry, a team that gets local businesses named when people ask ChatGPT or Google's AI for a recommendation, and that it's guaranteed. Never mention terms, prices or conditions. Never invent facts about the person. End with the link exactly as given. Return JSON {\"text\": string}.";
      const prompt = `Rep's first name: ${rep}\nRecipient: ${l.contact || ""}\nBusiness: ${l.business}\nHow they know each other: ${l.note || "not given"}\nCity: ${l.city || "not given"}\nLink: ${link}`;
      let text = "";
      try {
        const g = await gemini("warm", { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: 300, temperature: 0.7 } });
        if (g.ok) text = String(JSON.parse(g.text).text || "").replace(/\u2014/g, ", ").trim();
      } catch (_e) { text = ""; }
      if (!text || !text.includes(link)) text = fallback;
      return json(req, { text, phone: l.phone || "" });
    }
    if (b.action === "goal") {
      const n = Math.max(1, Math.min(50, Math.round(Number(b.n) || 0)));
      const wk = weekKey(), pr = { ...(inv.profile || {}) }; pr.goals = { ...(pr.goals || {}), [wk]: n };
      await db.from("ob_invites").update({ profile: pr }).eq("id", inv.id);
      await slack(`${inv.name} set their number for the week of ${wk}: ${n} owner${n > 1 ? "s" : ""}.`);
      return json(req, { ok: true, week: wk, goal: n });
    }
    if (b.action === "add") {
      const business = str(b.business, 120); if (business.length < 2) return json(req, { error: "Add the business name." }, 400);
      const ph = b.phone ? normPhone(String(b.phone)) : "";
      const em = str(b.email, 160).toLowerCase();
      const row = { invite_id: inv.id, business, place_id: str(b.place_id, 200) || null, city: str(b.city, 80), contact: str(b.contact, 80), phone: /^\+1\d{10}$/.test(ph) ? ph : "", email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) ? em : "", how: str(b.how, 40), stage: STAGES.includes(b.stage) ? b.stage : "talked", note: str(b.note, 500) };
      if (row.place_id) { const { data: dup } = await db.from("ob_leads").select("id").eq("invite_id", inv.id).eq("place_id", row.place_id).eq("archived", false).limit(1); if (dup && dup[0]) return json(req, { ok: true, id: dup[0].id, dup: true }); }
      const { data, error } = await db.from("ob_leads").insert(row).select("id").single();
      if (error) return json(req, { error: "Couldn't save that lead." }, 500);
      await leadTouch(data.id, inv.id, "manual", "You added this lead" + (row.how ? " (" + row.how.toLowerCase() + ")" : ""));
      await overlapCheck(data.id);
      // The team sees lead names only.
      await slack(`${inv.name} logged a lead: ${business}`);
      return json(req, { ok: true, id: data.id });
    }
    if (b.action === "edit") {
      const { data: l } = await db.from("ob_leads").select(await leadCols()).eq("id", str(b.id, 60)).eq("invite_id", inv.id).single();
      if (!l) return json(req, { error: "Couldn't find that lead." }, 404);
      const up: any = {}, f = b.fields || {};
      if (f.log !== undefined) {   // Log activity: a call, a visit or a note, straight onto the timeline.
        const t = str(f.log, 300); if (!t) return json(req, { error: "Write what happened." }, 400);
        await leadTouch(l.id, inv.id, "manual", t);
        await db.from("ob_leads").update({ updated_at: new Date().toISOString() }).eq("id", l.id);
        return json(req, { ok: true });
      }
      if (f.profile && typeof f.profile === "object" && HAS_PROFILE) {
        const pr: Record<string, string> = {};
        for (const k of PROFILE_KEYS) { const v = k === "value" ? String(f.profile[k] ?? "").replace(/[^\d.]/g, "").slice(0, 9) : str(f.profile[k], 160); if (v) pr[k] = v; }
        up.profile = pr;
      }
      const ph = f.phone !== undefined ? normPhone(String(f.phone || "")) : "";
      if (f.business !== undefined) { const v = str(f.business, 120); if (v.length < 2) return json(req, { error: "Add the business name." }, 400); up.business = v; }
      for (const [k, n] of [["city", 80], ["contact", 80], ["how", 40], ["note", 1000], ["next_text", 200]] as [string, number][]) if (f[k] !== undefined) up[k] = str(f[k], n);
      if (f.phone !== undefined) { if (f.phone && !/^\+1\d{10}$/.test(ph)) return json(req, { error: "Add a 10-digit phone, or leave it blank." }, 400); up.phone = f.phone ? ph : ""; }
      if (f.email !== undefined) { const em = str(f.email, 160).toLowerCase(); if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return json(req, { error: "That email doesn't look right." }, 400); up.email = em; }
      if (f.next_at !== undefined) { const d = str(f.next_at, 40); up.next_at = d && !isNaN(Date.parse(d)) ? new Date(d).toISOString() : null; }
      if (f.links !== undefined) { const ls = (Array.isArray(f.links) ? f.links : String(f.links).split(/\s+/)).map((x: unknown) => str(x, 300)).filter((x: string) => slugOf(x)); up.slugs = [...new Set(ls)].slice(0, 20); }
      const changed = Object.keys(up).filter((k) => JSON.stringify(up[k] ?? "") !== JSON.stringify((l as any)[k] ?? ""));
      if (!changed.length) return json(req, { ok: true });
      up.updated_at = new Date().toISOString();
      await db.from("ob_leads").update(up).eq("id", l.id);
      const NAMES: Record<string, string> = { business: "name", city: "city", contact: "contact", how: "how you met", note: "notes", next_text: "next step", next_at: "next date", phone: "phone", email: "email", slugs: "proposal links", profile: "account profile" };
      if (["business", "email", "profile"].some((k) => changed.includes(k))) await overlapCheck(l.id);
      await leadTouch(l.id, inv.id, "manual", (changed.includes("next_at") || changed.includes("next_text")) && up.next_text ? "Next step: " + up.next_text : "You updated the " + changed.map((k) => NAMES[k] || k).join(", "));
      return json(req, { ok: true });
    }
    if (b.action === "stage") {
      if (!STAGES.includes(b.stage)) return json(req, { error: "Pick a stage." }, 400);
      const { data: sl } = await db.from("ob_leads").update({ stage: b.stage, updated_at: new Date().toISOString() }).eq("id", str(b.id, 60)).eq("invite_id", inv.id).select("id").maybeSingle();
      const STG_N: Record<string, string> = { list: "On my list", talked: "Talked", intro: "Reached out", booked: "Call booked", proposal: "Proposal sent", nego: "Negotiating", signed: "Signed", lost: "Not now" };
      if (sl) await leadTouch(sl.id, inv.id, "manual", "Moved to " + STG_N[b.stage]);
      if (b.stage === "signed") await slack(`${inv.name} says ${str(b.business, 80) || "a lead"} signed. Confirm it in the console so the close counts: ${consoleLink(inv.id)}`);
      return json(req, { ok: true });
    }
    if (b.action === "remove") { await db.from("ob_leads").update({ archived: true }).eq("id", str(b.id, 60)).eq("invite_id", inv.id); return json(req, { ok: true }); }
    const { data: list } = await db.from("ob_leads").select(await leadCols()).eq("invite_id", inv.id).eq("archived", false).order("updated_at", { ascending: false }).limit(300);
    // The console's "See what they see" preview gets lead names and stages only, no contacts, notes or timeline.
    if (b.pv || inv._pv) return json(req, { leads: (list || []).map((l: any) => ({ id: l.id, at: l.at, updated_at: l.updated_at, business: l.business, stage: l.stage, confirmed_at: l.confirmed_at, t: [], props: [] })) });
    const leads = list || [], ids = leads.map((l: any) => l.id);
    const tch = ids.length ? await allRows(() => db.from("ob_lead_touches").select("lead_id,at,source,summary").eq("invite_id", inv.id).in("lead_id", ids).order("at", { ascending: false }), 3000) : [];
    const props = await leadProposals(leads);
    const T: Record<string, any[]> = {}; for (const t of tch) (T[t.lead_id] ||= []).length < 40 && T[t.lead_id].push([t.at, t.source, t.summary]);
    return json(req, { leads: leads.map((l: any) => ({ ...l, t: T[l.id] || [], props: props[l.id] || [] })) });
  }

  if (route === "ob-profile") {
    // The rep edits their own info from Account.
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (inv?._pv) return json(req, { error: "Preview only. Changes aren't saved here." }, 403);
    if (!inv) return json(req, { error: "This link isn't active." }, 404);
    const pr = { ...(inv.profile || {}) }; const up: Record<string, unknown> = {};
    const str = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
    if (b.preferred !== undefined) pr.preferred = str(b.preferred, 60);
    if (b.linkedin !== undefined) pr.linkedin = str(b.linkedin, 200);
    if (b.instagram !== undefined) pr.instagram = str(b.instagram, 100).replace(/^@/, "");
    if (b.address && b.address.formatted) pr.address = { formatted: str(b.address.formatted, 200), lat: Number(b.address.lat) || null, lng: Number(b.address.lng) || null, place_id: str(b.address.place_id, 200) };
    if (b.phone !== undefined) { const ph = normPhone(String(b.phone)); if (!/^\+1\d{10}$/.test(ph)) return json(req, { error: "Enter a 10-digit US mobile number." }, 400); up.phone = ph; }
    if (pr.address && inv.profile?.address?.place_id !== pr.address.place_id) { delete pr.near; delete pr.market; }
    // Training scores (best score per course), so the team can see progress and certificates.
    if (b.training && typeof b.training === "object") {
      const tr: Record<string, unknown> = { ...(pr.training || {}) };
      for (const [k, v] of Object.entries(b.training as Record<string, any>).slice(0, 30)) {
        if (!/^[a-z0-9-]{2,30}$/.test(k) || !v) continue;
        const best = Math.max(0, Math.min(100, Math.round(Number(v.best) || 0)));
        const prev: any = tr[k] || {};
        tr[k] = { best: Math.max(best, Number(prev.best) || 0), tries: Math.min(999, Number(v.tries) || 1), at: new Date().toISOString() };
      }
      pr.training = tr;
    }
    up.profile = pr;
    await db.from("ob_invites").update(up).eq("id", inv.id);
    return json(req, { ok: true, profile: pr, phone: up.phone || inv.phone });
  }

  if (route === "ob-asset-put") {
    // One-off upload of shared marketing assets (e.g. the Lumis Wrapped reel) to public storage. Same key as the text webhook.
    const u = new URL(req.url);
    if (u.searchParams.get("k") !== await obHookKey()) return json(req, { error: "Not allowed." }, 403);
    const name = String(u.searchParams.get("n") || "").replace(/[^a-zA-Z0-9._-]/g, "");
    const type = String(u.searchParams.get("ct") || "");
    if (!name || !/^(video|image)\//.test(type)) return json(req, { error: "Bad file." }, 400);
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (bytes.length > 25e6) return json(req, { error: "Too big." }, 400);
    await db.storage.createBucket("kit", { public: true }).catch(() => null);
    const { error } = await db.storage.from("kit").upload(name, bytes, { contentType: type, upsert: true });
    if (error) return json(req, { error: error.message }, 500);
    return json(req, { ok: true, url: db.storage.from("kit").getPublicUrl(name).data.publicUrl, bytes: bytes.length });
  }

  if (route === "ob-places") {
    // Near me where the rep is right now: a valid point, cached on a ~7 mile grid so nearby refreshes reuse it.
    const herePt = (h: any) => { const la = Number(h?.lat), lo = Number(h?.lng); return isFinite(la) && isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180 && (la || lo) ? { lat: la, lng: lo } : null; };
    const hereKey = (h: { lat: number; lng: number }) => `${h.lat.toFixed(1)},${h.lng.toFixed(1)}`;
    const cityOf = (f: string) => { const parts = String(f || "").split(",").map((x: string) => x.trim()); return { city: parts.length >= 3 ? parts[parts.length - 3] : parts[0] || "", st: parts.length >= 3 ? String(parts[parts.length - 2] || "").split(" ")[0] : "" }; };
    // Address autocomplete for the signing step and Account, and "people near me" for signed reps.
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (!inv) return json(req, { error: "This link isn't active." }, 404);
    if (b.action === "auto") {
      const q = String(b.q || "").slice(0, 120); if (q.length < 3) return json(req, { results: [] });
      const j: any = await places("places:autocomplete", { input: q, includedRegionCodes: ["us"], sessionToken: String(b.session || "").slice(0, 60) || undefined }, "suggestions.placePrediction.placeId,suggestions.placePrediction.text");
      if (j.error) return json(req, { error: j.error === "maps_off" ? "Address lookup is being set up. Type your full address instead." : "Couldn't look that up." }, 503);
      return json(req, { results: (j.suggestions || []).map((x: any) => ({ id: x.placePrediction?.placeId, text: x.placePrediction?.text?.text })).filter((x: any) => x.id).slice(0, 5) });
    }
    if (b.action === "detail") {
      const id = String(b.id || "").replace(/[^A-Za-z0-9_\-]/g, "");
      if (!env("GOOGLE_MAPS_KEY") || !id) return json(req, { error: "Couldn't look that up." }, 503);
      const r = await fetch(`https://places.googleapis.com/v1/places/${id}${b.session ? "?sessionToken=" + encodeURIComponent(String(b.session).slice(0, 60)) : ""}`, { headers: { "X-Goog-Api-Key": env("GOOGLE_MAPS_KEY"), "X-Goog-FieldMask": "id,formattedAddress,location" } }).catch(() => null);
      const j: any = r && r.ok ? await r.json().catch(() => ({})) : {};
      if (!j.formattedAddress) return json(req, { error: "Couldn't look that up." }, 502);
      return json(req, { address: { formatted: j.formattedAddress, lat: j.location?.latitude, lng: j.location?.longitude, place_id: j.id } });
    }
    if (b.action === "near") {
      if (!inv.signed_at) return json(req, { error: "Sign your agreement first." }, 403);
      // b.here = the rep's current location (from the phone), so Near me follows them when they travel.
      const here = herePt(b.here);
      const ad = here || inv.profile?.address;
      if (!ad || !ad.lat) return json(req, { error: "Add your address in Account to see people near you.", need_address: true }, 400);
      const hk = here ? hereKey(here) : "";
      const cached = here ? (inv.profile?.near_here || {})[hk] : inv.profile?.near;
      if (cached && cached.at && cached.v === 2 && Date.now() - new Date(cached.at).getTime() < 7 * 864e5) return json(req, { list: cached.list, at: cached.at, city: cached.city, st: cached.st });
      const fields = "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.websiteUri,places.nationalPhoneNumber,places.googleMapsUri,places.location,places.primaryTypeDisplayName";
      const seen = new Map<string, any>();
      for (const [q, src] of [["med spa", "med spa"], ["aesthetic injector Botox", "med spa"], ["plastic surgeon", "plastic surgeon"], ["dermatologist cosmetic", "dermatologist"]]) {
        const j: any = await places("places:searchText", { textQuery: q, maxResultCount: 20, locationBias: { circle: { center: { latitude: ad.lat, longitude: ad.lng }, radius: 16000 } } }, fields);
        for (const p of j.places || []) if (!seen.has(p.id)) seen.set(p.id, { ...p, _src: src });
      }
      const R = 6371, rad = (x: number) => x * Math.PI / 180;
      const list = [...seen.values()].map((p) => {
        const la = p.location?.latitude, lo = p.location?.longitude;
        const km = la ? 2 * R * Math.asin(Math.sqrt(Math.sin(rad(la - ad.lat) / 2) ** 2 + Math.cos(rad(ad.lat)) * Math.cos(rad(la)) * Math.sin(rad(lo - ad.lng) / 2) ** 2)) : 99;
        return { id: p.id, name: p.displayName?.text || "", type: p.primaryTypeDisplayName?.text || "", address: p.formattedAddress || "", rating: p.rating || 0, reviews: p.userRatingCount || 0, web: p.websiteUri || "", phone: p.nationalPhoneNumber || "", maps: p.googleMapsUri || "", lat: la, lng: lo, mi: Math.round(km * 0.621 * 10) / 10, src: p._src };
      }).filter((p) => p.mi <= 15 && p.reviews >= 5).sort((a, b) => (b.rating * Math.log10(b.reviews + 1)) - (a.rating * Math.log10(a.reviews + 1))).slice(0, 40);
      const at = new Date().toISOString();
      if (here) {
        // Name the town from the closest business's address, for the AI question ("best med spa near <town>").
        const near1 = [...list].sort((a, b) => a.mi - b.mi)[0];
        const cs = cityOf(near1?.address || "");
        const keep = Object.entries(inv.profile?.near_here || {}).sort((a: any, b: any) => String(b[1].at).localeCompare(String(a[1].at))).slice(0, 4);
        await db.from("ob_invites").update({ profile: { ...(inv.profile || {}), near_here: { ...Object.fromEntries(keep), [hk]: { at, list, v: 2, ...cs } } } }).eq("id", inv.id);
        return json(req, { list, at, ...cs });
      }
      await db.from("ob_invites").update({ profile: { ...(inv.profile || {}), near: { at, list, v: 2 } } }).eq("id", inv.id);
      return json(req, { list, at });
    }
    if (b.action === "kols") {
      // Tier 1 KOLs near the rep, from Cliq's read-only API (Marga's KOL feed, public record only). Peer advocates, not
      // prospects: the hub shows them apart from businesses. No CLIQ_TOKEN, or Cliq unreachable: an empty list, never an error.
      if (!inv.signed_at) return json(req, { error: "Sign your agreement first." }, 403);
      const here = herePt(b.here);
      const ad = here || inv.profile?.address;
      if (!ad || !ad.lat) return json(req, { list: [] });
      const key = here ? hereKey(here) : "home";
      const kc = (inv.profile?.kols_near || {})[key];
      if (kc && kc.at && Date.now() - new Date(kc.at).getTime() < 864e5) return json(req, { list: kc.list, at: kc.at });
      const all = await cliqKols();
      if (!all) return json(req, { list: [] });
      const R = 3958.8, rad = (x: number) => x * Math.PI / 180;
      const list = all.map((k: any) => {
        const mi = 2 * R * Math.asin(Math.sqrt(Math.sin(rad(k.latitude - ad.lat) / 2) ** 2 + Math.cos(rad(ad.lat)) * Math.cos(rad(k.latitude)) * Math.sin(rad(k.longitude - ad.lng) / 2) ** 2));
        return { id: String(k.id), name: String(k.display_name || ""), cred: String(k.credentials || ""), city: String(k.city || ""), st: String(k.state || ""), mi: Math.round(mi * 10) / 10,
          sessions: Number(k.sessions) || 0, top: Number(k.top_sessions) || 0, year: Number(k.last_year) || null, meetings: String(k.top_meetings || "") };
      }).filter((k: any) => k.name && k.mi <= 30).sort((a: any, b: any) => a.mi - b.mi).slice(0, 12);
      const at = new Date().toISOString();
      const keep = Object.entries(inv.profile?.kols_near || {}).sort((x: any, y: any) => String(y[1].at).localeCompare(String(x[1].at))).slice(0, 4);
      await db.from("ob_invites").update({ profile: { ...(inv.profile || {}), kols_near: { ...Object.fromEntries(keep), [key]: { at, list } } } }).eq("id", inv.id);
      return json(req, { list, at });
    }
    if (b.action === "market") {
      // Who AI names today for "best <niche> near <city>" (ChatGPT and/or Gemini, with live web search, like a patient would ask).
      // Practices AI doesn't name are the rep's best prospects. Falls back to Google Maps' top 10 when no AI key is set.
      if (!inv.signed_at) return json(req, { error: "Sign your agreement first." }, 403);
      const here = herePt(b.here);
      const ad = here || inv.profile?.address;
      if (!ad || !ad.lat) return json(req, { error: "Add your address in Account first.", need_address: true }, 400);
      const niche = String(b.niche || "med spa").toLowerCase().replace(/[^a-z \-]/g, "").slice(0, 40) || "med spa";
      const hc = here ? (inv.profile?.near_here || {})[hereKey(here)] : null;
      const { city, st } = here ? { city: String(hc?.city || ""), st: String(hc?.st || "") } : cityOf(String(ad.formatted || ""));
      if (here && !city) return json(req, { error: "Load Near me for where you are first." }, 400);
      const mkey = here ? `${niche}|${city}|${st}` : niche;
      const hasAI = !!(env("OPENAI_API_KEY") || env("GEMINI_API_KEY"));
      const cache = (inv.profile?.market || {})[mkey];
      if (cache && cache.at && Date.now() - new Date(cache.at).getTime() < 7 * 864e5 && !(hasAI && cache.source !== "ai")) return json(req, cache);
      const q = `best ${niche} near ${city}`;
      let out: any; const aiErr: string[] = [];
      if (hasAI) {
        const engines = (await Promise.all([
          env("OPENAI_API_KEY") ? aiAsk("ChatGPT", niche, city, st).catch((e) => { aiErr.push(String(e.message || e)); return null; }) : null,
          env("GEMINI_API_KEY") ? aiAsk("Gemini", niche, city, st).catch((e) => { aiErr.push(String(e.message || e)); return null; }) : null,
        ])).filter((x: any) => x && x.top.length);
        if (engines.length) out = { query: q, city, niche, at: new Date().toISOString(), source: "ai", engines, top: engines[0].top };
      }
      if (!out) {
        const j: any = await places("places:searchText", { textQuery: q, maxResultCount: 10, locationBias: { circle: { center: { latitude: ad.lat, longitude: ad.lng }, radius: 16000 } } }, "places.id,places.displayName,places.rating,places.userRatingCount,places.formattedAddress");
        if (j.error) return json(req, { error: "Couldn't check right now." }, 502);
        const top = (j.places || []).map((p: any, i: number) => ({ rank: i + 1, id: p.id, name: p.displayName?.text || "", rating: p.rating || 0, reviews: p.userRatingCount || 0, address: p.formattedAddress || "" }));
        out = { query: q, city, niche, at: new Date().toISOString(), source: "maps", engines: [{ name: "Google Maps", top }], top, ai_error: aiErr.join("; ") || undefined };
      }
      if (!(hasAI && out.source !== "ai")) await db.from("ob_invites").update({ profile: { ...(inv.profile || {}), market: { ...(inv.profile?.market || {}), [mkey]: out } } }).eq("id", inv.id);
      return json(req, out);
    }
    return json(req, { error: "Unknown action." }, 400);
  }

  if (route === "ob-me") {
    const t0 = url.searchParams.get("t") || "", inv = await obInvite(t0);
    if (!inv) {
      // A rep who now signs in with Google: say so, so the page shows the sign-in button instead of a dead end.
      const { data: lk } = t0.length >= 20 && !t0.includes(".") ? await db.from("ob_invites").select("id,profile").eq("token", t0).maybeSingle() : { data: null };
      return json(req, { error: "This link isn't active.", google: true, locked: !!lk?.profile?.google_login }, 404);
    }
    const opened = await obOpened(inv.id);
    const { data: sig } = await db.from("ob_signatures").select("legal_name,signed_at,sig_png,company_signed_at,terms,agreement_version").eq("invite_id", inv.id).order("signed_at", { ascending: false }).limit(1).maybeSingle();
    return json(req, { google_login: inv.profile?.google_login || "", session: String(t0).startsWith("rs."), team: await isTeamEmail(inv.email), name: inv.name, first_name: inv.first_name, email: inv.email, role: inv.role, emp_type: inv.emp_type, invited_by: inv.invited_by_name, sent_at: inv.sent_at, terms: signedTerms(inv, sig), agreement: oneOff(inv), opened, signed: sig || null, marcus_phone: sig ? herLine() : "", ...(sig ? await obRepData(inv) : {}) });
  }

  // Who is this visit from? Only the partner counts. Someone on our team opening their link, or a robot, never becomes "they read it".
  if (route === "ob-ev") {
    const b = JSON.parse((await req.text()) || "{}");
    const inv = await obInvite(String(b.t || ""));
    if (inv?._pv) return json(req, { ok: true });
    if (!inv || !Array.isArray(b.events)) return json(req, { ok: true });
    const ip = clientIp(req); const ua = (req.headers.get("user-agent") || "").slice(0, 300);
    const hasOpen = b.events.some((e: any) => e && e.t === "open"), tz0 = String(b.events.find((e: any) => e?.t === "open")?.d?.tz || "");
    if (await staffLook(String(b.s || ""), inv) || robot(ua, tz0)) return json(req, { ok: true, skip: 1 });
    // The first message of a robot's visit was dropped above. The rest of that visit goes with it.
    if (!hasOpen && deskLinux(ua)) { const { data: o1 } = await db.from("ob_events").select("id").eq("invite_id", inv.id).eq("sid", String(b.sid || "").slice(0, 40)).eq("type", "open").limit(1); if (!o1?.length) return json(req, { ok: true, skip: 1 }); }
    const g = hasOpen ? await geo(ip, req) : { city: "", region: "", country: "" };
    const rows = b.events.slice(0, 150).filter((e: any) => e && typeof e.t === "string" && !/^(sms|coach|chat)/.test(e.t)).map((e: any) => ({ invite_id: inv.id, sid: /^(sms|coach)$/.test(String(b.sid || "")) ? "web" : String(b.sid || "").slice(0, 40), page: String(e.p || b.page || "").slice(0, 30),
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
    if (inv?._pv) return json(req, { error: "Preview only. Changes aren't saved here." }, 403);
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
      consent_text: String(b.consent_text || "").slice(0, 1000), agreement_version: oneOff(inv)?.version || String(b.version || "").slice(0, 40), agreement_sha256: String(b.sha || "").slice(0, 80),
      company_signed_at: cleanTerms(inv.terms).sign_coo ? null : inv.sent_at, terms: { ...cleanTerms(inv.terms), disclosed: { owns: b.disclosed?.owns === true, name: String(b.disclosed?.name || "").trim().slice(0, 120), what: String(b.disclosed?.what || "").trim().slice(0, 200) } }, ip: clientIp(req), ua: (req.headers.get("user-agent") || "").slice(0, 300) });
    const at = new Date().toISOString();
    const a = b.address || {};
    const address = a.formatted ? { formatted: String(a.formatted).slice(0, 200), lat: Number(a.lat) || null, lng: Number(a.lng) || null, place_id: String(a.place_id || "").slice(0, 200) } : null;
    await db.from("ob_invites").update({ signed_at: at, stage: "signed", last_seen_at: at, profile: { ...(inv.profile || {}), ...(address ? { address } : {}) } }).eq("id", inv.id);
    await ensureCode(inv);
    const f = firstName(inv.name), view = OB_SITE + "agreement/?t=" + inv.token, cosign = !!cleanTerms(inv.terms).sign_coo;
    const roles = `<p style="margin:0 0 12px"><b style="color:#0B1A2E">Bridgette DeBrino, VP of Marketing and Sales.</b> She runs your sales training: how we talk about what we do, the tools, and your first intros.</p><p style="margin:0 0 16px"><b style="color:#0B1A2E">Eric Sim, Chief Operating Officer.</b> He handles your payments, operations and access: your Gusto setup for commissions, your email and the systems you'll use.</p>`;
    await mailPerson(inv, `Congrats, ${f}. You're officially in.`, obMail(`Congrats, ${esc(f)}. You're officially in.`,
      `<p style="margin:0 0 14px">Your agreement is signed, and the whole team just got the news. Here's who you'll hear from next:</p>${roles}<p style="margin:0">Your signed agreement is saved in your package any time you want it.</p>`,
      { href: view, label: "View your signed agreement" }),
      `Congrats, ${f}. You're officially in.\n\nYour agreement is signed and the team just got the news. Look out for:\n\nBridgette DeBrino, VP of Marketing and Sales: your sales training.\nEric Sim, COO: your payments, operations and access (Gusto, email, systems).\n\n${view.replace("https://", "")}`, inv.invited_by_email || "");
    await mailHtml(OB_TEAM(), `${inv.name} just signed their agreement`, obMail(`${esc(inv.name)} just signed.`,
      `<p style="margin:0 0 12px">${esc(inv.name)} (${esc(inv.role)}, ${esc(inv.emp_type)}) signed their agreement on ${new Date(at).toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} PT.</p><p style="margin:0 0 12px">Email: ${esc(inv.email)}${inv.phone ? "<br>Phone: " + esc(inv.phone) : ""}<br>Invited by: ${esc(inv.invited_by_name || "")}</p><p style="margin:0">Next: Bridgette starts sales training. Eric sets up payments, email and access. Send the congrats text from the dashboard.</p>${cosign ? `<p style="margin:12px 0 0"><b style="color:#C2361A">Eric: countersign this agreement.</b> It names you as the company signer, signing after them. <a href="${view}">Open the signed agreement</a>.</p>` : ""}`,
      { href: consoleLink(inv.id), label: `See ${esc(firstName(inv.name))} in the console` }), `${inv.name} just signed their agreement. Bridgette: sales training. Eric: payments, email and access.${cosign ? ` Eric: countersign ${inv.name}'s agreement. It says you sign after them: ${view}` : ""}`);
    if (inv.phone) { const { count: rep } = await db.from("ob_events").select("id", { count: "exact", head: true }).eq("invite_id", inv.id).eq("type", "sms_in"); await obText(inv, rep ? obHubSms(inv) : obCongratsSms(inv)); }
    await slack(`:tada: ${inv.name} (${inv.role}, ${inv.emp_type}) just signed their agreement. Bridgette, sales training is yours. Eric, payments, email and access are yours.${cosign ? ` Eric, please countersign ${inv.name}'s agreement too: it names you as the company signer, signing after them.` : ""}`);
    return json(req, { ok: true, signed_at: at });
  }
  return null;
}
