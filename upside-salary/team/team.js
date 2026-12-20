(function () {
  var API = 'https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/';
  var DEMO = /[?&]demo=1/.test(location.search);
  var $ = function (id) { return document.getElementById(id); };
  var sess = null; try { sess = localStorage.getItem('ob_sess'); } catch (e) {}
  var DATA = { invites: [] }, FILTER = 'all';
  var PAGES = [['hub', 'Hub'], ['company', 'Company'], ['culture', 'Culture book'], ['brand', 'Brand'], ['compensation', 'Pay'], ['training', 'Sales 101'], ['agreement', 'Agreement']];
  var initials = function (n) { return String(n || '?').trim().split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); };
  var COLORS = ['#1F4FE0', '#FF5A3C', '#0B1A2E', '#2E9E5B', '#7A4FE0', '#B7791F'];
  var color = function (n) { var h = 0; String(n || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return COLORS[h % COLORS.length]; };
  var byName = function (i) { return i.invited_by_name || i.invited_by_email || 'Unknown'; };
  var av = function (n) { return '<span class="av" style="background:' + color(n) + '">' + esc(initials(n)) + '</span>'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var first = function (n) { return String(n || '').trim().split(/\s+/)[0]; };
  function ago(iso, now) {
    if (!iso) return '';
    var s = Math.max(0, ((now ? new Date(now) : new Date()) - new Date(iso)) / 1000);
    if (s < 90) return 'just now'; var m = s / 60; if (m < 60) return Math.round(m) + ' min ago';
    var h = m / 60; if (h < 36) return Math.round(h) + ' hr ago'; var d = h / 24; return Math.round(d) + (Math.round(d) === 1 ? ' day ago' : ' days ago');
  }
  function dur(ms) { var s = Math.round((ms || 0) / 1000); if (s < 60) return s + 's'; var m = Math.floor(s / 60); if (m < 60) return m + 'm ' + (s % 60 ? (s % 60) + 's' : ''); return Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; }
  function span(a, b) { var h = (new Date(b) - new Date(a)) / 36e5; return h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 48 ? Math.round(h) + ' hr' : Math.round(h / 24) + ' days'; }
  function api(path, opts) {
    if (DEMO) return Promise.resolve(demo(path, opts));
    opts = opts || {}; opts.headers = Object.assign({ 'content-type': 'application/json' }, opts.headers || {}, sess ? { 'x-ob-session': sess } : {});
    return fetch(API + path, opts).then(function (r) { return r.json().then(function (j) { if (r.status === 401 && sess) { signOut(); } if (!r.ok || j.error) throw new Error(j.error || 'Something went wrong.'); return j; }); });
  }
  function smsHref(phone, body) { var ios = /iPhone|iPad|Mac/i.test(navigator.userAgent); return 'sms:' + (phone || '') + (ios ? '&' : '?') + 'body=' + encodeURIComponent(body); }

  /* ---------- sign in ---------- */
  function showGate() { $('gate').hidden = false; $('app').hidden = true; }
  function signOut() { try { localStorage.removeItem('ob_sess'); } catch (e) {} sess = null; showGate(); boot(); }
  $('signout').onclick = signOut;
  function gotSession(j) { sess = j.session; try { localStorage.setItem('ob_sess', sess); } catch (e) {} load(); }
  window.obGoogle = function (resp) {
    $('gerr').textContent = '';
    api('ob-auth', { method: 'POST', body: JSON.stringify({ credential: resp.credential }) }).then(gotSession).catch(function (e) { $('gerr').textContent = e.message; });
  };

  function boot() {
    if (sess || DEMO) return load();
    api('ob-config').then(function (c) {
      if (c.google_client_id) {
        var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
        s.onload = function () {
          google.accounts.id.initialize({ client_id: c.google_client_id, callback: window.obGoogle, auto_select: true, ux_mode: 'popup' });
          google.accounts.id.renderButton($('gbtn'), { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', width: 280 });
          google.accounts.id.prompt();
        };
        document.head.appendChild(s);
      } else $('gerr').textContent = 'Google sign-in is being set up. Try again in a few minutes.';
    }).catch(function () { $('gerr').textContent = "We couldn't reach the server. Refresh to try again."; });
  }

  /* ---------- app ---------- */
  function load() {
    api('ob-list').then(function (j) {
      DATA = j; $('gate').hidden = true; $('app').hidden = false;
      $('mename').textContent = first(j.me.name) || j.me.email;
      if (j.me.picture) { $('meimg').src = j.me.picture; $('meimg').hidden = false; } else $('meimg').hidden = true;
      render(); capNote();
    }).catch(function (e) { if (!sess) showGate(); else { $('gerr').textContent = e.message; showGate(); } });
  }
  function status(i, now) {
    if (i.signed_at) return { k: 'signed', t: 'Signed ' + ago(i.signed_at, now), c: 'good' };
    if (i.first_open_at) return { k: 'opened', t: 'Opened ' + span(i.sent_at, i.first_open_at) + ' after sending', c: '' };
    var h = (new Date(now) - new Date(i.sent_at)) / 36e5;
    return { k: 'unopened', t: 'Not opened · ' + span(i.sent_at, now), c: h > 48 ? 'bad' : 'warn' };
  }
  function render() {
    var now = DATA.now || new Date().toISOString(), inv = (DATA.invites || []).filter(function (i) { return !i.archived; });
    var n = { all: inv.length, unopened: 0, opened: 0, signed: 0 };
    inv.forEach(function (i) { var s = status(i, now).k; n[s]++; if (s === 'signed') n.opened++; });
    Object.keys(n).forEach(function (k) { $('k-' + k).textContent = n[k]; });
    $('byw').addEventListener('click', function (e) { var b = e.target.closest('.byr[data-by]'); if (!b) return; var v = b.getAttribute('data-by'); $('fby').value = $('fby').value === v ? '' : v; render(); });
  document.querySelectorAll('.kpi').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-f') === FILTER); });
    var steps = [['Invited', inv.length], ['Opened', inv.filter(function (i) { return i.first_open_at; }).length], ['Read the pay page', inv.filter(function (i) { return i.pages && i.pages.compensation; }).length], ['Opened agreement', inv.filter(function (i) { return i.pages && i.pages.agreement; }).length], ['Signed', n.signed]];
    $('funnel').innerHTML = steps.map(function (s) { var p = inv.length ? Math.round(s[1] / inv.length * 100) : 0; return '<div class="fr"><span>' + s[0] + '</span><i><b style="width:' + p + '%"></b></i><em>' + s[1] + '</em></div>'; }).join('');
    var by = {}; inv.forEach(function (i) { var k = byName(i); by[k] = by[k] || { n: 0, o: 0, s: 0 }; by[k].n++; if (i.first_open_at) by[k].o++; if (i.signed_at) by[k].s++; });
    var fbv = $('fby').value;
    $('fby').innerHTML = '<option value="">Anyone on the team</option>' + Object.keys(by).sort().map(function (k) { return '<option' + (k === fbv ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('');
    $('byw').innerHTML = '<div class="byr hd"><span>Invited by</span><em>Sent</em><em>Opened</em><em>Signed</em></div>' + Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; }).map(function (k) { return '<button type="button" class="byr' + (k === fbv ? ' on' : '') + '" data-by="' + esc(k) + '"><span class="who">' + av(k) + '<b>' + esc(k) + '</b></span><em>' + by[k].n + '</em><em>' + by[k].o + '</em><em>' + by[k].s + '</em></button>'; }).join('');
    var q = $('q').value.toLowerCase(), fr = $('frole').value, ft = $('ftype').value, fs = $('fstage').value, fb = $('fby').value;
    var list = inv.filter(function (i) {
      var s = status(i, now).k;
      if (FILTER === 'unopened' && s !== 'unopened') return false;
      if (FILTER === 'opened' && !i.first_open_at) return false;
      if (FILTER === 'signed' && s !== 'signed') return false;
      if (fb && byName(i) !== fb) return false; if (fr && i.role !== fr) return false; if (ft && i.emp_type !== ft) return false; if (fs && i.stage !== fs) return false;
      if (q && (i.name + ' ' + i.email).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    $('empty').hidden = list.length > 0;
    $('rows').innerHTML = list.map(function (i) {
      var st = status(i, now), pg = i.pages || {};
      var dots = PAGES.map(function (p) { var v = pg[p[0]]; var on = v && (v.opens || v.ms); return '<span class="pd' + (on ? ' on' : '') + '" title="' + p[1] + (v && v.ms ? ': ' + dur(v.ms) : '') + '"><i></i>' + p[1] + (v && v.ms ? ' <em>' + dur(v.ms) + '</em>' : '') + '</span>'; }).join('');
      var flags = []; if (i.copies) flags.push(i.copies + ' copied'); if (i.shots) flags.push(i.shots + ' screenshot' + (i.shots > 1 ? 's' : '')); if (i.aways) flags.push(i.aways + ' tab switches');
      return '<article class="row" data-id="' + i.id + '">' +
        '<div class="rtop"><div class="rwho"><b>' + esc(i.name) + '</b><span>' + esc(i.email) + (i.phone ? ' · ' + esc(fmtPhone(i.phone)) : '') + '</span></div>' +
        '<div class="rchips"><span class="inviter" title="Invited by">' + av(byName(i)) + 'Invited by ' + esc(first(byName(i))) + '</span><span class="chip">' + esc(i.role) + '</span><span class="chip t">' + esc(i.emp_type) + '</span><span class="tchip" title="What they earn">' + esc(T.short(i.terms)) + '</span></div></div>' +
        '<div class="rstat ' + st.c + '"><span class="dot"></span>' + st.t + '<span class="rsub">Sent ' + ago(i.sent_at, now) + (i.last_seen_at ? ' · last seen ' + ago(i.last_seen_at, now) : '') + (i.city ? ' · ' + esc(i.city) : '') + '</span></div>' +
        '<div class="pdots">' + dots + '<span class="pcount"><span class="pseg">' + PAGES.map(function (p) { var v = pg[p[0]]; return '<i' + (v && (v.opens || v.ms) ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' + PAGES.filter(function (p) { var v = pg[p[0]]; return v && (v.opens || v.ms); }).length + ' of ' + PAGES.length + ' pages opened' + (i.active_ms ? ' · ' + dur(i.active_ms) + ' reading' : '') + '</span></div>' +
        (i.active_ms || flags.length ? '<p class="rmeta">' + (i.active_ms ? 'Reading time ' + dur(i.active_ms) : '') + (flags.length ? (i.active_ms ? ' · ' : '') + flags.join(' · ') : '') + '</p>' : '') +
        '<div class="ract"><select class="stg" aria-label="Stage">' + ['invited', 'opened', 'signed', 'training', 'active', 'paused'].map(function (s) { return '<option value="' + s + '"' + (i.stage === s ? ' selected' : '') + '>' + s[0].toUpperCase() + s.slice(1) + '</option>'; }).join('') + '</select>' +
        '<button type="button" class="b det">Details</button>' + (i.phone && !DATA.sms_ready ? '<a class="b" href="' + smsHref(i.phone, i.signed_at ? congrats(i) : invText(i)) + '">' + (i.signed_at ? 'Text congrats' : 'Text') + '</a>' : '') + '<button type="button" class="b resend">Resend</button></div>' +
        '</article>';
    }).join('');
  }
  function invText(i) { return first(i.name) + ', welcome to Local AI Registry and Lumis. This is the beginning of the rest of your life. Your custom onboarding package is ready: ' + (i.link || ('https://proposals.localairegistry.com/upside-salary/?t=' + i.token)); }
  function congrats(i) { return 'Congrats ' + first(i.name) + ", you're officially in! Look out for Bridgette (sales training) and Eric (payments, setup and access). They'll be in touch soon."; }
  ['q', 'frole', 'ftype', 'fstage', 'fby'].forEach(function (id) { $(id).addEventListener('input', render); });
  document.querySelectorAll('.kpi').forEach(function (b) { b.onclick = function () { FILTER = b.getAttribute('data-f'); render(); }; });
  $('rows').addEventListener('change', function (e) {
    if (!e.target.classList.contains('stg')) return;
    var id = e.target.closest('.row').getAttribute('data-id');
    api('ob-update', { method: 'POST', body: JSON.stringify({ id: id, stage: e.target.value }) }).then(function () { var i = DATA.invites.find(function (x) { return x.id === id; }); if (i) i.stage = e.target.value; });
  });
  $('rows').addEventListener('click', function (e) {
    var row = e.target.closest('.row'); if (!row) return; var id = row.getAttribute('data-id');
    if (e.target.classList.contains('det')) detail(id);
    if (e.target.classList.contains('resend')) { e.target.textContent = 'Sending...'; api('ob-resend', { method: 'POST', body: JSON.stringify({ id: id }) }).then(function (j) { e.target.textContent = j.ok ? (j.texted ? 'Email and text sent' : 'Email sent') : 'Email failed'; }).catch(function () { e.target.textContent = 'Email failed'; }); }
  });

  /* ---------- invite flow: a short step-by-step dialog ---------- */
  var mq = window.matchMedia('(max-width: 760px)'), STEP = 1;
  var TITLES = { 1: 'Who are you inviting?', 2: 'What kind of role?', 3: 'What they earn', 4: 'Review and send', 5: 'Sent' };
  function textsToday() {
    var d = new Date().toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles' });
    return ((DATA && DATA.invites) || []).filter(function (i) { return i.sms_sent && i.sent_at && new Date(i.sent_at).toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles' }) === d; }).length;
  }
  var TEXT_CAP = 5;
  function capNote() {
    var n = textsToday(), left = Math.max(0, TEXT_CAP - n);
    document.querySelectorAll('[data-cap]').forEach(function (el) { el.textContent = left + ' of ' + TEXT_CAP + ' welcome texts left today'; el.classList.toggle('out', !left); });
    $('capwarn').hidden = !!left;
  }
  function goStep(n) {
    STEP = n;
    document.querySelectorAll('#invform .step').forEach(function (el) { el.hidden = +el.getAttribute('data-step') !== n; });
    $('invtitle').textContent = TITLES[n]; $('stepno').textContent = n < 5 ? 'Step ' + n + ' of 4' : 'Done';
    document.querySelectorAll('#invform .stepbar i').forEach(function (el, k) { el.classList.toggle('on', k < Math.min(n, 4)); });
    $('iback').hidden = n === 1 || n === 5; $('inext').hidden = n >= 4; $('ibtn').hidden = n !== 4;
    $('ianother').hidden = n !== 5; $('idone').hidden = n !== 5; $('ierr').textContent = '';
    if (n === 3) sumTerms();
    if (n === 4) review();
    var box = document.querySelector('#invform .invbox'); if (box) box.scrollTop = 0;
    var f = document.querySelector('#invform .step:not([hidden]) input, #invform .step:not([hidden]) .kind.on'); if (f && n !== 5) setTimeout(function () { f.focus({ preventScroll: true }); }, 30);
  }
  function openInv(on) {
    $('invform').classList.toggle('open', on); document.body.classList.toggle('sheet', on);
    if (on) { capNote(); goStep(1); }
  }
  function resetInv() { ['iname', 'iemail', 'iphone', 'inote'].forEach(function (id) { $(id).value = ''; $(id).classList.remove('bad'); }); document.querySelectorAll('#invform .ferr').forEach(function (e) { e.textContent = ''; }); setPreset('std'); setType('1099'); document.querySelectorAll('#invform details').forEach(function (d) { d.open = false; }); }
  function setType(t) { $('itype').value = t; document.querySelectorAll('#invform .seg [data-type]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-type') === t); }); }
  function step1ok() {
    var nm = titleCase($('iname').value.trim()); $('iname').value = nm;
    var em = $('iemail').value.replace(/\s/g, '').toLowerCase(); $('iemail').value = em;
    var pd = $('iphone').value.replace(/\D/g, ''), ok = true;
    ok = fieldErr($('iname'), nm.split(' ').length < 2 ? 'Add their first and last name.' : '') && ok;
    ok = fieldErr($('iemail'), !EMAIL_RE.test(em) ? "That email doesn't look right." : '') && ok;
    ok = fieldErr($('iphone'), pd && pd.length !== 10 ? 'Enter a 10-digit US mobile number.' : '') && ok;
    if (!ok) { var bad = document.querySelector('#invform .bad'); if (bad) bad.focus(); }
    return ok;
  }
  function payPlain(t) {
    var p = []; if (t.pct_intro && t.intro_months) p.push(t.pct_intro + '% of the first ' + t.intro_months + ' months on deals they close');
    p.push(t.pct_lead + '% for a referral'); if (t.pct_meet) p.push((t.pct_lead + t.pct_meet) + '% closing with us'); if (t.pct_close) p.push(T.total(t) + '% closing solo');
    if (t.pct_lumis) p.push(t.pct_lumis + '% on Lumis brands'); return p.join(', ');
  }
  function review() {
    var t = readTerms('i'), kind = (document.querySelector('#invform .kind.on b') || {}).textContent || 'Custom pay';
    var rows = [['Name', $('iname').value], ['Email', $('iemail').value], ['Mobile', $('iphone').value || 'None, email only'], ['Role', kind + ' · ' + $('itype').value], ['Title', $('ititle').value || $('ititlesel').value], ['Reports to', $('ireports').selectedOptions[0].textContent], ['Pay', payPlain(t)]];
    $('review').innerHTML = rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') +
      '<p class="cs">They get a branded welcome email' + ($('iphone').value ? ' and two texts, a welcome and an intro from Marcus,' : '') + ' with their own onboarding&nbsp;package.</p>';
  }
  $('invopen').onclick = function () { openInv(true); };
  $('fab').onclick = function () { openInv(true); };
  $('invclose').onclick = function () { openInv(false); };
  $('idone').onclick = function () { openInv(false); };
  $('ianother').onclick = function () { resetInv(); capNote(); goStep(1); };
  $('inext').onclick = function () { if (STEP === 1 && !step1ok()) return; goStep(STEP + 1); };
  $('iback').onclick = function () { goStep(Math.max(1, STEP - 1)); };
  $('invform').addEventListener('click', function (e) { if (e.target === $('invform')) openInv(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('invform').classList.contains('open')) openInv(false); if (e.key === 'Enter' && $('invform').classList.contains('open') && STEP < 4 && e.target.tagName === 'INPUT') { e.preventDefault(); $('inext').click(); } });
  document.querySelectorAll('#invform .kind').forEach(function (k) { k.addEventListener('click', function () { $('irole').value = k.getAttribute('data-preset') === 'ref' ? 'Referral partner' : 'Sales rep'; }); });
  document.querySelectorAll('#invform .seg [data-type]').forEach(function (b) { b.onclick = function () { setType(b.getAttribute('data-type')); }; });
  $('ftog').onclick = function () { var f = $('ftog').closest('.filters'), on = !f.classList.contains('fopen'); f.classList.toggle('fopen', on); $('ftog').setAttribute('aria-expanded', on); };
  function fitMq() { $('pmore').open = !mq.matches; }
  (mq.addEventListener ? mq.addEventListener('change', fitMq) : mq.addListener(fitMq)); fitMq();

  /* ---------- clean inputs as people type ---------- */
  function fmtPhone(v) {
    var d = String(v).replace(/\D/g, ''); if (d.length > 10 && d[0] === '1') d = d.slice(1); d = d.slice(0, 10);
    if (d.length < 4) return d; if (d.length < 7) return '(' + d.slice(0, 3) + ') ' + d.slice(3);
    return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
  }
  function titleCase(v) { return v.replace(/\s+/g, ' ').replace(/(^|[\s\-'])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
  function fieldErr(el, msg) { el.classList.toggle('bad', !!msg); var n = el.parentNode.querySelector('.ferr'); if (!n) { n = document.createElement('span'); n.className = 'ferr'; el.parentNode.appendChild(n); } n.textContent = msg || ''; return !msg; }
  $('iphone').addEventListener('input', function () { var el = this, end = el.selectionStart === el.value.length; el.value = fmtPhone(el.value); if (end) el.setSelectionRange(el.value.length, el.value.length); if (el.classList.contains('bad')) fieldErr(el, ''); });
  $('iphone').addEventListener('blur', function () { var d = this.value.replace(/\D/g, ''); fieldErr(this, d && d.length !== 10 ? 'Enter a 10-digit US mobile number.' : ''); });
  $('iemail').addEventListener('input', function () { if (this.classList.contains('bad')) fieldErr(this, ''); });
  $('iemail').addEventListener('blur', function () { this.value = this.value.replace(/\s/g, '').toLowerCase(); fieldErr(this, this.value && !EMAIL_RE.test(this.value) ? "That email doesn't look right." : ''); });
  $('iname').addEventListener('input', function () { this.value = this.value.replace(/[^A-Za-z\u00C0-\u024F .'\-]/g, '').replace(/^\s+/, ''); if (this.classList.contains('bad')) fieldErr(this, ''); });
  $('iname').addEventListener('blur', function () { this.value = titleCase(this.value.trim()); fieldErr(this, this.value && this.value.split(' ').length < 2 ? 'Add their first and last name.' : ''); });
  $('ititle').addEventListener('blur', function () { this.value = this.value.replace(/\s+/g, ' ').trim(); });
  document.addEventListener('input', function (e) { var el = e.target; if (el.type === 'number' && el.closest('.terms')) { el.value = el.value.replace(/[^\d.]/g, ''); } });

  /* invite */
  var last = null;
  /* ---------- deal terms ---------- */
  var T = window.OBTerms;
  function termInputs(pre, vals, groups) {
    vals = T.clean(vals);
    Object.keys(groups).forEach(function (g) { groups[g].innerHTML = ''; });
    T.fields.forEach(function (f) {
      var k = f[0], g = f[6]; if (!groups[g] || k === 'title' || k === 'reports_to') return;
      var txt = f[2] === 'text', money = f[2] === '$';
      var lab = document.createElement('label'); if (txt) lab.className = 'wide';
      lab.innerHTML = esc(f[1]) + '<span class="tf">' + (money ? '<span class="u">$</span>' : '') +
        '<input id="' + pre + 't_' + k + '" data-k="' + k + '" ' + (txt ? 'autocomplete="off"' : 'type="number" inputmode="decimal" step="any" min="' + f[4] + '" max="' + f[5] + '"') + '>' +
        (!money && !txt ? '<span class="u">' + esc(f[2]) + '</span>' : '') + '</span>' +
        (f[7] ? '<span class="thelp">' + esc(f[7]) + '</span>' : '') + (txt ? '' : '<span class="tlim">' + (money ? '$' : '') + f[4].toLocaleString() + ' to ' + (money ? '$' : '') + f[5].toLocaleString() + (f[2] === '%' ? '%' : '') + '</span>');
      groups[g].appendChild(lab);
      lab.querySelector('input').value = vals[k];
    });
  }
  function readTerms(pre) {
    var o = {};
    T.fields.forEach(function (f) { var el = $(pre + 't_' + f[0]); if (el) o[f[0]] = el.value; });
    if (pre === 'i') { o.title = $('ititle').value.trim(); o.reports_to = $('ireports').value; }
    return T.clean(o);
  }
  function setTitle(v) {
    var sel = $('ititlesel'), has = [].some.call(sel.options, function (o) { return o.value === v; });
    sel.value = has ? v : '__other'; $('ititle').value = v; $('ititlew').hidden = has;
  }
  $('ititlesel').addEventListener('change', function () { var v = this.value; $('ititlew').hidden = v !== '__other'; $('ititle').value = v === '__other' ? '' : v; if (v === '__other') $('ititle').focus(); });
  var PRESETS = {
    ref: { pct_lead: 5, pct_meet: 0, pct_close: 0, pct_intro: 0, intro_months: 0, pct_lumis: 0, title: 'Referral Partner' },
    std: { pct_lead: 5, pct_meet: 5, pct_close: 5, pct_intro: 0, intro_months: 0, pct_lumis: 10, title: 'Practice Growth Partner' },
    max: { pct_lead: 5, pct_meet: 5, pct_close: 5, pct_intro: 25, intro_months: 3, pct_lumis: 10, title: 'Practice Growth Partner' }
  };
  function setPreset(which) {
    var v = T.clean(PRESETS[which] || PRESETS.std);
    termInputs('i', v, { main: $('tmain'), adv: $('tadv') });
    setTitle(v.title);
    document.querySelectorAll('[data-preset]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-preset') === which); });
    sumTerms();
  }
  function sumTerms() {
    var t = readTerms('i'), m = function (p) { return '$' + Math.round(50 * p).toLocaleString(); }, L = [];
    var bonus = t.pct_intro > 0 && t.intro_months > 0, bn = bonus ? ' (' + t.pct_intro + '% for the first ' + t.intro_months + ' month' + (t.intro_months > 1 ? 's' : '') + ', ' + m(t.pct_intro) + ' a month)' : '';
    L.push('<b>Hands us a name:</b> ' + t.pct_lead + '%, ' + m(t.pct_lead) + ' a month');
    if (t.pct_meet) L.push('<b>Closes with Aneesh or Steve:</b> ' + (t.pct_lead + t.pct_meet) + '%, ' + m(t.pct_lead + t.pct_meet) + ' a month' + bn);
    if (t.pct_close) L.push('<b>Closes on their own:</b> ' + T.total(t) + '%, ' + m(T.total(t)) + ' a month' + bn);
    if (t.pct_lumis) L.push('<b>Brings in a Lumis brand:</b> ' + t.pct_lumis + '% of what the brand pays');
    $('tsum').innerHTML = '<span class="tsh">On a $5,000 a month client, for as long as it stays:</span>' + L.map(function (x) { return '<span class="tsl">' + x + '</span>'; }).join('');
  }
  if ($('iterms')) {
    setPreset('std');
    $('irole').addEventListener('change', function () { setPreset($('irole').value === 'Referral partner' ? 'ref' : 'std'); });
    document.querySelectorAll('[data-preset]').forEach(function (b) { b.addEventListener('click', function () { setPreset(b.getAttribute('data-preset')); }); });
    $('iterms').addEventListener('input', function (e) { if (e.target.closest('#tmain')) document.querySelectorAll('[data-preset]').forEach(function (b) { b.classList.remove('on'); }); sumTerms(); });
    $('iterms').addEventListener('change', function (e) { var el = e.target; if (el.type === 'number' && el.value !== '') { var n = Math.min(+el.max, Math.max(+el.min, +el.value)); if (n !== +el.value) el.value = n; } sumTerms(); });
  }
  $('invform').addEventListener('submit', function (e) {
    e.preventDefault(); $('ierr').textContent = '';
    var b = { name: $('iname').value.trim(), email: $('iemail').value.replace(/\s/g, '').toLowerCase(), phone: $('iphone').value.trim(), emp_type: $('itype').value, role: $('irole').value, notes: $('inote').value.trim(), terms: readTerms('i') };
    b.name = titleCase(b.name); var ok = true;
    ok = fieldErr($('iname'), b.name.split(' ').length < 2 ? 'Add their first and last name.' : '') && ok;
    ok = fieldErr($('iemail'), !EMAIL_RE.test(b.email) ? "That email doesn't look right." : '') && ok;
    var pd = b.phone.replace(/\D/g, ''); ok = fieldErr($('iphone'), pd && pd.length !== 10 ? 'Enter a 10-digit US mobile number.' : '') && ok;
    if (!ok) { $('ierr').textContent = 'Fix the highlighted fields.'; var bad = document.querySelector('#invform .bad'); if (bad) { bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); bad.focus({ preventScroll: true }); } return; }
    b.phone = pd ? '+1' + pd : '';
    $('ibtn').disabled = true; $('ibtn').textContent = 'Sending...';
    api('ob-invite', { method: 'POST', body: JSON.stringify(b) }).then(function (j) {
      last = j; goStep(5);
      var parts = []; if (j.invite.email_sent) parts.push('email'); if (j.invite.sms_sent) parts.push('text');
      $('sentmsg').textContent = parts.length ? 'Welcome ' + parts.join(' and ') + ' sent to ' + first(j.invite.name) + '. You\'ll see them in your list, and here when they open it.' : 'Saved, but the email did not send. Copy their link below and send it yourself.';
      $('sentfirst').textContent = first(j.invite.name);
      $('sendtext').href = smsHref(j.invite.phone, j.sms); $('sendtext').hidden = !j.invite.phone || !!j.invite.sms_sent;
      DATA.invites.unshift(Object.assign({ pages: {}, link: j.link }, j.invite)); render(); capNote(); resetInv();
    }).catch(function (x) { $('ierr').textContent = x.message; }).finally(function () { $('ibtn').disabled = false; $('ibtn').textContent = 'Send their onboarding package'; });
  });
  $('copylink').onclick = function () { if (last && navigator.clipboard) navigator.clipboard.writeText(last.link).then(function () { $('copylink').textContent = 'Link copied'; }); };

  /* detail */
  var LABEL = { open: 'Opened', tick: 'Reading', depth: 'Scrolled to', sec: 'Reached section', click: 'Clicked', outlink: 'Opened link', copy: 'Copied', select: 'Highlighted', away: 'Switched away', back: 'Came back', blur: 'Left the window', shot: 'Screenshot shortcut', print: 'Printed or saved PDF', menu: 'Right-clicked', leave: 'Closed the page', sign_draw: 'Started signing', signed: 'Signed the agreement' };
  var PN = {}; PAGES.forEach(function (p) { PN[p[0]] = p[1]; });
  function device(ua) { ua = ua || ''; return /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows PC' : 'a browser'; }
  function detail(id) {
    $('drawer').hidden = false; $('dbody').innerHTML = '<p class="cs">Loading...</p>'; document.body.style.overflow = 'hidden';
    api('ob-detail?id=' + encodeURIComponent(id)).then(function (j) {
      var i = j.invite, evs = j.events || [], perPage = {}, sess = {};
      evs.forEach(function (e) { if (e.type === 'tick') perPage[e.page] = (perPage[e.page] || 0) + e.ms; (sess[e.sid] = sess[e.sid] || []).push(e); });
      var max = Math.max.apply(null, Object.values(perPage).concat([1]));
      var bars = PAGES.map(function (p) { var v = perPage[p[0]] || 0; return '<div class="fr"><span>' + p[1] + '</span><i><b style="width:' + Math.round(v / max * 100) + '%"></b></i><em>' + (v ? dur(v) : '—') + '</em></div>'; }).join('');
      var tl = Object.keys(sess).map(function (sid) {
        var list = sess[sid], o = list.find(function (e) { return e.type === 'open'; }) || list[0];
        var read = list.filter(function (e) { return e.type === 'tick'; }).reduce(function (a, e) { return a + e.ms; }, 0);
        var items = list.filter(function (e) { return e.type !== 'tick'; }).map(function (e) {
          var d = e.data || {}, what = LABEL[e.type] || e.type, extra = '';
          if (e.type === 'open') extra = (PN[e.page] || e.page) + ' on ' + device(e.ua) + (e.city ? ' in ' + e.city + (e.region ? ', ' + e.region : '') : '') + (d.ref ? ' · from ' + d.ref.replace(/^https?:\/\//, '').slice(0, 40) : '');
          else if (e.type === 'depth') extra = d.pct + '%' + (d.sec ? ' (' + d.sec.split(':').pop() + ')' : '');
          else if (e.type === 'sec') extra = String(d.name || '').split(':').pop();
          else if (e.type === 'click') extra = '"' + (d.text || d.href || '') + '"' + (d.sec ? ' in ' + d.sec.split(':').pop() : '');
          else if (e.type === 'outlink') extra = PN[d.key] || d.key;
          else if (e.type === 'copy' || e.type === 'select') extra = '"' + (d.text || '').slice(0, 140) + '"';
          else if (d.sec) extra = 'at ' + d.sec.split(':').pop();
          var hot = /copy|shot|print|signed|outlink/.test(e.type) ? ' hot' : '';
          return '<li class="ev' + hot + '"><time>' + new Date(e.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '</time><b>' + what + '</b> ' + esc(extra) + '</li>';
        }).join('');
        return '<div class="sess"><p class="sh">' + new Date(o.at).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' · ' + (PN[o.page] || o.page) + ' · read ' + dur(read) + '</p><ul>' + items + '</ul></div>';
      }).reverse().join('');
      var st = status(i, new Date().toISOString());
      $('dbody').innerHTML = '<span class="eye">' + esc(i.role) + ' · ' + esc(i.emp_type) + '</span><h2 class="dn" id="dname">' + esc(i.name) + '</h2>' +
        '<p class="cs">' + esc(i.email) + (i.phone ? ' · ' + esc(fmtPhone(i.phone)) : '') + '</p><p class="cs"><span class="inviter">' + av(byName(i)) + 'Invited by ' + esc(byName(i)) + ' on ' + new Date(i.sent_at).toLocaleDateString([], { month: 'short', day: 'numeric' }) + '</span></p><p class="rstat ' + st.c + '"><span class="dot"></span>' + st.t + '</p>' +
        '<div class="dact">' + (i.phone ? '<a class="b" href="' + smsHref(i.phone, i.signed_at ? j.congrats_sms : j.sms) + '">' + (i.signed_at ? 'Text congrats' : 'Text the link') + '</a>' : '') + '<button class="b" type="button" id="dcopy">Copy their link</button><button class="b" type="button" id="darch">' + (i.archived ? 'Restore' : 'Archive') + '</button></div>' +
        (j.signature ? '<div class="dsig"><b>Signed</b> by ' + esc(j.signature.legal_name) + ' on ' + new Date(j.signature.signed_at).toLocaleString() + '<br><span>IP ' + esc(j.signature.ip || '') + ' · document ' + esc((j.signature.agreement_sha256 || '').slice(0, 12)) + '</span></div>' : '') +
        '<h3 class="dh">Title and pay</h3>' + (i.signed_at ? '<p class="cs">' + esc(T.clean(i.terms).title) + ' · ' + esc(T.short(i.terms)) + '. Locked because they signed.</p>' :
          '<label>Title<input id="dt_title" autocomplete="off"></label><div class="tgrid" id="dtmain"></div><details class="tadv"><summary>Advanced agreement settings</summary><div class="tgrid" id="dtadv"></div></details><button class="b" type="button" id="dterms">Save pay terms</button><p class="cs">Their package and agreement update right away.</p>') +
        '<h3 class="dh">Time on each page</h3><div class="funnel">' + bars + '</div>' +
        '<h3 class="dh">Notes</h3><textarea id="dnotes" rows="3" placeholder="Calls, follow-ups, anything the team should know">' + esc(i.notes || '') + '</textarea><button class="b" type="button" id="dsave">Save notes</button>' +
        '<h3 class="dh">Everything they did</h3>' + (tl || '<p class="cs">Nothing yet. They haven\'t opened the package.</p>');
      if (!i.signed_at) {
        termInputs('d', i.terms, { main: $('dtmain'), adv: $('dtadv') }); $('dt_title').value = T.clean(i.terms).title;
        $('dterms').onclick = function () { var nt = readTerms('d'); nt.title = $('dt_title').value.trim() || nt.title; nt = T.clean(nt);
          api('ob-update', { method: 'POST', body: JSON.stringify({ id: i.id, terms: nt }) }).then(function () { $('dterms').textContent = 'Saved'; var x = DATA.invites.find(function (v) { return v.id === i.id; }); if (x) x.terms = nt; render(); }).catch(function (e) { $('dterms').textContent = e.message; }); };
      }
      $('dcopy').onclick = function () { navigator.clipboard && navigator.clipboard.writeText(j.link).then(function () { $('dcopy').textContent = 'Copied'; }); };
      $('dsave').onclick = function () { api('ob-update', { method: 'POST', body: JSON.stringify({ id: i.id, notes: $('dnotes').value }) }).then(function () { $('dsave').textContent = 'Saved'; var x = DATA.invites.find(function (v) { return v.id === i.id; }); if (x) x.notes = $('dnotes').value; }); };
      $('darch').onclick = function () { api('ob-update', { method: 'POST', body: JSON.stringify({ id: i.id, archived: !i.archived }) }).then(function () { var x = DATA.invites.find(function (v) { return v.id === i.id; }); if (x) x.archived = !i.archived; closeD(); render(); }); };
    }).catch(function (e) { $('dbody').innerHTML = '<p class="gerr">' + esc(e.message) + '</p>'; });
  }
  function closeD() { $('drawer').hidden = true; document.body.style.overflow = ''; }
  document.querySelectorAll('[data-close]').forEach(function (el) { el.onclick = closeD; });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeD(); });
  setInterval(function () { if (!$('app').hidden && $('drawer').hidden && !DEMO) api('ob-list').then(function (j) { DATA = j; render(); }).catch(function () {}); }, 60000);

  /* ---------- demo data for previews (?demo=1) ---------- */
  function demo(path, opts) {
    var now = Date.now(), iso = function (h) { return new Date(now - h * 36e5).toISOString(); };
    var inv = [
      { id: 'a', token: 'demo-token-a-1234567890', name: 'Jordan Rivera', email: 'jordan@example.com', phone: '+15555550101', emp_type: '1099', role: 'Sales rep', stage: 'signed', sent_at: iso(70), first_open_at: iso(68), last_seen_at: iso(20), signed_at: iso(20), invited_by_name: 'Steve Lee', terms: { pct_lead: 5, pct_meet: 5, pct_close: 5, pct_intro: 25, intro_months: 3, pct_lumis: 10 }, city: 'Irvine, California', pages: { hub: { ms: 95000, opens: 3 }, company: { ms: 240000, opens: 1 }, culture: { opens: 1, ms: 0 }, brand: { opens: 1, ms: 0 }, compensation: { ms: 520000, opens: 2, depth: 100 }, training: { ms: 310000, opens: 1 }, agreement: { ms: 410000, opens: 2 } }, copies: 3, shots: 1, aways: 4, active_ms: 1575000 },
      { id: 'b', token: 'demo-token-b-1234567890', name: 'Taylor Brooks', email: 'taylor@example.com', phone: '+15555550102', emp_type: '1099', role: 'Referral partner', stage: 'opened', sent_at: iso(30), first_open_at: iso(26), last_seen_at: iso(3), invited_by_name: 'Aneesh Patel', city: 'Austin, Texas', pages: { hub: { ms: 40000, opens: 2 }, compensation: { ms: 300000, opens: 1, depth: 75 } }, copies: 1, shots: 0, aways: 2, active_ms: 340000 },
      { id: 'c', token: 'demo-token-c-1234567890', name: 'Morgan Lee', email: 'morgan@example.com', phone: '+15555550103', emp_type: 'W-2', role: 'Sales rep', stage: 'invited', sent_at: iso(76), invited_by_name: 'Steve Lee', pages: {}, copies: 0, shots: 0, aways: 0, active_ms: 0 },
      { id: 'd', token: 'demo-token-d-1234567890', name: 'Casey Kim', email: 'casey@example.com', phone: '', emp_type: '1099', role: 'Referral partner', stage: 'invited', sent_at: iso(5), invited_by_name: 'Bridgette DeBrino', pages: {}, copies: 0, shots: 0, aways: 0, active_ms: 0 },
      { id: 'e', token: 'demo-token-e-1234567890', name: 'Riley Chen', email: 'riley@example.com', phone: '+15555550105', emp_type: '1099', role: 'Sales rep', stage: 'opened', sent_at: iso(50), first_open_at: iso(49), last_seen_at: iso(30), invited_by_name: 'Eric Sim', city: 'Riverside, California', pages: { hub: { ms: 60000, opens: 1 }, company: { ms: 90000, opens: 1 } }, copies: 0, shots: 0, aways: 1, active_ms: 150000 }];
    if (path === 'ob-list') return { me: { name: 'Steve Lee', email: 'team@example.com', picture: '' }, now: new Date(now).toISOString(), invites: inv };
    if (path.indexOf('ob-detail') === 0) {
      var t0 = now - 68 * 36e5, ev = function (m, page, type, d, ms, extra) { return Object.assign({ sid: 's' + Math.floor(m / 600), page: page, type: type, data: d || {}, ms: ms || 0, at: new Date(t0 + m * 60000).toISOString() }, extra || {}); };
      var evs = [ev(0, 'hub', 'open', { ref: '' }, 0, { city: 'Irvine', region: 'California', ua: 'iPhone' }), ev(1, 'hub', 'tick', {}, 95000), ev(2, 'hub', 'click', { text: 'The Upside Salary: ethos and how it works' }), ev(2, 'compensation', 'open', {}, 0, { city: 'Irvine', region: 'California', ua: 'iPhone' }), ev(4, 'compensation', 'depth', { pct: 50, sec: 'x:How we pay' }), ev(6, 'compensation', 'copy', { text: '25% of the first 3 months' }), ev(7, 'compensation', 'tick', {}, 520000), ev(9, 'compensation', 'away', { sec: 'x:Calculator' }), ev(12, 'compensation', 'back', {}), ev(13, 'compensation', 'shot', { keys: 'cmd+shift+4' }), ev(610, 'agreement', 'open', {}, 0, { city: 'Irvine', region: 'California', ua: 'Mac' }), ev(611, 'agreement', 'tick', {}, 410000), ev(618, 'agreement', 'sign_draw'), ev(619, 'agreement', 'signed')];
      return { invite: inv[0], events: evs, signature: { legal_name: 'Jordan A. Rivera', signed_at: new Date(t0 + 619 * 60000).toISOString(), ip: '203.0.113.7', agreement_sha256: 'a1b2c3d4e5f6a7b8' }, link: 'https://proposals.localairegistry.com/upside-salary/?t=demo', sms: 'Welcome text', congrats_sms: 'Congrats text' };
    }
    if (path === 'ob-invite') return { invite: { id: 'z', terms: JSON.parse(opts.body).terms, name: $('iname').value, email: $('iemail').value, phone: $('iphone').value, emp_type: $('itype').value, role: $('irole').value, email_sent: true, sent_at: new Date().toISOString(), stage: 'invited' }, link: 'https://proposals.localairegistry.com/upside-salary/?t=demo', sms: 'Welcome text' };
    return { ok: true };
  }
  boot();
})();
