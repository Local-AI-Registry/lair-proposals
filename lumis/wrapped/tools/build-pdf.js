#!/usr/bin/env node
/* Builds the master PDF of Lumis 2026 Wrapped plus manifest.json for the per-reader stamper.
   Usage: node lumis/wrapped/tools/build-pdf.js [outDir]   (default lumis/wrapped/tools/out, which git ignores)
   Needs Playwright with Chromium. Upload both files to the private Supabase Storage bucket (see shared/README.md).
   Never commit or host the master PDF on the public site: it would skip the email gate and the watermark. */
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
(async () => {
  const out = path.resolve(process.argv[2] || path.join(__dirname, "out"));
  fs.mkdirSync(out, { recursive: true });
  const page_ = path.resolve(__dirname, "..", "index.html");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  // the page should not call anything while building
  await page.route(/^https?:/, r => /fonts\.(googleapis|gstatic)\.com/.test(r.request().url()) ? r.continue() : r.abort());
  await page.goto("file://" + page_ + "?print=1&build=1&unlock=1");
  await page.waitForFunction(() => window.PRINT_READY === true, null, { timeout: 60000 });
  await page.emulateMedia({ media: "print" });
  await page.waitForTimeout(300);
  const manifest = await page.evaluate(() => window.PRINT_MANIFEST);
  await page.pdf({ path: path.join(out, "lumis-2026-wrapped.pdf"), width: "1280px", height: "720px", printBackground: true, preferCSSPageSize: true });
  fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(manifest, null, 1));
  await browser.close();
  console.log(JSON.stringify({ out, pages: manifest && manifest.pages.length, errors: errs }, null, 1));
})();
