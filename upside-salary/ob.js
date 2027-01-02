/* Onboarding: personal link, personalization and reading analytics.
   A recruit arrives with ?t=<token>. The token is kept on the device and carried on every internal link.
   Without a token (team preview) nothing is tracked. */
(function () {
  // A one-off agreement negotiated with this person: it replaces the standard text on their own agreement page only.
  function oneOff(a) {
    var art = document.querySelector('article.agr'); if (!art || !a.body) return;
    function swap(from, to, html) {
      if (!from) return; var n = from.nextSibling;
      while (n && n !== to) { var x = n.nextSibling; n.remove(); n = x; }
      from.insertAdjacentHTML('afterend', html);
    }
    var ags = art.querySelector('.ags'), sign = art.querySelector('#sign'), heads = art.querySelectorAll('h2.agt'), foot = art.querySelector('.lfoot');
    if (ags) ags.textContent = a.party || ags.textContent;
    swap(ags, sign, a.body);
    if (heads[1]) swap(heads[1], foot, (a.schedule || '') + (a.ack ? '<h2 class="agt" style="margin-top:44px">' + (a.ack_title || 'Key Person Acknowledgment') + '</h2>' + a.ack : ''));
    var me = art.querySelector('.sgme'); if (me && a.party) { var h = me.querySelector('.sgh'); if (h && !me.querySelector('.sgo')) h.insertAdjacentHTML('afterend', '<span class="sgo"></span>'); me.querySelector('.sgo').textContent = a.party + (a.signer_title ? ', by its ' + a.signer_title : ''); }
    var c = document.getElementById('sgconsenttext'); if (c && a.consent) c.textContent = a.consent;
    window.OB_AGR_VERSION = a.version || '';
  }

  var API = 'https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/';
  var root = document.documentElement;
  var page = root.getAttribute('data-ob-page') || 'hub';
  var base = root.getAttribute('data-ob-base') || '../';
  var q = new URLSearchParams(location.search);
  var t = q.get('t');
  // Team preview (?pv=1 from the console): show exactly what they see, but track nothing and keep it off this device's saved link.
  var pv = q.get('pv') === '1';
  // Stay in preview while clicking around, even when the link carries the token: same token as the preview started with = still a preview.
  try { if (!pv && sessionStorage.getItem('ob_pv') === '1' && (!t || t === sessionStorage.getItem('ob_pvt'))) pv = true; } catch (e) {}
  try {
    if (pv) { if (t) sessionStorage.setItem('ob_pvt', t); else t = sessionStorage.getItem('ob_pvt'); sessionStorage.setItem('ob_pv', '1'); }
    else if (t) {
      // An old personal link opened on a device that's already signed in with Google keeps the Google session.
      var keep = localStorage.getItem('ob_t');
      if (keep && keep.indexOf('rs.') === 0 && t.indexOf('rs.') !== 0) t = keep; else localStorage.setItem('ob_t', t);
      sessionStorage.removeItem('ob_pv');
    } else t = localStorage.getItem('ob_t');
  } catch (e) {}
  if (q.get('team') === '1') { try { localStorage.removeItem('ob_t'); } catch (e) {} t = null; }
  var OB = window.OB = { t: t, page: page, api: API, me: null, preview: pv };
  var ready = [];
  OB.onMe = function (fn) { if (OB.me) fn(OB.me); else ready.push(fn); };

  function carry() {
    if (!t) return;
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!h || /^(https?:|mailto:|tel:|sms:|#|javascript:)/i.test(h) || h.indexOf('t=') > -1) return;
      var hash = ''; var i = h.indexOf('#'); if (i > -1) { hash = h.slice(i); h = h.slice(0, i); }
      a.setAttribute('href', h + (h.indexOf('?') > -1 ? '&' : '?') + 't=' + encodeURIComponent(t) + (pv ? '&pv=1' : '') + hash);
    });
  }
  function fill(me) {
    document.body.classList.add('ob-in', me.emp_type === 'W-2' ? 'ob-w2' : 'ob-1099');
    if (me.signed) document.body.classList.add('ob-signed');
    document.body.classList.remove('ob-wait');
    // Remember the state so the next page paints the right view instantly (no flash of the old one).
    if (!pv) try {
      localStorage.setItem('ob_state', JSON.stringify({ t: t, signed: !!me.signed, w2: me.emp_type === 'W-2' }));
      var lite = JSON.parse(JSON.stringify(me)); if (lite.signed) delete lite.signed.sig_png;
      localStorage.setItem('ob_me', JSON.stringify({ t: t, me: lite }));
    } catch (e) {}
    document.querySelectorAll('[data-backlbl]').forEach(function (el) { el.textContent = me.signed ? 'Your dashboard' : 'Your package'; });
    // Rep dashboard: Zara's number and the earnings calculator.
    if (me.marcus_phone) {
      var d = String(me.marcus_phone).replace(/\D/g, '').slice(-10), f = d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : me.marcus_phone;
      document.querySelectorAll('[data-ob-marcus-fmt]').forEach(function (el) { el.textContent = f; });
      document.querySelectorAll('[data-ob-marcus-sms]').forEach(function (el) { el.href = 'sms:+1' + d; });
    }
    var dcn = document.getElementById('dcn');
    if (dcn && window.OBTerms) {
      var tt = OBTerms.clean(me.terms || {}), rate = OBTerms.total(tt), intro = tt.pct_intro > rate ? tt.pct_intro : 0, im = intro ? Math.min(12, tt.intro_months || 0) : 0;
      var money = function (v) { return '$' + Math.round(v).toLocaleString('en-US'); };
      var calc = function () { var n = +dcn.value; document.getElementById('dcnv').textContent = n; var m = n * 5000 * rate / 100; document.getElementById('dcm').textContent = money(m); document.getElementById('dcy').textContent = money(n * 5000 * (intro * im + rate * (12 - im)) / 100 + n * (tt.bonus_solo || 0)); };
      dcn.addEventListener('input', calc); calc();
    }
    // Sticky "Sign your agreement" pill on every page until they sign (not on the agreement page itself).
    if (!me.signed && me.emp_type !== 'W-2' && page !== 'agreement' && !document.querySelector('.obstick')) {
      var a = document.createElement('a'); a.className = 'obstick'; a.href = base + 'agreement/#sign';
      a.innerHTML = '<span><b>Ready? Sign your agreement</b><em>Your title and pay are already filled in</em></span><i>&#8594;</i>';
      a.addEventListener('click', function () { ev('click', { text: 'Sticky: Sign your agreement', sec: 'sticky' }); });
      document.body.appendChild(a); document.body.classList.add('ob-stick');
      var fin = document.querySelector('.obfinal');
      if (fin && window.IntersectionObserver) new IntersectionObserver(function (es) { a.classList.toggle('hide', es[0].isIntersecting); }).observe(fin);
    }
    if (window.OBTerms) OBTerms.apply(me.terms || {});
    if (me.agreement) oneOff(me.agreement);
    document.querySelectorAll('[data-ob]').forEach(function (el) {
      var k = el.getAttribute('data-ob'); var v = k === 'first' ? me.first_name : k === 'name' ? me.name : k === 'role' ? me.role : k === 'by' ? (me.invited_by || 'The team') : '';
      if (v) el.textContent = v;
    });
    var seen = {}; try { seen = JSON.parse(localStorage.getItem('ob_seen') || '{}'); } catch (e) {}
    Object.keys(me.opened || {}).forEach(function (k) { seen[k] = 1; });
    seen[page] = 1;
    try { localStorage.setItem('ob_seen', JSON.stringify(seen)); } catch (e) {}
    OB.seen = seen;
    var keys = document.querySelectorAll('[data-ob-key]'); var done = 0, total = 0;
    keys.forEach(function (el) { if (el.hasAttribute('data-ob-count')) { total++; if (seen[el.getAttribute('data-ob-key')]) done++; } if (seen[el.getAttribute('data-ob-key')]) el.classList.add('done'); });
    document.querySelectorAll('[data-ob-progress]').forEach(function (el) { el.textContent = done + ' of ' + total; });
    document.querySelectorAll('[data-ob-bar]').forEach(function (el) { el.style.width = (total ? Math.round(done / total * 100) : 0) + '%'; });
  }

  /* ---------- tracker ---------- */
  var sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
  var buf = [], last = Date.now();
  function ev(type, d, ms) { if (!t || pv) return; buf.push({ t: type, p: page, d: d || {}, ms: ms || 0 }); if (buf.length > 40) flush(); }
  function flush(beacon) {
    if (!t || pv || !buf.length) return;
    var me9 = ''; try { me9 = localStorage.getItem('ob_sess') || localStorage.getItem('zara_badge') || ''; } catch (e) {}   // signed in to the team console? Then this is us looking, not them
    var body = JSON.stringify({ t: t, sid: sid, s: me9, page: page, events: buf.splice(0, buf.length) });
    try {
      if (beacon && navigator.sendBeacon) navigator.sendBeacon(API + 'ob-ev', new Blob([body], { type: 'text/plain' }));
      else fetch(API + 'ob-ev', { method: 'POST', body: body, keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(function () {});
    } catch (e) {}
  }
  function secName(el) {
    var s = el && el.closest ? el.closest('section') : null; if (!s) return '';
    var e = s.querySelector('.eye, h2, h1'); return (s.id || '') + (e ? ':' + e.textContent.trim().slice(0, 50) : '');
  }
  function current() {
    var y = innerHeight * 0.4, best = '';
    document.querySelectorAll('main section').forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) best = secName(s.firstElementChild || s); });
    return best;
  }
  function start() {
    if (!t) return;
    ev('open', { ref: document.referrer.slice(0, 200), vp: innerWidth + 'x' + innerHeight, screen: screen.width + 'x' + screen.height, touch: 'ontouchstart' in window, tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || ''), hash: location.hash });
    flush();
    var activeAt = Date.now();
    ['scroll', 'mousemove', 'keydown', 'touchstart'].forEach(function (k) { addEventListener(k, function () { activeAt = Date.now(); }, { passive: true }); });
    setInterval(function () {
      if (document.visibilityState !== 'visible') return;
      ev('tick', { sec: current(), tab: OB.tab || '', idle: Date.now() - activeAt > 30000 }, 5000);
    }, 5000);
    setInterval(function () { flush(); }, 10000);
    var marks = [25, 50, 75, 90, 100], hit = {};
    addEventListener('scroll', function () {
      var h = document.documentElement.scrollHeight - innerHeight; if (h <= 0) return;
      var pct = Math.round(scrollY / h * 100);
      marks.forEach(function (m) { if (pct >= m && !hit[m]) { hit[m] = 1; ev('depth', { pct: m, sec: current() }); } });
    }, { passive: true });
    var seenSec = {};
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var n = secName(e.target.firstElementChild || e.target); if (n && !seenSec[n]) { seenSec[n] = 1; ev('sec', { name: n }); } } }); }, { threshold: 0.35 });
      document.querySelectorAll('main section').forEach(function (s) { io.observe(s); });
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a,button,summary,input[type=checkbox],select,.hc,.obj,.conv'); if (!a) return;
      var d = { text: (a.innerText || a.value || '').trim().replace(/\s+/g, ' ').slice(0, 80), href: a.getAttribute && (a.getAttribute('href') || '').replace(/[?&]t=[^&#]*/, '').slice(0, 160), sec: secName(a) };
      ev('click', d);
      var key = a.getAttribute && a.getAttribute('data-ob-key');
      if (key && /^https?:/.test(a.getAttribute('href') || '')) { ev('outlink', { key: key, href: d.href }); flush(true); try { var s = JSON.parse(localStorage.getItem('ob_seen') || '{}'); s[key] = 1; localStorage.setItem('ob_seen', JSON.stringify(s)); a.classList.add('done'); } catch (x) {} }
    }, true);
    document.addEventListener('copy', function () { var s = String(getSelection() || '').trim(); ev('copy', { text: s.slice(0, 300), sec: current() }); });
    var selT; document.addEventListener('selectionchange', function () {
      clearTimeout(selT); selT = setTimeout(function () { var s = String(getSelection() || '').trim(); if (s.length >= 12) ev('select', { text: s.slice(0, 300), sec: current() }); }, 1200);
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { ev('away', { sec: current() }); flush(true); } else ev('back', { sec: current() }); });
    addEventListener('blur', function () { ev('blur', { sec: current() }); });
    addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if (k === 'printscreen' || (e.metaKey && e.shiftKey && /^[345]$/.test(k)) || (e.metaKey && e.shiftKey && (k === '#' || k === '$' || k === '%')) || (e.ctrlKey && e.shiftKey && k === 's') || (e.key === 'S' && e.shiftKey && e.metaKey)) ev('shot', { keys: (e.metaKey ? 'cmd+' : '') + (e.ctrlKey ? 'ctrl+' : '') + (e.shiftKey ? 'shift+' : '') + k, sec: current() });
      if ((e.metaKey || e.ctrlKey) && k === 'p') ev('print', { sec: current() });
    });
    addEventListener('beforeprint', function () { ev('print', { sec: current() }); });
    document.addEventListener('contextmenu', function (e) { ev('menu', { tag: e.target.tagName, sec: secName(e.target) }); });
    addEventListener('pagehide', function () { ev('leave', { sec: current(), stay_ms: Date.now() - last }); flush(true); });
  }
  OB.track = ev; OB.flush = flush;

  /* Google sign-in for reps. OB.googleButton(el, cb) draws the button; cb gets the server's answer ({t} or {error}). */
  var gsiP = null;
  function gsi() {
    return gsiP || (gsiP = fetch(API + 'ob-config').then(function (r) { return r.json(); }).then(function (c) {
      if (!c.google_client_id) throw new Error('Google sign-in isn\u2019t available right now.');
      return new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = function () { ok(c.google_client_id); }; sc.onerror = function () { no(new Error('Couldn\u2019t load Google sign-in.')); }; document.head.appendChild(sc); });
    }));
  }
  OB.googleButton = function (el, cb) {
    gsi().then(function (id) {
      google.accounts.id.initialize({ client_id: id, ux_mode: 'popup', callback: function (r) {
        fetch(API + 'ob-rep-auth', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ credential: r.credential, t: t && !pv ? t : '' }) })
          .then(function (x) { return x.json(); }).then(cb).catch(function () { cb({ error: 'Couldn\u2019t reach the server. Try again.' }); });
      } });
      google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', width: 280 });
    }).catch(function (e) { cb({ error: e.message }); });
  };
  OB.signedIn = function (j) {   // keep the Google session on this device and reopen the hub without the old link in the address
    try { localStorage.setItem('ob_t', j.t); localStorage.removeItem('ob_me'); localStorage.removeItem('ob_state'); } catch (e) {}
    location.href = location.pathname.replace(/[^/]*$/, '') + location.hash;
  };
  function signInScreen(locked, full) {
    if (pv || q.get('team') === '1' || document.getElementById('obsign')) return;
    var st = document.createElement('style');
    st.textContent = '.obsign{position:fixed;inset:0;z-index:9000;background:rgba(244,245,247,.97);display:grid;place-items:center;padding:20px}.obsign.bar{inset:auto 12px 12px auto;background:none;padding:0;display:block}' +
      '.obsbox{background:#fff;border:1px solid #E3E7EE;border-radius:20px;box-shadow:0 12px 40px rgba(11,26,46,.12);padding:28px 26px;max-width:380px;text-align:center;font:15px/1.45 Hanken Grotesk,Arial,sans-serif;color:#1B2433}' +
      '.obsbox h2{font-size:22px;margin:0 0 8px}.obsbox p{margin:0 0 16px;color:#5B6576}.obsbox .obg{display:flex;justify-content:center;min-height:44px}.obsbox .oberr{color:#C2410C;margin:12px 0 0;min-height:1em}.obsbox small{display:block;color:#8A93A3;margin-top:14px}' +
      '.obsign.bar .obsbox{padding:14px 16px;max-width:320px;text-align:left}.obsign.bar h2{font-size:15px;margin:0 0 8px}.obsign.bar p,.obsign.bar small{display:none}';
    document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'obsign'; d.className = 'obsign' + (full ? '' : ' bar');
    d.innerHTML = '<div class="obsbox" role="dialog" aria-labelledby="obsh"><h2 id="obsh">' + (full ? 'Sign in to Sales Ops' : 'On the team? Sign in') + '</h2><p>' + (locked ? 'Your account now opens with Google sign-in. Use the Google account you signed in with before.' : 'Sign in with the Google account you use for Local AI Registry.') + '</p><div class="obg" id="obg"></div><p class="oberr" id="oberr" role="alert"></p><small>New to the team? Open the link from your invite.</small></div>';
    document.body.appendChild(d);
    OB.googleButton(document.getElementById('obg'), function (j) { if (j && j.t) OB.signedIn(j); else document.getElementById('oberr').textContent = (j && j.error) || 'That didn\u2019t work. Try again.'; });
  }

  function boot() {
    carry();
    if (!t) { document.body.classList.add('ob-anon'); if (page === 'hub') signInScreen(false, false); return; }
    document.body.classList.add('ob-tok');
    document.querySelectorAll('[data-backlbl]').forEach(function (el) { el.textContent = document.body.classList.contains('ob-signed') ? 'Your dashboard' : 'Your package'; });
    if (pv) {
      document.body.classList.add('ob-preview');
      var bn = document.createElement('div'); bn.className = 'ob-pvbar';
      bn.setAttribute('style', 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;background:#0B1A2E;color:#fff;font:600 13px/1.3 system-ui,sans-serif;padding:10px 16px;border-radius:999px;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:calc(100% - 28px);text-align:center');
      bn.textContent = 'Preview. This is what they see. Nothing you do here is tracked or signed.';
      document.body.appendChild(bn);
    }
    // Paint last-known details right away (name, pay, Zara), then refresh from the server.
    try { var c = JSON.parse(localStorage.getItem('ob_me') || '{}'); if (!pv && c.t === t && c.me) fill(c.me); } catch (e) {}
    fetch(API + 'ob-me?t=' + encodeURIComponent(t)).then(function (r) { return r.json().catch(function () { return null; }); }).then(function (me) {
      if (!me || me.error) {
        document.body.classList.remove('ob-wait'); document.body.classList.add('ob-anon');
        if (me && me.google && !pv) { try { if (t && t.indexOf('rs.') === 0) localStorage.removeItem('ob_t'); localStorage.removeItem('ob_me'); } catch (e) {} signInScreen(!!me.locked, true); }
        return;
      }
      OB.me = me; fill(me); ready.splice(0).forEach(function (fn) { try { fn(me); } catch (e) {} });
    }).catch(function () {});
    start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  // Installed to the home screen there is no browser Back button, so every page other than the hub gets one.
  (function () {
    var sa = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    if (!sa || page === 'hub') return;
    var go = function () { if (history.length > 1 && document.referrer && document.referrer.indexOf(location.host) > -1) history.back(); else location.href = base + (t ? '?t=' + encodeURIComponent(t) : ''); };
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Back to your hub');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg><span>Hub</span>';
    b.style.cssText = 'position:fixed;left:12px;top:calc(10px + env(safe-area-inset-top));z-index:200;display:flex;align-items:center;gap:4px;padding:9px 14px 9px 10px;border:0;border-radius:999px;background:rgba(11,26,46,.9);color:#fff;font:600 15px/1 Hanken Grotesk,Arial,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.2);cursor:pointer';
    b.onclick = go;
    var put = function () { document.body.appendChild(b); };
    if (document.body) put(); else addEventListener('DOMContentLoaded', put);
  })();
})();

/* An open tab shouldn't show an old page for days. When someone comes back after 5 minutes away, and nothing is typed or playing, it picks up the newest one. */
(() => {
  let left = 0; const mine = Date.parse(document.lastModified) || 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { left = Date.now(); return; } if (!left || Date.now() - left < 3e5 || !mine) return;
    const dirty = [...document.querySelectorAll('input,textarea,select')].some(i => i.type === 'checkbox' || i.type === 'radio' ? i.checked !== i.defaultChecked : i.tagName === 'SELECT' ? [...i.options].some(o => o.selected !== o.defaultSelected) && i.selectedIndex > 0 : i.value !== i.defaultValue), live = document.querySelector('dialog[open]') || [...document.querySelectorAll('video,audio')].some(v => !v.paused && !v.muted); if (dirty || live) return;
    fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then(r => { const t = Date.parse(r.headers.get('last-modified') || ''); if (r.ok && t > mine + 6e4) location.reload(); }).catch(() => {});
  });
})();
