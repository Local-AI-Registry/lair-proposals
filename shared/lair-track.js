/* LAIR proposal layer: phone-code gate, read tracking, countdowns.
   Include on any proposal after a config block:
   <script>window.LAIR_PROPOSAL={slug:"usdp",company:"...",api:"https://<project>.supabase.co/functions/v1/lair",gate:true,posthogKey:"",deadlines:{offer:{at:"2027-01-31T23:59:00-08:00",text:"..."}},rep:{name:"Steve Lee"}}</script>
   <script src="../shared/lair-track.js" defer></script>
   With no api set, the gate and tracking stay off and countdowns use the config date.
   Deadlines are enforced by the server once api is set; the page only displays them. */
(() => {
  const C = window.LAIR_PROPOSAL || {};
  const API = (C.api || '').replace(/\/$/, '');
  const LIVE = !!API && !/[?&]lair_off=1/.test(location.search);
  const TEST = /[?&]lair_test=1/.test(location.search);
  const K = 'lair_' + (C.slug || 'p');
  const ls = {
    get(k) { try { return localStorage.getItem(k) } catch (e) { return null } },
    set(k, v) { try { localStorage.setItem(k, v) } catch (e) {} }
  };
  const rid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

  /* ---------- device and viewer ---------- */
  let device = ls.get('lair_device');
  const newDevice = !device;
  if (!device) { device = rid(); ls.set('lair_device', device) }
  let viewer = null;
  try { const v = JSON.parse(ls.get(K + '_viewer') || 'null'); if (v && v.exp > Date.now()) viewer = v } catch (e) {}
  const visitN = (+ls.get(K + '_visits') || 0) + 1;
  ls.set(K + '_visits', String(visitN));

  /* ---------- transport ---------- */
  const q = [];
  function ev(type, data) {
    if (!LIVE) return;
    q.push({ type, data: data || {}, t: new Date().toISOString() });
    if (q.length > 25) flush();
  }
  function flush(beacon) {
    if (!LIVE || !q.length || !viewer && C.gate) return;
    const body = JSON.stringify({ slug: C.slug, device, viewer: viewer && viewer.token, test: TEST, events: q.splice(0) });
    if (beacon && navigator.sendBeacon) { navigator.sendBeacon(API + '/events', new Blob([body], { type: 'text/plain' })); return }
    fetch(API + '/events', { method: 'POST', headers: { 'content-type': 'text/plain' }, body, keepalive: true }).catch(() => {});
  }
  setInterval(flush, 5000);
  addEventListener('pagehide', () => flush(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(true) });

  /* ---------- gate ---------- */
  const css = `
.lg{position:fixed;inset:0;z-index:50;background:rgba(244,241,234,.97);display:grid;place-items:center;padding:20px;font:16px/1.5 "Hanken Grotesk",system-ui,sans-serif;color:#46526A}
.lg form{width:100%;max-width:420px;background:#fff;border:1px solid rgba(11,26,46,.1);border-radius:22px;padding:28px 24px;box-shadow:0 8px 28px rgba(11,26,46,.1)}
.lg h2{font:400 30px/1.15 "Hanken Grotesk",system-ui,sans-serif;letter-spacing:-.02em;color:#0B1A2E;margin:0 0 8px;text-wrap:balance}
.lg h2 span{color:#8C94A3}.lg p{margin:0 0 18px;font-size:15.5px}
.lg label{display:block;font-size:13.5px;color:#0B1A2E;font-weight:600;margin:12px 0 6px}
.lg input[type=text],.lg input[type=tel]{width:100%;font:16px "Hanken Grotesk",system-ui,sans-serif;padding:12px 14px;border:1px solid rgba(11,26,46,.18);border-radius:12px;min-height:46px}
.lg .lgok{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;margin-top:14px;font-weight:400;color:#46526A}
.lg .lgok input{margin-top:3px;width:18px;height:18px;flex:none}
.lg button{margin-top:18px;width:100%;min-height:48px;border:0;border-radius:12px;background:#1F4FE0;color:#fff;font:700 15px "Bricolage Grotesque",system-ui,sans-serif;cursor:pointer}
.lg button:disabled{opacity:.6}.lg .er{color:#C2361A;font-size:14px;margin-top:10px;min-height:1em}
.lg small{display:block;margin-top:14px;font-size:12.5px;color:#8C94A3}`;
  function gate() {
    return new Promise(done => {
      const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      const w = document.createElement('div'); w.className = 'lg'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
      const consentText = 'OK to text me about this proposal.';
      w.innerHTML = `<form novalidate><h2><span>One quick step.</span> Then you're&nbsp;in.</h2>
<p>We'll text you a 6-digit code to open your&nbsp;proposal.</p>
<label for="lgn">Your name</label><input id="lgn" type="text" autocomplete="name" required>
<label for="lgp">Mobile number</label><input id="lgp" type="tel" autocomplete="tel" inputmode="tel" required>
<label class="lgok"><input id="lgc" type="checkbox"><span>${consentText}</span></label>
<button type="submit">Text me a code</button><div class="er" aria-live="polite"></div>
<small>Msg and data rates may apply. Reply STOP to opt&nbsp;out.</small></form>`;
      document.body.appendChild(w);
      const f = w.querySelector('form'), er = w.querySelector('.er'), btn = w.querySelector('button');
      let step = 1, phone = '', name = '', consent = false;
      f.addEventListener('submit', async e => {
        e.preventDefault(); er.textContent = ''; btn.disabled = true;
        try {
          if (step === 1) {
            name = w.querySelector('#lgn').value.trim(); phone = w.querySelector('#lgp').value.trim(); consent = w.querySelector('#lgc').checked;
            if (!name || phone.replace(/\D/g, '').length < 10) throw new Error('Please add your name and a 10-digit mobile number.');
            const r = await fetch(API + '/verify-start', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug: C.slug, phone }) });
            if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'We could not send a code. Try again in a minute.');
            step = 2;
            f.innerHTML = `<h2><span>Check your texts.</span> Enter the&nbsp;code.</h2><p>We sent a 6-digit code to ${phone.replace(/[<>&"']/g, '')}.</p>
<label for="lgk">Code</label><input id="lgk" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required>
<button type="submit">Open the proposal</button><div class="er" aria-live="polite"></div>`;
            f.querySelector('#lgk').focus();
          } else {
            const code = f.querySelector('#lgk').value.trim();
            const r = await fetch(API + '/verify-check', { method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ slug: C.slug, phone, code, name, device, consent, consentText, test: TEST }) });
            const j = await r.json().catch(() => ({}));
            if (!r.ok || !j.token) throw new Error(j.error || 'That code did not work. Check it and try again.');
            viewer = { token: j.token, exp: Date.now() + 30 * 864e5 };
            ls.set(K + '_viewer', JSON.stringify(viewer));
            w.remove(); done();
          }
        } catch (x) { (f.querySelector('.er') || er).textContent = x.message }
        btn.disabled = false; const b2 = f.querySelector('button'); if (b2) b2.disabled = false;
      });
      w.querySelector('#lgn').focus();
    });
  }

  /* ---------- countdowns (server time wins) ---------- */
  async function countdowns() {
    const els = document.querySelectorAll('[data-countdown]');
    if (!els.length) return;
    let dl = C.deadlines || {}, skew = 0;
    if (LIVE) {
      try {
        const r = await fetch(API + '/proposal?slug=' + encodeURIComponent(C.slug));
        if (r.ok) { const j = await r.json(); if (j.deadlines) dl = j.deadlines; if (j.now) skew = Date.parse(j.now) - Date.now() }
      } catch (e) {}
    }
    const pad = n => String(n).padStart(2, '0');
    const tick = () => els.forEach(el => {
      const d = dl[el.dataset.countdown]; if (!d) { el.hidden = true; return }
      const ms = Date.parse(d.at) - (Date.now() + skew);
      if (ms <= 0 || d.expired) {
        el.classList.add('done');
        el.innerHTML = `<p class="cdl">This offer has ended.</p><p class="cdx">Talk to ${(C.rep && C.rep.name || 'us').replace(/[<>&"']/g, '')} about current&nbsp;options.</p>`;
        return;
      }
      const s = Math.floor(ms / 1000), dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60);
      const set = (u, v) => { const b = el.querySelector('[data-u="' + u + '"]'); if (b) b.textContent = v };
      set('d', dd); set('h', pad(hh)); set('m', pad(mm));
    });
    tick(); setInterval(tick, 20000);
  }

  /* ---------- tracking ---------- */
  function track() {
    const ua = navigator.userAgent;
    const os = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : 'Other';
    const browser = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : /Firefox/.test(ua) ? 'Firefox' : 'Other';
    const kind = matchMedia('(pointer:coarse)').matches && innerWidth < 820 ? 'phone' : 'desktop';
    ev('page_open', { device: kind, os, browser, screen: screen.width + 'x' + screen.height, referrer: document.referrer.slice(0, 300), visit: visitN });
    if (visitN > 1) ev('return_visit', { visit: visitN });
    if (newDevice) ev('new_device', { device: kind, os });

    // active time: visible and interacted in the last 30 s
    let last = Date.now();
    ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart'].forEach(t => addEventListener(t, () => { last = Date.now() }, { passive: true }));
    setInterval(() => {
      const active = !document.hidden && Date.now() - last < 30000;
      ev('heartbeat', { active, sec: active ? 15 : 0, section: current });
    }, 15000);

    // section time at >= 50% on screen
    const secs = [...document.querySelectorAll('[data-section]')];
    const on = new Map(); let current = secs[0] ? secs[0].dataset.section : '';
    const io = new IntersectionObserver(es => es.forEach(e => {
      const id = e.target.dataset.section;
      if (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= innerHeight * 0.5) { if (!on.has(id)) on.set(id, Date.now()); current = id }
      else if (on.has(id)) { const ms = Date.now() - on.get(id); on.delete(id); if (ms > 800) ev('section_view', { section: id, ms }) }
    }), { threshold: [0, 0.25, 0.5, 0.75, 1] });
    secs.forEach(s => io.observe(s));
    addEventListener('pagehide', () => on.forEach((t, id) => ev('section_view', { section: id, ms: Date.now() - t })));

    // scroll depth, speed per section, scroll-backs
    let maxD = 0, lastY = scrollY, lastT = Date.now(), sent = 0;
    addEventListener('scroll', () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      const d = h > 0 ? Math.round(scrollY / h * 100) : 100;
      if (d > maxD) { maxD = d; if (maxD - sent >= 10) { sent = maxD; ev('scroll', { depth: maxD }) } }
      const now = Date.now(), dy = scrollY - lastY, dt = now - lastT;
      if (dt > 400) {
        const speed = Math.abs(dy) / dt * 1000;
        if (dy < -innerHeight * 0.8) ev('scroll_back', { to: current, px: -dy });
        if (speed > 2500) ev('skim', { section: current, pxs: Math.round(speed) });
        lastY = scrollY; lastT = now;
      }
    }, { passive: true });

    // copies and clicks
    document.addEventListener('copy', () => {
      const t = String(getSelection() || '').slice(0, 500);
      if (t) ev('copy', { text: t, section: current });
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('a,button,summary,[data-cta]'); if (!a) return;
      ev('click', { label: (a.dataset.cta || a.textContent || '').trim().slice(0, 120), href: a.getAttribute('href') || '', section: current });
    });

    // PostHog session replay, inputs masked
    if (C.posthogKey) {
      const s = document.createElement('script'); s.async = true; s.src = 'https://us-assets.i.posthog.com/static/array.js';
      s.onload = () => {
        if (!window.posthog) return;
        posthog.init(C.posthogKey, { api_host: 'https://us.i.posthog.com', session_recording: { maskAllInputs: true }, persistence: 'localStorage' });
        posthog.identify(viewer ? 'v:' + viewer.token.slice(0, 12) : 'd:' + device);
        posthog.register({ proposal: C.slug, device_id: device });
      };
      document.head.appendChild(s);
    }
  }

  async function start() {
    countdowns();
    if (!LIVE) return;
    if (C.gate && !viewer) await gate();
    track();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
