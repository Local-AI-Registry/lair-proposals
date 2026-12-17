/* Lumis 2026 Wrapped: PDF download, print layout and copy credit.
   - Download button (header + last slide), shown once the report is unlocked.
     With LUMIS_LEADS.api set, POST {api}/pdf returns a copy stamped for this reader (see supabase/functions/lair/pdfstamp.ts).
     Without it, the button opens ?print=1, which lays the report out one slide per page and opens the print dialog.
   - ?print=1 lays out the report as 16:9 pages, each with the Lumis logo, credit line and a "see it move" link.
     ?print=1&build=1 does the same without the dialog; tools/build-pdf.js uses it to make the master PDF.
   - Copying more than a sentence adds a credit line with the link. */
(function () {
  var PUB = (document.querySelector('link[rel="canonical"]') || {}).href || location.href.split(/[?#]/)[0];
  var LOGO = '<svg viewBox="14 10 76 76" aria-hidden="true"><path d="M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z" fill="#1F4FE0"/><path d="M14 86 L14 66 L34 86 Z" fill="#FF5A3C"/></svg>';
  var DL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8m0 0L5 7m3 3 3-3M3 12.5h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CREDIT = "© 2026 Lumis Cognition · Share it with credit";

  /* ---- copy credit (screen and print) ---- */
  document.addEventListener("copy", function (e) {
    var sel = String(window.getSelection ? getSelection() : "");
    if (sel.trim().length < 60 || !e.clipboardData) return;
    e.clipboardData.setData("text/plain", sel + "\n\nSource: Lumis Cognition, 2026 Wrapped. " + PUB);
    e.preventDefault();
  });

  if (!window.LPRINT) { screenMode(); return; }
  printMode();

  /* ---------------- screen: the download button ---------------- */
  function screenMode() {
    var css = document.createElement("style");
    css.textContent = "body:not(.has-lead) .pdfb,body.gated .pdfb{display:none!important}.shr.pdfb span{white-space:nowrap}.pdfb[aria-busy=true]{opacity:.6;pointer-events:none}";
    document.head.appendChild(css);
    function addButtons() {
      var share = document.querySelector('.hd .ctl [data-share-open="header"]');
      if (share && !document.querySelector('[data-pdf="header"]')) {
        var b = document.createElement("button"); b.type = "button"; b.className = "shr pdfb"; b.setAttribute("data-pdf", "header");
        b.innerHTML = DL + "<span>PDF</span>"; b.title = "Download the PDF"; share.parentNode.insertBefore(b, share);
      }
      var end = document.querySelector("#end .endshare");
      if (end && !document.querySelector('[data-pdf="end"]')) {
        var p = document.createElement("p"); p.className = "endshare rv in"; p.style.marginTop = "10px";
        p.innerHTML = '<span>Want it offline?</span><button class="shr big pdfb" type="button" data-pdf="end">' + DL + "<span>Download the PDF</span></button>";
        end.parentNode.insertBefore(p, end.nextSibling);
      }
      document.querySelectorAll("[data-pdf]").forEach(function (b) { b.addEventListener("click", function () { getPdf(b); }); });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButtons); else addButtons();
    // the button is for readers who gave their details, not for ?unlock=1 links
    var check = function () { document.body.classList.toggle("has-lead", hasLead()); };
    check(); new MutationObserver(check).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  function hasLead() {
    var l = null; try { l = JSON.parse(localStorage.getItem("lumis_wrapped_lead") || "null"); } catch (e) {}
    return !!(l && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(l.email || "") && (l.first_name || "").trim() && (l.last_name || "").trim() && (l.business || "").trim());
  }

  async function getPdf(btn) {
    var from = btn.getAttribute("data-pdf");
    var lead = null; try { lead = JSON.parse(localStorage.getItem("lumis_wrapped_lead") || "null"); } catch (e) {}
    var api = ((window.LUMIS_LEADS || {}).api || "").replace(/\/$/, "");
    try { window.LT && LT.track("pdf", { from: from, mode: api && lead && lead.email ? "stamped" : "print" }); LT.flush(); } catch (e) {}
    if (api && lead && lead.email) {
      var label = btn.querySelector("span"), was = label.textContent;
      btn.setAttribute("aria-busy", "true"); label.textContent = "Preparing…";
      try {
        var r = await fetch(api + "/pdf", { method: "POST", headers: { "content-type": "text/plain" },
          body: JSON.stringify({ email: lead.email, first_name: lead.first_name || "", last_name: lead.last_name || "", business: lead.business || "",
            vid: window.LT ? LT.vid : "", sid: window.LT ? LT.sid : "", page: (window.LUMIS_LEADS || {}).page || "wrapped-2026" }) });
        if (r.ok && /pdf/.test(r.headers.get("content-type") || "")) {
          var blob = await r.blob(), a = document.createElement("a");
          a.href = URL.createObjectURL(blob); a.download = "Lumis-2026-Wrapped.pdf"; document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
          btn.removeAttribute("aria-busy"); label.textContent = was; return;
        }
      } catch (e) {}
      btn.removeAttribute("aria-busy"); label.textContent = was;
    }
    window.open(location.pathname + "?print=1", "_blank");
  }

  /* ---------------- print: one slide per 16:9 page ---------------- */
  function printMode() {
    var qs = new URLSearchParams(location.search), BUILD = qs.get("build") === "1";
    var W = 1280, H = 720, FOOT = 44, LW = 1440;
    var css = document.createElement("style");
    css.textContent = [
      "@page{size:" + W + "px " + H + "px;margin:0}",
      "html.print,html.print body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}",
      "html.print *{animation:none!important;transition:none!important;scroll-snap-type:none!important}",
      "html.print .rv,html.print .draw,html.print .pop,html.print .hx .up{opacity:1!important;transform:none!important;stroke-dashoffset:0!important}",
      "html.print .hx .bub{opacity:0}html.print .hx .tilt{transform:rotate(8deg)}html.print .hx .yA{opacity:0}html.print .hx .yB{opacity:1}html.print .hx .ring{opacity:.6}",
      "html.print .hd,html.print .rail,html.print .prog,html.print #ltShare,html.print #ltToast,html.print .endshare,html.print .pdfb,html.print [data-share-open]{display:none!important}",
      "html.print main{display:none}",
      "#book{width:" + W + "px;margin:0 auto}",
      ".pg{position:relative;width:" + W + "px;height:" + H + "px;overflow:hidden;break-after:page;page-break-after:always;display:flex;flex-direction:column}",
      ".pg:last-child{break-after:auto;page-break-after:auto}",
      ".pgb{flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;min-height:0}",
      ".pgz{width:" + LW + "px;flex:none}",
      ".pgz>section.s{min-height:0!important;padding:44px 80px 36px!important;overflow:visible!important;display:flex!important}",
      ".pgf{height:" + FOOT + "px;flex:none;display:flex;align-items:center;gap:14px;padding:0 28px;font:600 10.5px 'Hanken Grotesk',sans-serif;letter-spacing:.02em;border-top:1px solid currentColor}",
      ".pgf .lg{display:flex;align-items:center;gap:7px;font:800 12.5px 'Bricolage Grotesque',sans-serif;letter-spacing:-.01em;white-space:nowrap}",
      ".pgf .lg svg{width:18px;height:18px}.pgf .lg b{font-weight:800}.pgf .lg i{font-style:normal;font-weight:600;opacity:.7;margin-left:2px}",
      ".pgf .cr{flex:1;text-align:center;opacity:.75;white-space:nowrap}",
      ".pgf a{color:inherit;text-decoration:none;font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:9.5px;white-space:nowrap}",
      ".pgf .no{font:800 10px 'Bricolage Grotesque',sans-serif;letter-spacing:.12em;opacity:.7;white-space:nowrap}",
      ".pgf .qrs{width:34px;height:34px;flex:none}",
      "html.print .flip .in2{transform:none!important}html.print .flip .bc{display:none!important}",
      "html.print #essay .essay{max-width:none;column-count:2;column-gap:64px}html.print #essay .essay h3{break-after:avoid;margin-top:18px}html.print #essay .essay p{font-size:16px;line-height:1.55;break-inside:avoid}",
      ".pgmsg{padding:120px 80px;font:600 22px 'Hanken Grotesk',sans-serif;color:#0B1A2E}"
    ].join("\n");
    document.head.appendChild(css);

    function build() {
      var main = document.querySelector("main");
      if (document.body.classList.contains("gated") || (!BUILD && !hasLead())) {
        var m = document.createElement("div"); m.className = "pgmsg";
        m.innerHTML = "Add your name, business and email on the page to unlock the report, then download it from there.<br><a href=\"" + location.pathname + "\">Back to 2026 Wrapped →</a>";
        document.body.appendChild(m); window.PRINT_READY = true; return;
      }
      var skip = { gate: 1 };
      var secs = Array.prototype.filter.call(document.querySelectorAll("main > section.s"), function (s) { return !skip[s.id]; });
      var book = document.createElement("div"); book.id = "book"; document.body.appendChild(book);
      var pages = [];
      secs.forEach(function (s, i) {
        s.classList.add("in"); s.querySelectorAll(".rv,.pop").forEach(function (n) { n.classList.add("in"); });
        // forms do not work on paper: point to the page instead
        s.querySelectorAll("form").forEach(function (f) {
          var p = document.createElement("p"); p.className = "body"; p.style.margin = "8px 0 0";
          p.innerHTML = 'Fill this in on the live page: <a style="color:inherit;font-weight:700" href="' + PUB + "?src=pdf#" + s.id + '">' + PUB.replace(/^https?:\/\//, "") + "</a>";
          f.replaceWith(p);
        });
        var pg = document.createElement("div"); pg.className = "pg"; pg.setAttribute("data-id", s.id);
        var pb = document.createElement("div"); pb.className = "pgb";
        var pz = document.createElement("div"); pz.className = "pgz";
        pz.appendChild(s); pb.appendChild(pz); pg.appendChild(pb);
        var f = document.createElement("div"); f.className = "pgf";
        f.innerHTML = '<span class="lg">' + LOGO + "<b>Lumis Cognition</b><i>2026 Wrapped</i></span>" +
          '<span class="cr">' + CREDIT + " · " + PUB.replace(/^https?:\/\//, "").replace(/\/$/, "") + "</span>" +
          '<a href="' + PUB + "?utm_source=pdf&utm_medium=pdf#" + s.id + '">▶ See it move</a>' +
          '<span class="no">' + String(i + 1).padStart(2, "0") + " / " + secs.length + "</span>" +
          (BUILD ? '<span class="qrs"></span>' : "");
        pg.appendChild(f); book.appendChild(pg); pages.push(pg);
      });
      main.parentNode.insertBefore(book, main);
      var hooks = window.__onIn || {}; Object.keys(hooks).forEach(function (k) { try { hooks[k](); } catch (e) {} });
      return pages;
    }

    function fit(pages) {
      pages.forEach(function (pg) {
        var s = pg.querySelector("section.s"), pz = pg.querySelector(".pgz"), pb = pg.querySelector(".pgb");
        // theme the page and footer from the slide
        var cs = getComputedStyle(s); pg.style.background = cs.backgroundColor; pg.style.color = cs.color;
        if (!cs.backgroundColor || cs.backgroundColor === "rgba(0, 0, 0, 0)") pg.style.background = "#fff";
        pz.style.zoom = 1;
        var h = s.offsetHeight, avail = H - FOOT;
        var z = Math.min(W / LW, avail / h);
        pz.style.zoom = z;
      });
    }

    function manifest(pages) {
      return { url: PUB, w: W, h: H, pages: pages.map(function (pg, i) {
        var top = pg.getBoundingClientRect().top, left = pg.getBoundingClientRect().left;
        var q = pg.querySelector(".qrs"), qr = q ? q.getBoundingClientRect() : null, f = pg.querySelector(".pgf").getBoundingClientRect();
        return { id: pg.getAttribute("data-id"), fg: getComputedStyle(pg).color, bg: getComputedStyle(pg).backgroundColor,
          qr: qr ? { x: qr.left - left, y: qr.top - top, s: qr.width } : null,
          prep: { x: 28, y: f.top - top + f.height - 5 } };
      }) };
    }

    function go() {
      var pages = build(); if (!pages) return;
      var done = function () {
        fit(pages);
        requestAnimationFrame(function () {
          window.PRINT_MANIFEST = manifest(pages); window.PRINT_READY = true;
          if (!BUILD) setTimeout(function () { window.print(); }, 400);
        });
      };
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(done, 250); });
    }
    if (document.readyState === "complete") go(); else addEventListener("load", go);
  }
})();
