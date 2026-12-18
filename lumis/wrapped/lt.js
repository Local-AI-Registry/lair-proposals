/* Lumis page analytics (Wrapped). Sends small batches to `${api}/wt`.
   Measures: visits, time (total and active), furthest slide, time per slide, clicks, tab-aways,
   possible screenshots (desktop key combos only), copies, gate/partner sign-ups and shares.
   Config: window.LUMIS_LEADS = {api:"https://<project>.supabase.co/functions/v1/lair", page:"wrapped-2026"}.
   With no api it keeps working locally and sends nothing. Window.LT is the public handle. */
(function () {
  "use strict";
  if (window.LPRINT) return;                 // print layout: no analytics
  var cfg = function () { return window.LUMIS_LEADS || {}; };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var rid = function () { return (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)); };
  var vid = store.get("lumis_vid"); if (!vid) { vid = rid(); store.set("lumis_vid", vid); }
  var sid = rid();
  var t0 = Date.now();
  var now = function () { return Date.now() - t0; };
  var qs = new URLSearchParams(location.search);
  var q = [], sent = 0, flushing = false;
  var lead = null; try { lead = JSON.parse(store.get("lumis_wrapped_lead") || "null"); } catch (e) {}

  function meta() {
    var utm = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (k) { if (qs.get(k)) utm[k] = qs.get(k); });
    return {
      url: location.href.split("#")[0], referrer: document.referrer || "", utm: utm,
      ref_by: qs.get("ref") || "", ua: navigator.userAgent, lang: navigator.language || "",
      tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || ""),
      screen: screen.width + "x" + screen.height, vp: innerWidth + "x" + innerHeight,
      touch: ("ontouchstart" in window) || navigator.maxTouchPoints > 0
    };
  }
  function track(type, data) {
    q.push({ t: type, ms: now(), d: data || {} });
    if (q.length >= 40) flush();
  }
  function payload(batch) {
    var b = { vid: vid, sid: sid, page: cfg().page || "page", seq: sent, events: batch };
    if (sent === 0) b.meta = meta();
    if (lead && lead.email) b.who = { email: lead.email, first_name: lead.first_name || "", last_name: lead.last_name || "", business: lead.business || "" };
    return JSON.stringify(b);
  }
  function flush(beacon) {
    var api = (cfg().api || "").replace(/\/$/, "");
    if (!q.length || flushing) return;
    var batch = q.splice(0, q.length), body = payload(batch);
    sent++;
    if (window.LT_SINK) { try { window.LT_SINK(JSON.parse(body)); } catch (e) {} }
    if (!api) return;
    if (beacon && navigator.sendBeacon) {
      if (navigator.sendBeacon(api + "/wt", new Blob([body], { type: "text/plain" }))) return;
    }
    flushing = true;
    fetch(api + "/wt", { method: "POST", headers: { "content-type": "text/plain" }, body: body, keepalive: true })
      .catch(function () { q = batch.concat(q); sent--; })
      .then(function () { flushing = false; });
  }

  /* ---- time: total, active, tab-aways ---- */
  var lastInput = Date.now(), active = 0, lastTick = Date.now(), awayAt = 0, blurAt = 0;
  ["pointerdown", "keydown", "wheel", "touchstart", "scroll", "mousemove"].forEach(function (e) {
    addEventListener(e, function () { lastInput = Date.now(); }, { passive: true, capture: true });
  });
  function tick() {
    var t = Date.now();
    if (document.visibilityState === "visible" && t - lastInput < 30000) active += t - lastTick;
    lastTick = t;
  }
  setInterval(function () { tick(); if (active > 0) { track("tick", { active: active }); active = 0; } flush(); }, 15000);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      tick(); if (active > 0) { track("tick", { active: active }); active = 0; }
      awayAt = Date.now(); track("away", { slide: curSlide });
      flush(true);
    } else if (awayAt) {
      track("back", { away_ms: Date.now() - awayAt }); awayAt = 0; lastTick = Date.now(); lastInput = Date.now();
    }
  });
  // switching to another app or window without hiding the tab
  addEventListener("blur", function () { var at = Date.now(); setTimeout(function () { if (document.visibilityState === "visible" && !document.hasFocus()) { blurAt = at; track("blur", { slide: curSlide }); } }, 400); });
  addEventListener("focus", function () { if (blurAt) { track("focus", { away_ms: Date.now() - blurAt }); blurAt = 0; } });

  /* ---- slides: furthest reached and time on each ---- */
  var curSlide = "", enterAt = 0, maxIdx = -1, slides = [];
  function leaveSlide() {
    if (curSlide && enterAt) { var ms = Date.now() - enterAt; if (ms >= 700) track("sec", { id: curSlide, ms: ms }); }
  }
  function watchSlides() {
    slides = Array.prototype.slice.call(document.querySelectorAll("main > section.s[id]"));
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting || en.intersectionRatio < 0.5) return;
        var id = en.target.id; if (id === curSlide) return;
        leaveSlide(); curSlide = id; enterAt = Date.now();
        var i = slides.indexOf(en.target);
        if (i > maxIdx) { maxIdx = i; track("reach", { id: id, i: i, of: slides.length }); }
        if (id === "gate" && document.body.classList.contains("gated")) track("gate_view", {});
      });
    }, { threshold: [0.5] });
    slides.forEach(function (s) { io.observe(s); });
  }

  /* ---- clicks ---- */
  function label(el) {
    var t = el.getAttribute("data-track") || el.getAttribute("aria-label") || (el.innerText || el.value || "").trim() || el.getAttribute("title") || el.tagName.toLowerCase();
    return t.replace(/\s+/g, " ").slice(0, 70);
  }
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest && ev.target.closest("a,button,summary,[data-track],.rcard,.card,svg,canvas,input,select,label");
    if (el && (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "LABEL")) return; // typing is not a click we report
    var sec = ev.target.closest && ev.target.closest("main > section.s");
    var d = { slide: sec ? sec.id : curSlide, x: Math.round(ev.clientX / innerWidth * 100), y: Math.round(ev.clientY / innerHeight * 100) };
    if (el) {
      d.label = label(el); d.kind = el.tagName.toLowerCase();
      if (el.href) d.href = el.getAttribute("href");
      if (el.id) d.el = el.id;
    } else { d.label = "(empty space)"; d.kind = "none"; }
    track("click", d);
  }, true);

  /* ---- copies and possible screenshots ---- */
  document.addEventListener("copy", function () {
    var s = String(window.getSelection ? window.getSelection() : "").trim();
    track("copy", { text: s.slice(0, 140), slide: curSlide });
  });
  var shotGuard = 0;
  function shot(how) { if (Date.now() - shotGuard < 1500) return; shotGuard = Date.now(); track("shot", { how: how, slide: curSlide }); flush(); }
  var metaShift = 0;
  addEventListener("keyup", function (e) { if (e.key === "PrintScreen") shot("print-screen"); }, true);
  addEventListener("keydown", function (e) {
    if (e.key === "PrintScreen") return shot("print-screen");
    var k = (e.key || "").toLowerCase();
    if (e.metaKey && e.shiftKey && (k === "3" || k === "4" || k === "5" || e.code === "Digit3" || e.code === "Digit4" || e.code === "Digit5")) return shot("mac-shortcut");
    if (e.metaKey && e.shiftKey && (k === "s" || e.code === "KeyS")) return shot("windows-snip");
    if (e.metaKey && e.shiftKey) metaShift = Date.now();
  }, true);
  // On Mac the OS often swallows Cmd+Shift+3/4 before the page sees the digit; Cmd+Shift then a blur is a strong hint.
  addEventListener("blur", function () { if (metaShift && Date.now() - metaShift < 1200) { shot("mac-shortcut-likely"); metaShift = 0; } });

  /* ---- sharing ---- */
  var SHARE = {
    linkedin: function (u) { return "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(u); },
    x: function (u, t) { return "https://twitter.com/intent/tweet?text=" + encodeURIComponent(t) + "&url=" + encodeURIComponent(u); },
    facebook: function (u) { return "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(u); },
    whatsapp: function (u, t) { return "https://wa.me/?text=" + encodeURIComponent(t + " " + u); },
    email: function (u, t) { return "mailto:?subject=" + encodeURIComponent(t) + "&body=" + encodeURIComponent(t + "\n\n" + u); }
  };
  var CAN = function (id) { return !!id && (window.LUMIS_SHARE_SLIDES || []).indexOf(id) >= 0; };
  function shareUrl(ch, slide) {
    var base = location.href.split("#")[0].split("?")[0].replace(/index\.html$/, "");
    var u = new URL(slide ? "s/" + slide + "/" : "", base);
    u.searchParams.set("utm_source", ch); u.searchParams.set("utm_medium", "share"); u.searchParams.set("ref", vid);
    if (slide) u.searchParams.set("utm_content", slide);
    return u.toString();
  }
  function slideTitle(id) {
    var h = document.querySelector("#" + id + " .mega");
    return (h ? h.textContent.replace(/\s+/g, " ").trim() + " " : "") + "(Lumis 2026 Wrapped)";
  }
  var TITLE = "Lumis 2026 Wrapped: the World Cup map was a Botox map, and 8 more things search told us this year";
  function doShare(ch, src, slide) {
    var u = shareUrl(ch, slide), T = slide ? slideTitle(slide) : TITLE;
    track("share", { ch: ch, from: src || "", slide: slide || "" }); flush();
    if (ch === "copy") {
      var ok = function () { toast("Link copied"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { prompt("Copy this link", u); });
      else prompt("Copy this link", u);
      return;
    }
    if (ch === "native") {
      if (navigator.share) navigator.share({ title: "Lumis 2026 Wrapped", text: T, url: u }).then(function () { track("share_done", { ch: "native" }); }, function () { track("share_cancel", { ch: "native" }); });
      return;
    }
    var href = SHARE[ch](u, T);
    if (ch === "email") location.href = href; else window.open(href, "_blank", "noopener,width=640,height=640");
  }
  function toast(msg) {
    var t = document.getElementById("ltToast");
    if (!t) { t = document.createElement("div"); t.id = "ltToast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.className = "on"; clearTimeout(t._h); t._h = setTimeout(function () { t.className = ""; }, 1800);
  }
  function shareMenu() {
    var m = document.createElement("div"); m.id = "ltShare"; m.setAttribute("role", "dialog"); m.setAttribute("aria-label", "Share this report"); m.hidden = true;
    var items = [["linkedin", "LinkedIn"], ["x", "X"], ["facebook", "Facebook"], ["whatsapp", "WhatsApp"], ["email", "Email"], ["copy", "Copy link"]];
    if (navigator.share) items.unshift(["native", "Share…"]);
    m.innerHTML = '<div class="lt-sc" role="group" aria-label="What to share"><button type="button" data-sc="slide">This slide</button><button type="button" data-sc="all">Full report</button></div><p class="lt-h">Share 2026 Wrapped</p>' + items.map(function (i) { return '<button type="button" data-ch="' + i[0] + '">' + i[1] + "</button>"; }).join("");
    document.body.appendChild(m);
    function scope(s) { m._scope = s; m.querySelectorAll("[data-sc]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-sc") === s); });
      m.querySelector(".lt-h").textContent = s === "slide" ? "Share this slide" : "Share 2026 Wrapped"; }
    m.addEventListener("click", function (e) {
      var sc = e.target.closest("button[data-sc]"); if (sc) { scope(sc.getAttribute("data-sc")); return; }
      var b = e.target.closest("button[data-ch]"); if (!b) return; doShare(b.getAttribute("data-ch"), m._from, m._scope === "slide" ? m._slide : ""); close(); });
    function close() { m.hidden = true; document.querySelectorAll("[data-share-open]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); }); }
    document.addEventListener("click", function (e) { if (!m.hidden && !m.contains(e.target) && !e.target.closest("[data-share-open]")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !m.hidden) close(); });
    document.querySelectorAll("[data-share-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        var open = m.hidden; close(); if (!open) return;
        m._from = b.getAttribute("data-share-open"); m.hidden = false; b.setAttribute("aria-expanded", "true");
        var sec = b.closest("main > section.s[id]"); m._slide = sec ? sec.id : curSlide;
        var can = CAN(m._slide); m.querySelector(".lt-sc").style.display = can ? "" : "none";
        scope(can && (sec || m._from === "header") ? "slide" : "all");
        var r = b.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
        var left = Math.min(Math.max(8, r.right - w), innerWidth - w - 8);
        var top = r.bottom + 8 + h > innerHeight ? Math.max(8, r.top - h - 8) : r.bottom + 8;
        m.style.left = left + "px"; m.style.top = top + "px";
        track("share_open", { from: m._from }); var f = m.querySelector("button"); f && f.focus();
      });
    });
  }

  /* ---- sign-ups (called by the gate script) ---- */
  function signup(kind, d) {
    if (kind !== "partner") lead = { email: d.email, first_name: d.first_name, last_name: d.last_name, business: d.business };
    track(kind === "partner" ? "partner" : "unlock", { email: d.email, first_name: d.first_name || "", last_name: d.last_name || "", business: d.business || "", who: d.who || "", volume: d.volume || "" });
    flush();
  }

  addEventListener("pagehide", function () { leaveSlide(); tick(); if (active > 0) track("tick", { active: active }); active = 0; track("leave", { max: maxIdx, of: slides.length }); flush(true); });

  track("open", { unlocked: !document.body.classList.contains("gated"), returning: !!store.get("lumis_seen") });
  store.set("lumis_seen", "1");
  var ready = function () { watchSlides(); shareMenu(); setTimeout(flush, 1500); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();

  window.LT = { track: track, flush: flush, signup: signup, share: doShare, vid: vid, sid: sid };
})();
