/* Build one shareable page per slide: wrapped/s/<id>/index.html + og.jpg (1800x941, the 1.91:1 link-preview shape).
   Each page carries its own preview (title, description, image) for LinkedIn, X, Facebook,
   then forwards the visitor to that slide in the report (keeping utm/ref tags).
   Run from anywhere:  node lumis/wrapped/tools/build-share.js   (needs Playwright + Chromium). */
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
const DIR = path.resolve(__dirname, "..");
const SKIP = new Set(["cover", "gate", "partner", "talk", "end"]);
const LIVE = "https://lumiscognition.com/wrapped/";   // make_live.py rewrites this to the live path
const LOGO = '<svg viewBox="14 10 76 76" width="30" height="30" aria-hidden="true"><path d="M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z" fill="#1F4FE0"/><path d="M14 86 L14 66 L34 86 Z" fill="#FF5A3C"/></svg>';
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5 });
  const p = await ctx.newPage();
  await p.route(/supabase|googletagmanager/, r => r.abort());
  await p.goto("file://" + path.join(DIR, "index.html") + "?unlock=1", { waitUntil: "load" });
  await p.addStyleTag({ content: ".hd,.rail,.prog,.nextup,#ltShare,.slshr{display:none!important}" });
  await p.waitForTimeout(1500);
  const slides = await p.$$eval("main > section.s[id]", ss => ss.map(s => {
    const h = s.querySelector("h1.mega,h2.mega,.mega"), l = s.querySelector(".lead");
    const bg = getComputedStyle(s).backgroundColor;
    return { id: s.id, title: h ? h.textContent.replace(/\s+/g, " ").trim() : "", lead: l ? l.textContent.replace(/\s+/g, " ").trim() : "", chap: s.dataset.chap || "", bg };
  }));
  const card = await ctx.newPage();
  const out = [];
  for (const s of slides) {
    if (SKIP.has(s.id) || !s.title) continue;
    await p.evaluate(id => { const el = document.getElementById(id); scrollTo(0, el.getBoundingClientRect().top + scrollY); }, s.id);
    await p.waitForTimeout(2600);
    const box = await p.evaluate(id => { const s = document.getElementById(id), R = s.getBoundingClientRect();
      const rs = [s.querySelector(":scope > .w") || s, ...s.querySelectorAll(":scope > .stk, :scope > .seal")].map(e => e.getBoundingClientRect()).filter(q => q.width);
      const r = { left: Math.min(...rs.map(q => q.left)), top: Math.min(...rs.map(q => q.top)), right: Math.max(...rs.map(q => q.right)), bottom: Math.max(...rs.map(q => q.bottom)) };
      r.width = r.right - r.left;
      return { x: Math.max(R.left, r.left - 28), y: scrollY + Math.max(R.top, r.top - 28), w: Math.min(R.width, r.width + 56), h: Math.min(R.bottom, r.bottom + 28) - Math.max(R.top, r.top - 28) }; }, s.id);
    const shot = await p.screenshot({ type: "png", clip: { x: box.x, y: box.y, width: box.w, height: box.h }, fullPage: true });

    const dark = /rgb\((\d+), (\d+), (\d+)/.exec(s.bg); const lum = dark ? (+dark[1] * .3 + +dark[2] * .59 + +dark[3] * .11) : 255;
    const fg = lum < 140 ? "#fff" : "#0B1A2E";
    await card.setViewportSize({ width: 1200, height: 627 });
    await card.setContent(`<html><body style="margin:0;width:1200px;height:627px;background:${s.bg};display:flex;flex-direction:column;overflow:hidden;font-family:'Bricolage Grotesque',system-ui,sans-serif">
      <div style="flex:1;display:flex;align-items:center;justify-content:center;min-height:0;padding:14px 20px 0"><img src="data:image/png;base64,${shot.toString("base64")}" style="max-width:100%;max-height:100%;object-fit:contain"></div>
      <div style="height:66px;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:0 24px;color:${fg};border-top:1.5px solid ${fg}33">
        <span style="display:inline-flex;align-items:center;gap:10px;background:#fff;color:#0B1A2E;border-radius:99px;padding:8px 18px 8px 12px;box-shadow:0 2px 10px rgba(11,26,46,.18);font:800 21px/1 system-ui,sans-serif;letter-spacing:-.01em;white-space:nowrap">${LOGO}Lumis Cognition</span>
        <span style="flex:1;opacity:.7;font:800 13px/1.2 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">2026 Wrapped · ${esc(s.chap)}</span>
        <span style="font:800 17px/1 system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap">lumiscognition.com</span></div></body></html>`);
    await card.waitForTimeout(150);
    const dst = path.join(DIR, "s", s.id); fs.mkdirSync(dst, { recursive: true });
    await card.screenshot({ path: path.join(dst, "og.jpg"), type: "jpeg", quality: 84 });
    const title = s.title + " · Lumis 2026 Wrapped";
    const desc = s.lead.length > 200 ? s.lead.slice(0, 197).replace(/\s+\S*$/, "") + "…" : s.lead;
    const url = LIVE + "s/" + s.id + "/";
    fs.writeFileSync(path.join(dst, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${esc(title)}</title><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, follow"><link rel="canonical" href="${LIVE}">
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Lumis Cognition">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${url}og.jpg">
<meta property="og:image:width" content="1800"><meta property="og:image:height" content="941"><meta property="og:image:alt" content="${esc(s.title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${url}og.jpg">
<script>location.replace("../../"+location.search+"#${s.id}")</script>
<meta http-equiv="refresh" content="1;url=../../#${s.id}">
</head><body style="font-family:system-ui,sans-serif;padding:40px"><p><a href="../../#${s.id}">${esc(s.title)}: read it in Lumis 2026 Wrapped →</a></p></body></html>
`);
    out.push(s.id); process.stdout.write(s.id + " ");
  }
  fs.writeFileSync(path.join(DIR, "s", "slides.json"), JSON.stringify(out));
  console.log("\n" + out.length + " share pages");
  await b.close();
})();
