// deno-lint-ignore-file
// Who can open what: the 4 leaders only, checked on the server. Run like tests/zara (see its README). Nothing real is sent.
const real = globalThis.fetch;
for (const [k, v] of Object.entries({ SUPABASE_URL: "http://db", SUPABASE_SERVICE_ROLE_KEY: "x" })) Deno.env.set(k, v);
globalThis.fetch = (async (u: any, o: any = {}) => { const url = String(u?.url || u); if (url.startsWith("http://db/rest/v1")) { const h = new Headers(o.headers); h.delete("authorization"); return real(url.replace("http://db/rest/v1", "http://localhost:3999"), { ...o, headers: h }); } return new Response("{}", { status: 404 }); }) as any;
const { onboard, db, TEAM_PHONES } = await import("../../supabase/functions/lair/onboard.ts");
const json = (_r: any, b: any, s = 200) => new Response(JSON.stringify(b), { status: s });
let bad = 0; const ok = (c: any, m: string, x: any = "") => { console.log(c ? "  ok  " : "  FAIL", m, c ? "" : JSON.stringify(x)); if (!c) bad++; };
const as = async (email: string, route: string) => { const token = "t-" + email; await db.from("ob_sessions").upsert({ token, email, name: email, expires_at: new Date(Date.now() + 9e6).toISOString() }); const u = new URL("http://f/" + route), g = /list|detail/.test(route); const r = (await onboard(route, new Request(u, { method: g ? "GET" : "POST", headers: { "x-ob-session": token }, ...(g ? {} : { body: "{}" }) }), u, json))!; return { s: r.status, j: await r.json() }; };
const at = (n: string) => n + String.fromCharCode(64) + "localairegistry.com", out = (n: string) => n + String.fromCharCode(64) + "example.com", ids = (r: any) => (r.j.agents || []).map((a: any) => a.id).join();
ok(ids(await as(at("eric"), "ob-agents")) === "zara,erika,marcus,sarah", "Eric sees all 4");
const st = await as(at("steve"), "ob-agents"); ok(ids(st) === "zara,erika,marcus,sarah" && st.j.agents[1].mine === false, "Steve sees all 4, Erika isn't his to open");
for (const n of ["aneesh", "bridgette"]) ok(ids(await as(at(n), "ob-agents")) === "zara,marcus,sarah", n + " doesn't see Erika");
for (const r of ["ob-agents", "ob-zara", "ob-list", "ob-invite", "ob-reply", "ob-log"]) { const x = await as(at("zz-staff"), r); ok(x.s === 403, "Other staff can't use " + r, x); }
await db.from("ob_team").insert([{ email: out("zz-boss") }, { email: out("zz-rep") }]);
await db.from("ob_invites").insert([{ token: "zz1", name: "ZZ Test Boss", email: out("zz-boss"), phone: TEAM_PHONES.aneesh.phone }, { token: "zz2", name: "ZZ Test Rep", email: out("zz-rep"), phone: "+15550000009" }]);
ok(ids(await as(out("zz-boss"), "ob-agents")) === "zara,marcus,sarah", "A leader's personal account works"); ok((await as(out("zz-rep"), "ob-list")).s === 403, "Another personal account doesn't"); ok((await as(at("bridgette"), "ob-list")).s === 200 && (await as(at("bridgette"), "ob-zara")).s === 200, "Leaders get Zara's page");
console.log(bad ? bad + " FAILED" : "ALL PASS"); Deno.exit(bad ? 1 : 0);
