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
    renderMsgs();
    $('empty').hidden = list.length > 0;
    var gone = (DATA.invites || []).filter(function (i) { return i.archived; });
    $('trash').hidden = !gone.length; $('trashn').textContent = gone.length;
    $('trashrows').innerHTML = gone.map(function (i) {
      return '<div class="trow" data-id="' + i.id + '"><div><b>' + esc(i.name) + '</b><span>' + esc(i.email) + ' · invited by ' + esc(first(byName(i))) + (i.signed_at ? ' · signed, record kept' : '') + '</span></div><div class="tact"><button type="button" class="b restore">Restore</button>' + (i.signed_at ? '' : '<button type="button" class="b danger kill">Delete forever</button>') + '</div></div>';
    }).join('');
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
        (function () { var x = insight(i, now)[0]; return '<p class="rins ' + x.c + '"><b>' + x.h + '.</b> ' + esc(x.t) + '</p>'; })() +
        '<div class="ract">' + '<button type="button" class="cta sm det">Details</button><button type="button" class="b pv">See what they see</button>' + '</div>' +
        '</article>';
    }).join('');
  }
  function thread(evs) {
    var t = (evs || []).filter(function (e) { return /^sms_/.test(e.type); });
    if (!t.length) return '<p class="cs">No texts yet.</p>';
    var lastOut = -1; t.forEach(function (e, k) { if (e.type === 'sms_out') lastOut = k; });
    var read = t.some(function (e) { return e.type === 'sms_read'; }), deliv = t.some(function (e) { return e.type === 'sms_delivered'; });
    var html = t.map(function (e, k) {
      var tm = new Date(e.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), d = e.data || {};
      if (e.type === 'sms_out' || e.type === 'sms_fail') return '<div class="bub out' + (e.type === 'sms_fail' ? ' fail' : '') + '"><p>' + esc(d.text || '').replace(/\n/g, '<br>') + (d.card ? '<span class="card">Contact card: Marcus Hale</span>' : '') + '</p><time>' + tm + (e.type === 'sms_fail' ? ' · did not send' : k === lastOut ? (read ? ' · Read' : deliv ? ' · Delivered' : ' · Sent') : '') + '</time></div>';
      if (e.type === 'sms_in') return '<div class="bub in"><p>' + esc(d.text || '') + '</p><time>' + tm + '</time></div>';
      return '';
    }).join('');
    return '<div class="thread">' + html + '</div><p class="cs">Their link goes out on its own once they reply. Replies also ping Slack.</p>';
  }
  var MSEL = null;
  function convo(i) {
    var t = i.texts || [], last = t.filter(function (e) { return /sms_(out|in|fail)/.test(e.type); }).pop();
    var st = !t.length ? ['fail', 'Not texted'] : last && last.type === 'sms_fail' ? ['fail', 'Didn\'t send'] : last && last.type === 'sms_in' ? ['new', 'New reply'] : !t.some(function (e) { return e.type === 'sms_in'; }) ? ['wait', t.some(function (e) { return e.type === 'sms_read'; }) ? 'Read, no reply yet' : 'Waiting for reply'] : ['ok', 'Replied'];
    return { last: last, at: last ? last.at : i.sent_at, st: st };
  }
  function renderMsgs() {
    var list = (DATA.invites || []).filter(function (i) { return !i.archived && i.phone; }).map(function (i) { return { i: i, c: convo(i) }; }).sort(function (a, b) { return String(b.c.at).localeCompare(String(a.c.at)); });
    $('msgs').hidden = !list.length;
    if (!list.length) return;
    var now = DATA.now || new Date().toISOString();
    if (!MSEL || !list.some(function (x) { return x.i.id === MSEL; })) MSEL = innerWidth > 760 ? list[0].i.id : null;
    $('mlist').innerHTML = list.map(function (x) {
      var i = x.i, c = x.c, ini = i.name.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
      return '<button type="button" class="mc' + (i.id === MSEL ? ' on' : '') + '" data-id="' + i.id + '"><span class="ma">' + esc(ini) + '</span><span class="mm"><span class="mt"><b>' + esc(i.name) + '</b><time>' + ago(c.at, now) + '</time></span><span class="mp">' + (c.last ? (c.last.type === 'sms_in' ? '' : 'Marcus: ') + esc(c.last.text) : 'No texts yet') + '</span><span class="mst ' + c.st[0] + '">' + c.st[1] + '</span></span></button>';
    }).join('');
    var sel = list.find(function (x) { return x.i.id === MSEL; });
    $('msgs').querySelector('.mwrap').classList.toggle('open', !!sel);
    if (!sel) return;
    var i = sel.i, replied = (i.texts || []).some(function (e) { return e.type === 'sms_in'; });
    var evs = (i.texts || []).map(function (e) { return { type: e.type, at: e.at, data: { text: e.text, card: e.card } }; });
    $('mpane').innerHTML = '<div class="mph"><button type="button" class="mback" id="mback" aria-label="Back">&#8249;</button><span class="ma"></span><div><b>' + esc(i.name) + '</b><br><span>' + esc(fmtPhone(i.phone)) + ' · texting as Marcus Hale</span></div><button type="button" class="b" id="mdet" style="margin-left:auto">Details</button></div>' +
      (evs.length ? thread(evs).replace(/<p class="cs">[^<]*<\/p>$/, '') : '<div class="thread"><p class="cs mempty">No texts yet. Use Resend in Details to send Marcus\'s hello.</p></div>') +
      '<div class="mbox"><textarea id="mtxt" rows="1" placeholder="Text as Marcus"></textarea><button type="button" class="cta" id="msend">Send</button></div>' +
      '<p class="mnote">' + (replied ? 'They replied, so links and cards will go through.' : 'Until they reply, iMessage only allows plain text. No links yet.') + '</p>';
    var th = $('mpane').querySelector('.thread'); if (th) th.scrollTop = th.scrollHeight;
    $('mback').onclick = function () { MSEL = null; renderMsgs(); };
    $('mdet').onclick = function () { detail(i.id); };
    $('msend').onclick = function () {
      var v = $('mtxt').value.trim(); if (!v) return; var b = $('msend'); b.disabled = true; b.textContent = 'Sending...';
      api('ob-reply', { method: 'POST', body: JSON.stringify({ id: i.id, text: v }) }).then(function () { i.texts = (i.texts || []).concat([{ type: 'sms_out', at: new Date().toISOString(), text: v }]); renderMsgs(); })
        .catch(function (e) { b.disabled = false; b.textContent = 'Send'; $('mpane').querySelector('.mnote').textContent = e.message; });
    };
  }
  $('mlist').addEventListener('click', function (e) { var b = e.target.closest('.mc'); if (!b) return; MSEL = b.getAttribute('data-id'); renderMsgs(); if (innerWidth <= 760) $('msgs').scrollIntoView({ behavior: 'smooth' }); });
  function pkgLink(i) { return i.link || ('https://salesops.localairegistry.com/join/?t=' + i.token); }
  function preview(i) { window.open(pkgLink(i) + (pkgLink(i).indexOf('?') > -1 ? '&' : '?') + 'pv=1', '_blank', 'noopener'); }
  function invText(i) { return first(i.name) + ', welcome to Local AI Registry and Lumis. This is the beginning of the rest of your life. Your custom onboarding package is ready: ' + pkgLink(i); }
  function congrats(i) { return 'Congrats ' + first(i.name) + ", you're officially in! Look out for Bridgette (sales training) and Eric (payments, setup and access). They'll be in touch soon."; }
  ['q', 'frole', 'ftype', 'fstage', 'fby'].forEach(function (id) { $(id).addEventListener('input', render); });
  document.querySelectorAll('.kpi').forEach(function (b) { b.onclick = function () { FILTER = b.getAttribute('data-f'); render(); }; });
  $('rows').addEventListener('change', function (e) {
    if (!e.target.classList.contains('stg')) return;
    var id = e.target.closest('.row').getAttribute('data-id');
    api('ob-update', { method: 'POST', body: JSON.stringify({ id: id, stage: e.target.value }) }).then(function () { var i = DATA.invites.find(function (x) { return x.id === id; }); if (i) i.stage = e.target.value; });
  });
  $('trashrows').addEventListener('click', function (e) {
    var r = e.target.closest('.trow'); if (!r) return; var id = r.getAttribute('data-id'), b = e.target;
    var x = DATA.invites.find(function (v) { return v.id === id; });
    if (b.classList.contains('restore')) api('ob-update', { method: 'POST', body: JSON.stringify({ id: id, archived: false }) }).then(function () { x.archived = false; render(); });
    if (b.classList.contains('kill')) {
      if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Tap again to delete for good'; return; }
      api('ob-delete', { method: 'POST', body: JSON.stringify({ id: id }) }).then(function () { DATA.invites = DATA.invites.filter(function (v) { return v.id !== id; }); render(); capNote(); }).catch(function (er) { b.textContent = er.message; });
    }
  });
  $('rows').addEventListener('click', function (e) {
    var row = e.target.closest('.row'); if (!row) return; var id = row.getAttribute('data-id');
    if (e.target.classList.contains('det')) detail(id);
    if (e.target.classList.contains('pv')) { var pi = DATA.invites.find(function (x) { return x.id === id; }); if (pi) preview(pi); }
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
      var f = esc(first(j.invite.name)), li = [];
      li.push(j.invite.email_sent ? ['ok', 'Email sent to ' + esc(j.invite.email) + ' with their package link.'] : ['no', 'The email did not send. Check the address, then use Resend.']);
      if (j.invite.phone) li.push(j.invite.sms_sent ? ['ok', 'Marcus texted ' + f + ' to say hi. When ' + f + ' replies, the package link and his contact card go out on their own.'] : ['no', 'The text did not go out. Use Resend from their details.']);
      else li.push(['na', 'No phone number, so no text. Email only.']);
      $('sentmsg').textContent = f.replace(/&amp;/g, '&') + ' is on the list. Nothing else to do.';
      $('sentlist').innerHTML = li.map(function (x) { return '<li class="' + x[0] + '"><i>' + (x[0] === 'ok' ? '&#10003;' : x[0] === 'no' ? '!' : '&ndash;') + '</i><span>' + x[1] + '</span></li>'; }).join('');
      DATA.invites.unshift(Object.assign({ pages: {}, link: j.link }, j.invite)); render(); capNote(); resetInv();
    }).catch(function (x) { $('ierr').textContent = x.message; }).finally(function () { $('ibtn').disabled = false; $('ibtn').textContent = 'Send their onboarding package'; });
  });

  /* detail */
  var LABEL = { open: 'Opened', tick: 'Reading', depth: 'Scrolled to', sec: 'Reached section', click: 'Clicked', outlink: 'Opened link', copy: 'Copied', select: 'Highlighted', away: 'Switched away', back: 'Came back', blur: 'Left the window', shot: 'Screenshot shortcut', print: 'Printed or saved PDF', menu: 'Right-clicked', leave: 'Closed the page', sign_draw: 'Started signing', signed: 'Signed the agreement' };
  var PN = {}; PAGES.forEach(function (p) { PN[p[0]] = p[1]; });
  function device(ua) { ua = ua || ''; return /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows PC' : 'a browser'; }
  var PATH = { hub: '', company: 'company/', compensation: 'compensation/', training: 'playbook/', agreement: 'agreement/' };
  /* Plain-English read on how this person is engaging, from what they actually did. */
  function insight(i, now) {
    now = now || (DATA && DATA.now) || new Date().toISOString();
    var pg = i.pages || {}, seen = PAGES.filter(function (p) { var v = pg[p[0]]; return v && (v.opens || v.ms); }).length;
    var ms = i.active_ms || 0, min = ms / 60000, hrs = (new Date(now) - new Date(i.sent_at)) / 36e5;
    var payDepth = (pg.compensation && pg.compensation.depth) || 0, agr = pg.agreement && (pg.agreement.opens || pg.agreement.ms);
    var out = [];
    if ((i.shots || 0) >= 3 || (i.copies || 0) >= 6 || ((i.shots || 0) >= 2 && (i.copies || 0) >= 3))
      out.push({ c: 'red', h: 'Watch out', t: (i.shots || 0) + ' screenshots and ' + (i.copies || 0) + ' copies. They may be collecting our material. Hold back client lists and playbook details until they sign and prove out.' });
    if (i.signed_at) {
      if (min < 5) out.push({ c: 'amber', h: 'Signed without reading', t: 'Only ' + dur(ms) + ' on the package before signing. Have Bridgette walk them through Sales 101 before their first call.' });
      else out.push({ c: 'green', h: 'Signed and did the reading', t: 'Read ' + seen + ' of ' + PAGES.length + ' pages. Ready for training with Bridgette and setup with Eric.' });
    } else if (!i.first_open_at) {
      if (hrs < 24) out.push({ c: 'gray', h: 'Just sent', t: 'Give it a day. Marcus already said hi by text.' });
      else out.push({ c: 'amber', h: 'No response yet', t: 'Nothing opened in ' + span(i.sent_at, now) + '. A personal call or text from ' + first(byName(i)) + ' works better than another automated nudge.' });
    } else if (agr && min >= 5) {
      out.push({ c: 'green', h: 'Close to signing', t: 'Opened the agreement and read for ' + dur(ms) + '. A quick call to answer questions could get it signed today.' });
    } else if (seen >= 5 || min >= 15 || payDepth >= 75) {
      out.push({ c: 'green', h: 'Very interested', t: 'Read ' + seen + ' of ' + PAGES.length + ' pages for ' + dur(ms) + '. Reach out today while it is fresh.' });
    } else if (seen <= 2 && min < 3) {
      out.push({ c: 'amber', h: 'Skimmed, may not be interested', t: 'Opened ' + seen + ' page' + (seen === 1 ? '' : 's') + ' for ' + dur(ms) + '. Suggest a personal call to find out where their head is.' });
    } else out.push({ c: 'blue', h: 'Warming up', t: 'Read ' + seen + ' of ' + PAGES.length + ' pages so far. Let them keep going, then check in.' });
    return out;
  }
  function detail(id) {
    $('drawer').hidden = false; $('dbody').innerHTML = '<p class="cs">Loading...</p>'; document.body.style.overflow = 'hidden';
    api('ob-detail?id=' + encodeURIComponent(id)).then(function (j) {
      var i = j.invite, evs = (j.events || []).filter(function (e) { return !/^sms_/.test(e.type); }), perPage = {}, sess = {};
      evs.forEach(function (e) { if (e.type === 'tick') perPage[e.page] = (perPage[e.page] || 0) + e.ms; (sess[e.sid] = sess[e.sid] || []).push(e); });
      var row = (DATA.invites || []).find(function (v) { return v.id === i.id; }) || i;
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

      var st = status(i, new Date().toISOString()), ins = insight(row);
      // Journey: pages in the order they first opened them, with time and how far they scrolled.
      var order = [], depth = {};
      evs.forEach(function (e) { if (e.type === 'open' && order.indexOf(e.page) < 0) order.push(e.page); if (e.type === 'outlink' && e.data && e.data.key && order.indexOf(e.data.key) < 0) order.push(e.data.key); if (e.type === 'depth') depth[e.page] = Math.max(depth[e.page] || 0, Number(e.data && e.data.pct) || 0); });
      var lastEv = evs.filter(function (e) { return PATH.hasOwnProperty(e.page) && /open|depth|sec|click|tick|leave/.test(e.type); }).pop();
      var lastSec = ''; evs.forEach(function (e) { if (lastEv && e.page === lastEv.page && e.data && (e.data.sec || e.data.name)) lastSec = String(e.data.sec || e.data.name).split(':').pop(); });
      var lastOpen = evs.filter(function (e) { return e.type === 'open'; }).pop();
      var phone = lastOpen && /iPhone|Android|Mobile/i.test(lastOpen.ua || '');
      var journey = order.length ? '<ol class="jour">' + order.map(function (k, n) {
        var stop = lastEv && k === lastEv.page, t = perPage[k] || 0, dp = depth[k] || 0;
        return '<li class="' + (stop ? 'stop' : '') + '"><b>' + (PN[k] || k) + '</b><span>' + (t ? dur(t) + ' reading' : 'Opened') + (dp ? ' · scrolled ' + dp + '%' : '') + '</span>' + (stop ? '<em>Stopped here</em>' : '') + '</li>';
      }).join('') + '</ol>' + (PAGES.filter(function (p) { return order.indexOf(p[0]) < 0; }).length ? '<p class="cs">Not opened yet: ' + PAGES.filter(function (p) { return order.indexOf(p[0]) < 0; }).map(function (p) { return p[1]; }).join(', ') + '</p>' : '') : '<p class="cs">They haven\'t opened anything yet.</p>';
      var shot = lastEv ? '<div class="peek' + (phone ? ' ph' : '') + '"><div class="pbar"><i></i><i></i><i></i><span>' + (PN[lastEv.page] || lastEv.page) + (lastSec ? ' · ' + esc(lastSec) : '') + (depth[lastEv.page] ? ' · ' + depth[lastEv.page] + '% down' : '') + '</span></div><div class="pwin"><iframe id="peekf" tabindex="-1" loading="lazy" title="Where they stopped"></iframe></div></div><p class="cs">Live view of the spot where they last were, ' + ago(lastEv.at, new Date().toISOString()) + ' on ' + (phone ? 'their phone' : 'a computer') + '.</p>' : '';
      var clicks = evs.filter(function (e) { return e.type === 'click' && e.data && e.data.text; }).map(function (e) { return e.data.text; }).filter(function (v, k, a) { return a.indexOf(v) === k; }).reverse().slice(0, 8);
      var copies = evs.filter(function (e) { return e.type === 'copy' && e.data && e.data.text; }).map(function (e) { return e.data.text; }).reverse().slice(0, 6);
      var shots = evs.filter(function (e) { return e.type === 'shot' || e.type === 'print'; }).length;
      var t = T.clean(i.terms);
      $('dbody').innerHTML = '<span class="eye">' + esc(i.role) + ' · ' + esc(i.emp_type) + '</span><h2 class="dn" id="dname">' + esc(i.name) + '</h2>' +
        '<p class="cs">' + esc(i.email) + (i.phone ? ' · ' + esc(fmtPhone(i.phone)) : '') + '</p><p class="cs"><span class="inviter">' + av(byName(i)) + 'Invited by ' + esc(byName(i)) + ' on ' + new Date(i.sent_at).toLocaleDateString([], { month: 'short', day: 'numeric' }) + '</span></p>' +
        ins.map(function (x) { return '<div class="ins ' + x.c + '"><b>' + x.h + '</b><p>' + esc(x.t) + '</p></div>'; }).join('') +
        '<div class="dact"><button class="b" type="button" id="dpv">See what they see</button>' + (i.signed_at || i.archived ? '' : '<button class="b" type="button" id="dres">Resend</button>') + (i.signed_at ? '' : i.archived ? '<button class="b" type="button" id="darch">Restore</button>' : '<button class="b danger" type="button" id="darch">Cancel invite</button>') + '</div>' +
        (lastEv ? '<h3 class="dh">Where they stopped</h3>' + shot : '') +
        '<h3 class="dh">The path they took</h3>' + journey +
        (clicks.length ? '<h3 class="dh">What they clicked</h3><ul class="chips2">' + clicks.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '') +
        (copies.length || shots ? '<h3 class="dh">What they saved</h3>' + (shots ? '<p class="cs">' + shots + ' screenshot or print attempt' + (shots > 1 ? 's' : '') + '.</p>' : '') + copies.map(function (c) { return '<blockquote class="cp">' + esc(c) + '</blockquote>'; }).join('') : '') +
        (i.phone ? '<h3 class="dh">Texts with Marcus</h3>' + thread(j.events) : '') +
        (j.signature ? '<div class="dsig"><b>Signed</b> by ' + esc(j.signature.legal_name) + ' on ' + new Date(j.signature.signed_at).toLocaleString() + '<br><span>IP ' + esc(j.signature.ip || '') + ' · document ' + esc((j.signature.agreement_sha256 || '').slice(0, 12)) + '</span></div>' : '') +
        '<h3 class="dh">What we offered</h3><div class="offer"><b>' + esc(t.title) + '</b><span>' + esc(T.short(i.terms)) + '</span><span>Reports to ' + esc(String(t.reports_to || '').split(',')[0]) + '</span></div><p class="cs">' + (i.signed_at ? 'Locked in their signed agreement.' : 'Already sent, so it can\'t be edited. To change it, cancel this invite and send a new one.') + '</p>' +
        '<h3 class="dh">Notes</h3><textarea id="dnotes" rows="3" placeholder="Calls, follow-ups, anything the team should know">' + esc(i.notes || '') + '</textarea><button class="b" type="button" id="dsave">Save notes</button>' +
        '<details class="log"><summary>Full activity log</summary>' + (tl || '<p class="cs">Nothing yet.</p>') + '</details>';
      if (lastEv) {
        var f = $('peekf'), dp = depth[lastEv.page] || 0, W = phone ? 390 : 1200;
        f.style.width = W + 'px'; f.style.height = (phone ? 760 : 900) + 'px';
        var box = f.parentNode, fit = function () { var sc = box.clientWidth / W; f.style.transform = 'scale(' + sc + ')'; box.style.height = Math.round((phone ? 760 : 900) * sc) + 'px'; };
        fit(); addEventListener('resize', fit);
        f.onload = function () { try { var d = f.contentDocument, h = d.documentElement.scrollHeight - (phone ? 760 : 900); setTimeout(function () { f.contentWindow.scrollTo(0, Math.max(0, h * dp / 100)); }, 400); } catch (e) {} };
        f.src = pkgLink(Object.assign({ link: j.link }, i)).replace('/join/?', '/join/' + PATH[lastEv.page] + '?') + '&pv=1';
      }
      $('dpv').onclick = function () { preview(Object.assign({ link: j.link }, i)); };
      if ($('dres')) $('dres').onclick = function () { var b = $('dres'); b.textContent = 'Sending...'; api('ob-resend', { method: 'POST', body: JSON.stringify({ id: i.id }) }).then(function (r) { b.textContent = r.ok ? (r.texted ? 'Email and text sent' : 'Email sent') : 'Email failed'; }).catch(function () { b.textContent = 'Email failed'; }); };
      $('dsave').onclick = function () { api('ob-update', { method: 'POST', body: JSON.stringify({ id: i.id, notes: $('dnotes').value }) }).then(function () { $('dsave').textContent = 'Saved'; var x = DATA.invites.find(function (v) { return v.id === i.id; }); if (x) x.notes = $('dnotes').value; }); };
      if ($('darch')) $('darch').onclick = function () {
        var b = $('darch');
        if (!i.archived && !b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Tap again: their links stop working'; return; }
        api('ob-update', { method: 'POST', body: JSON.stringify({ id: i.id, archived: !i.archived }) }).then(function () { var x = DATA.invites.find(function (v) { return v.id === i.id; }); if (x) x.archived = !i.archived; closeD(); render(); });
      };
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
      { id: 'a', texts: [{ type: 'sms_out', at: iso(70), text: "Hey Jordan, it's Marcus Hale with Local AI Registry and Lumis. Welcome aboard! Steve just sent your custom onboarding package to your email.\n\nReply YES and I'll text your package here too, plus my contact card so you can save me." }, { type: 'sms_read', at: iso(69) }, { type: 'sms_in', at: iso(69), text: 'YES' }, { type: 'sms_out', at: iso(69), text: "Here's your custom onboarding package, Jordan: https://salesops.localairegistry.com/join/?t=demo" }, { type: 'sms_out', at: iso(69), text: "Hey Jordan! I'm Marcus Hale, your dedicated sales support...", card: true }, { type: 'sms_in', at: iso(2), text: 'When is my first training?' }], token: 'demo-token-a-1234567890', name: 'Jordan Rivera', email: 'jordan@example.com', phone: '+15555550101', emp_type: '1099', role: 'Sales rep', stage: 'signed', sent_at: iso(70), first_open_at: iso(68), last_seen_at: iso(20), signed_at: iso(20), invited_by_name: 'Steve Lee', terms: { pct_lead: 5, pct_meet: 5, pct_close: 5, pct_intro: 25, intro_months: 3, pct_lumis: 10 }, city: 'Irvine, California', pages: { hub: { ms: 95000, opens: 3 }, company: { ms: 240000, opens: 1 }, culture: { opens: 1, ms: 0 }, brand: { opens: 1, ms: 0 }, compensation: { ms: 520000, opens: 2, depth: 100 }, training: { ms: 310000, opens: 1 }, agreement: { ms: 410000, opens: 2 } }, copies: 3, shots: 1, aways: 4, active_ms: 1575000 },
      { id: 'b', token: 'demo-token-b-1234567890', name: 'Taylor Brooks', email: 'taylor@example.com', phone: '+15555550102', emp_type: '1099', role: 'Referral partner', stage: 'opened', sent_at: iso(30), first_open_at: iso(26), last_seen_at: iso(3), invited_by_name: 'Aneesh Patel', city: 'Austin, Texas', pages: { hub: { ms: 40000, opens: 2 }, compensation: { ms: 300000, opens: 1, depth: 75 } }, copies: 1, shots: 0, aways: 2, active_ms: 340000 },
      { id: 'c', texts: [{ type: 'sms_out', at: iso(76), text: "Hey Morgan, it's Marcus Hale with Local AI Registry and Lumis. Welcome aboard!" }, { type: 'sms_read', at: iso(70) }], token: 'demo-token-c-1234567890', name: 'Morgan Lee', email: 'morgan@example.com', phone: '+15555550103', emp_type: 'W-2', role: 'Sales rep', stage: 'invited', sent_at: iso(76), invited_by_name: 'Steve Lee', pages: {}, copies: 0, shots: 0, aways: 0, active_ms: 0 },
      { id: 'd', token: 'demo-token-d-1234567890', name: 'Casey Kim', email: 'casey@example.com', phone: '', emp_type: '1099', role: 'Referral partner', stage: 'invited', sent_at: iso(5), invited_by_name: 'Bridgette DeBrino', pages: {}, copies: 0, shots: 0, aways: 0, active_ms: 0 },
      { id: 'f', token: 'demo-token-f-1234567890', name: 'Sam Ortiz', email: 'sam@example.com', phone: '', emp_type: '1099', role: 'Sales rep', stage: 'invited', archived: true, sent_at: iso(90), invited_by_name: 'Steve Lee', pages: {}, copies: 0, shots: 0, aways: 0, active_ms: 0 },
      { id: 'e', token: 'demo-token-e-1234567890', name: 'Riley Chen', email: 'riley@example.com', phone: '+15555550105', emp_type: '1099', role: 'Sales rep', stage: 'opened', sent_at: iso(50), first_open_at: iso(49), last_seen_at: iso(30), invited_by_name: 'Eric Sim', city: 'Riverside, California', pages: { hub: { ms: 60000, opens: 1 }, company: { ms: 90000, opens: 1 } }, copies: 0, shots: 0, aways: 1, active_ms: 150000 }];
    if (path === 'ob-list') return { me: { name: 'Steve Lee', email: 'team@example.com', picture: '' }, now: new Date(now).toISOString(), invites: inv };
    if (path.indexOf('ob-detail') === 0) {
      var t0 = now - 68 * 36e5, ev = function (m, page, type, d, ms, extra) { return Object.assign({ sid: 's' + Math.floor(m / 600), page: page, type: type, data: d || {}, ms: ms || 0, at: new Date(t0 + m * 60000).toISOString() }, extra || {}); };
      var evs = [ev(0, 'hub', 'open', { ref: '' }, 0, { city: 'Irvine', region: 'California', ua: 'iPhone' }), ev(1, 'hub', 'tick', {}, 95000), ev(2, 'hub', 'click', { text: 'The Upside Salary: ethos and how it works' }), ev(2, 'compensation', 'open', {}, 0, { city: 'Irvine', region: 'California', ua: 'iPhone' }), ev(4, 'compensation', 'depth', { pct: 50, sec: 'x:How we pay' }), ev(6, 'compensation', 'copy', { text: '25% of the first 3 months' }), ev(7, 'compensation', 'tick', {}, 520000), ev(9, 'compensation', 'away', { sec: 'x:Calculator' }), ev(12, 'compensation', 'back', {}), ev(13, 'compensation', 'shot', { keys: 'cmd+shift+4' }), ev(610, 'agreement', 'open', {}, 0, { city: 'Irvine', region: 'California', ua: 'Mac' }), ev(611, 'agreement', 'tick', {}, 410000), ev(618, 'agreement', 'sign_draw'), ev(619, 'agreement', 'signed'), ev(-2, '', 'sms_out', { text: "Hey Jordan, it's Marcus Hale with Local AI Registry and Lumis. Welcome aboard! Steve just sent your custom onboarding package to your email.\n\nReply YES and I'll text your package here too, plus my contact card so you can save me." }), ev(-1, '', 'sms_in', { text: 'Yes!' }), ev(-1, '', 'sms_out', { text: "Here's your custom onboarding package, Jordan: https://salesops.localairegistry.com/join/?t=demo" }), ev(-1, '', 'sms_out', { text: "Hey Jordan! I'm Marcus Hale, your dedicated sales support...", card: true }), ev(0, '', 'sms_read', {})];
      return { invite: inv[0], events: evs, signature: { legal_name: 'Jordan A. Rivera', signed_at: new Date(t0 + 619 * 60000).toISOString(), ip: '203.0.113.7', agreement_sha256: 'a1b2c3d4e5f6a7b8' }, link: location.origin + '/join/?t=demo', sms: 'Welcome text', congrats_sms: 'Congrats text' };
    }
    if (path === 'ob-invite') return { invite: { id: 'z', terms: JSON.parse(opts.body).terms, name: $('iname').value, email: $('iemail').value, phone: $('iphone').value, emp_type: $('itype').value, role: $('irole').value, email_sent: true, sms_sent: !!$('iphone').value, sent_at: new Date().toISOString(), stage: 'invited' }, link: location.origin + '/join/?t=demo', sms: 'Welcome text' };
    return { ok: true };
  }
  boot();
})();
