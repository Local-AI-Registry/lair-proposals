(function () {
  var API = 'https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/';
  var DEMO = /[?&]demo=1/.test(location.search);
  var $ = function (id) { return document.getElementById(id); };
  var sess = null; try { sess = localStorage.getItem('ob_sess'); } catch (e) {}
  var DATA = { invites: [] }, FILTER = 'all';
  var PAGES = [['hub', 'Hub'], ['company', 'Company'], ['culture', 'Culture book'], ['compensation', 'Pay'], ['training', 'Sales 101'], ['agreement', 'Agreement']];
  var initials = function (n) { return String(n || '?').trim().split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); };
  var COLORS = ['#1F4FE0', '#FF5A3C', '#0B1A2E', '#2E9E5B', '#7A4FE0', '#B7791F'];
  var color = function (n) { var h = 0; String(n || '').split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return COLORS[h % COLORS.length]; };
  var byName = function (i) { return i.invited_by_name || i.invited_by_email || 'Unknown'; };
  var av = function (n) { return '<span class="av" style="background:' + color(n) + '">' + esc(initials(n)) + '</span>'; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // Turn URLs in already-escaped text into tappable links: https://..., www.... and bare domains like salesops.localairegistry.com/join/?t=...
  var linkify = function (h) {
    return String(h).replace(/(^|[\s(>])((?:https?:\/\/|www\.)[^\s<]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|io|co|ai|app|us)(?:\/[^\s<]*)?)/gi, function (m, pre, url) {
      var trail = (url.match(/[.,!?;:)]+$/) || [''])[0]; url = url.slice(0, url.length - trail.length);
      var href = /^https?:/i.test(url) ? url : 'https://' + url;
      return pre + '<a class="tlink" href="' + href + '" target="_blank" rel="noopener">' + url + '</a>' + trail;
    });
  };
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
  function teamDom(i) { return /@(localairegistry|lumiscognition)\.com$/i.test(String(i.email || '')); }
  function teamText(i) {
    if (teamDom(i)) return 'Can sign in here with ' + esc(i.email) + ' (team email).';
    return i.team ? 'Can sign in here with ' + esc(i.email) + ' to invite and manage reps.' : 'Rep view only. Turn this on if they should invite and manage reps here too.';
  }
  function smsHref(phone, body) { var ios = /iPhone|iPad|Mac/i.test(navigator.userAgent); return 'sms:' + (phone || '') + (ios ? '&' : '?') + 'body=' + encodeURIComponent(body); }

  /* ---------- sign in ---------- */
  function showGate() { $('gate').hidden = false; $('app').hidden = true; document.body.classList.remove('ib-on'); }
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
      DATA = j; $('gate').hidden = true; $('app').hidden = false; document.body.classList.add('ib-on');
      $('mename').textContent = first(j.me.name) || j.me.email;
      if (j.me.picture) { $('meimg').src = j.me.picture; $('meimg').hidden = false; } else $('meimg').hidden = true;
      render(); capNote();
      if (ONLY) { document.body.classList.add('inv-only'); openInv(true); return; }
      var q0 = new URLSearchParams(location.search), dp = q0.get('p'); show(dp || q0.get('demo') ? 'inbox' : q0.get('view') === 'pipe' ? 'pipe' : 'agents'); if (dp && DATA.invites.some(function (v) { return v.id === dp; })) { FILTER = 'all'; render(); select(dp); }
    }).catch(function (e) { if (!sess) showGate(); else { $('gerr').textContent = e.message; showGate(); } });
  }
  function status(i, now) {
    if (i.signed_at) return { k: 'signed', t: 'Signed ' + ago(i.signed_at, now), c: 'good' };
    if (i.first_open_at) return { k: 'opened', t: 'Opened ' + span(i.sent_at, i.first_open_at) + ' after sending', c: '' };
    var h = (new Date(now) - new Date(i.sent_at)) / 36e5;
    return { k: 'unopened', t: 'Not opened · ' + span(i.sent_at, now), c: h > 48 ? 'bad' : 'warn' };
  }
  var SEL = null, VIEW = 'agents', DET = null;
  function lastAct(i) { var t = (i.texts || []).filter(function (e) { return /sms_(in|out)/.test(e.type); }).map(function (e) { return e.at; }); return [i.last_seen_at, i.signed_at, i.sent_at].concat(t).filter(Boolean).sort().pop(); }
  function unread(i) { var t = (i.texts || []).filter(function (e) { return /sms_(in|out)/.test(e.type); }); return t.length && t[t.length - 1].type === 'sms_in'; }
  function bucket(i, now) { if (i.archived) return 'canceled'; var c = insight(i, now)[0].c; return c === 'amber' || c === 'red' ? 'nudge' : ''; }
  function render() {
    var now = DATA.now || new Date().toISOString(), all = DATA.invites || [], inv = all.filter(function (i) { return !i.archived; });
    // Pipeline view numbers
    var n = { all: inv.length, unopened: 0, opened: 0, signed: 0 };
    inv.forEach(function (i) { var s = status(i, now).k; n[s]++; if (s === 'signed') n.opened++; });
    Object.keys(n).forEach(function (k) { $('k-' + k).textContent = n[k]; });
    var steps = [['Invited', inv.length], ['Opened', inv.filter(function (i) { return i.first_open_at; }).length], ['Read the pay page', inv.filter(function (i) { return i.pages && i.pages.compensation; }).length], ['Opened agreement', inv.filter(function (i) { return i.pages && i.pages.agreement; }).length], ['Signed', n.signed]];
    $('funnel').innerHTML = steps.map(function (s) { var p = inv.length ? Math.round(s[1] / inv.length * 100) : 0; return '<div class="fr"><span>' + s[0] + '</span><i><b style="width:' + p + '%"></b></i><em>' + s[1] + '</em></div>'; }).join('');
    var by = {}; inv.forEach(function (i) { var k = byName(i); by[k] = by[k] || { n: 0, o: 0, s: 0 }; by[k].n++; if (i.first_open_at) by[k].o++; if (i.signed_at) by[k].s++; });
    var fbv = $('fby').value;
    $('fby').innerHTML = '<option value="">Invited by anyone</option>' + Object.keys(by).sort().map(function (k) { return '<option' + (k === fbv ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('');
    $('byw').innerHTML = '<div class="byr hd"><span>Invited by</span><em>Sent</em><em>Opened</em><em>Signed</em></div>' + Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; }).map(function (k) { return '<div class="byr"><span class="who">' + av(k) + '<b>' + esc(k) + '</b></span><em>' + by[k].n + '</em><em>' + by[k].o + '</em><em>' + by[k].s + '</em></div>'; }).join('');
    // Inbox counts and list
    var cnt = { all: inv.length, nudge: 0, unopened: n.unopened, opened: inv.filter(function (i) { return i.first_open_at && !i.signed_at; }).length, signed: n.signed, canceled: all.length - inv.length };
    inv.forEach(function (i) { if (bucket(i, now) === 'nudge') cnt.nudge++; });
    Object.keys(cnt).forEach(function (k) { var el = $('c-' + k); if (el) el.textContent = cnt[k] || ''; });
    document.querySelectorAll('#fchips [data-f]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-f') === FILTER); b.hidden = b.getAttribute('data-f') === 'canceled' && !cnt.canceled; });
    var q = $('q').value.toLowerCase(), fb = $('fby').value;
    var list = all.filter(function (i) {
      if (FILTER === 'canceled') { if (!i.archived) return false; } else if (i.archived) return false;
      var s = status(i, now).k;
      if (FILTER === 'nudge' && bucket(i, now) !== 'nudge') return false;
      if (FILTER === 'unopened' && s !== 'unopened') return false;
      if (FILTER === 'opened' && !(i.first_open_at && !i.signed_at)) return false;
      if (FILTER === 'signed' && s !== 'signed') return false;
      if (fb && byName(i) !== fb) return false;
      if (q && (i.name + ' ' + i.email + ' ' + (i.phone || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) { return (unread(b) - unread(a)) || String(lastAct(b)).localeCompare(String(lastAct(a))); });
    $('empty').hidden = list.length > 0;
    function flags(i) {
      if (i.archived || !i.signed_at) return '';
      var miss = (i.milestones || []).filter(function (m) { return m.missed; }).pop(), pend = i.score && i.score.pending;
      return (pend ? ' <em class="flag go">Close to confirm</em>' : '') + (miss ? ' <em class="flag late">Missed: ' + esc(m2(miss.label)) + '</em>' : '');
    }
    function m2(l) { return String(l).replace(/^First /, 'first '); }
    $('rows').innerHTML = list.map(function (i) {
      var x = insight(i, now)[0], la = lastAct(i), t = (i.texts || []).filter(function (e) { return /sms_(in|out)/.test(e.type); }).pop();
      var snip = t ? (t.type === 'sms_in' ? '' : 'Zara: ') + t.text : x.t;
      return '<button type="button" class="pr' + (i.id === SEL ? ' on' : '') + (unread(i) ? ' unread' : '') + '" data-id="' + i.id + '">' + av(i.name) +
        '<span class="prm"><span class="prt"><b>' + esc(i.name) + '</b><time>' + (la ? ago(la, now) : '') + '</time></span>' +
        '<span class="prs"><i class="dot ' + x.c + '"></i>' + esc(i.archived ? 'Canceled' : x.h) + flags(i) + '</span><span class="prx">' + esc(snip) + '</span></span>' + (unread(i) ? '<span class="badge" aria-label="New reply"></span>' : '') + '</button>';
    }).join('');
    if (SEL && !all.some(function (i) { return i.id === SEL; })) { SEL = null; }
    if (!SEL && list.length && !mq.matches) select(list[0].id);
    document.body.classList.toggle('ib-sel', !!SEL);
  }
  function thread(evs) {
    var t = (evs || []).filter(function (e) { return /^sms_/.test(e.type); });
    if (!t.length) return '<p class="cs">No texts yet.</p>';
    var lastOut = -1; t.forEach(function (e, k) { if (e.type === 'sms_out') lastOut = k; });
    var read = t.some(function (e) { return e.type === 'sms_read'; }), deliv = t.some(function (e) { return e.type === 'sms_delivered'; });
    var html = t.map(function (e, k) {
      var tm = new Date(e.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), d = e.data || {};
      if (e.type === 'sms_out' || e.type === 'sms_fail') return '<div class="bub out' + (e.type === 'sms_fail' ? ' fail' : '') + '"><p>' + linkify(esc(d.text || '')).replace(/\n/g, '<br>') + (d.card ? '<span class="vc">&#128100; Contact card: Zara Fontaine</span>' : '') + '</p><time>' + tm + (e.type === 'sms_fail' ? ' · did not send' : k === lastOut ? (read ? ' · Read' : deliv ? ' · Delivered' : ' · Sent') : '') + '</time></div>';
      if (e.type === 'sms_in') return '<div class="bub in"><p>' + linkify(esc(d.text || '')) + '</p><time>' + tm + '</time></div>';
      return '';
    }).join('');
    return '<div class="thread">' + html + '</div><p class="cs">Their link goes out on its own once they reply. Replies also ping Slack.</p>';
  }
  // What Zara remembers about this rep: the profile she rewrites after every conversation (texts and the app).
  // How the rep uses Sales Ops after signing: last visit, active days, time per tab, training read and passed.
  // Live AI audits: the training checklist, and the team's sign-off after a practice audit with Bridgette.
  function audBox(a, i) {
    if (!a) return '';
    var left = a.reqs.filter(function (r) { return !r.done; });
    var head = a.cleared ? 'Live AI audits: cleared' + (a.cleared_by ? ' by ' + esc(a.cleared_by) : '') : a.trained ? 'Live AI audits: training done, ready for a practice audit' : 'Live AI audits: locked (' + (a.reqs.length - left.length) + ' of ' + a.reqs.length + ' done)';
    return '<details class="mmem' + (a.trained && !a.cleared ? ' cold' : '') + '"><summary>' + head + '</summary><dl>' + a.reqs.map(function (r) { return '<dt>' + (r.done ? '\u2713 Done' : 'Not yet') + '</dt><dd>' + esc(r.t) + '</dd>'; }).join('') + '</dl>' +
      '<p class="maud">' + (a.cleared ? '<button type="button" class="dsave" data-audclear="' + esc(i.id) + '" data-on="0">Turn off live audits</button>' : '<button type="button" class="cta" data-audclear="' + esc(i.id) + '" data-on="1"' + (a.trained ? '' : ' title="They haven\u2019t finished the training yet"') + '>Cleared for audits</button>' + (a.trained ? '' : '<span>You can still clear them early. The training isn\u2019t done yet.</span>')) + '</p></details>';
  }
  function useBox(u, i) {
    if (!u || (i && i.profile && i.profile.held)) return '';
    var rows = [['Last on Sales Ops', u.last_seen_ago], ['Active days', u.days_active_14 + ' of the last 14 \u00b7 ' + u.visits_30 + ' visits in 30 days'], ['Last 7 days', u.minutes_7 + ' min' + (u.by_area && u.by_area.length ? ': ' + u.by_area.map(function (a) { return a[0] + ' ' + a[1]; }).join(', ') : '')],
      ['Training', (u.courses && u.courses.length ? u.courses.map(function (c) { return c[0] + ' ' + c[1] + '/' + c[2]; }).join(' \u00b7 ') : 'No courses opened') + (u.passed && u.passed.length ? ' \u00b7 ' + u.passed.length + ' passed' : '')],
      ['Quizzes', (u.quizzes || []).slice(-4).join(' \u00b7 ')], ['Pages read', (u.pages || []).map(function (p) { return p[0] + ' ' + p[1] + '%'; }).join(', ')]].filter(function (r) { return r[1]; });
    var cold = !u.last_seen || /never|([4-9]|\d\d) days/.test(u.last_seen_ago);
    return '<details class="mmem' + (cold ? ' cold' : '') + '"' + (cold ? ' open' : '') + '><summary>Sales Ops usage' + (cold ? ' \u00b7 hasn\u2019t been back' : '') + '</summary><dl>' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl></details>';
  }
  function memBox(m) {
    m = m || {}; var rows = [['Who they are', m.summary], ['Goals', m.goals], ['Strengths', m.strengths], ['Working on', m.struggles], ['Said they\u2019d do', (m.commitments || []).map(function (c) { return c.what + (c.due ? ' (by ' + c.due + ')' : ''); })], ['Already taught', m.taught], ['Teaching next', m.next_lesson], ['Coaching style', m.style], ['Facts', m.facts]]
      .filter(function (r) { return r[1] && (Array.isArray(r[1]) ? r[1].length : String(r[1]).trim()); });
    if (!rows.length) return '';
    return '<details class="mmem"><summary>What Zara remembers</summary><dl>' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(Array.isArray(r[1]) ? r[1].join(' \u00b7 ') : r[1]) + '</dd>'; }).join('') + '</dl></details>';
  }
  function pkgLink(i) { return i.link || ('https://salesops.localairegistry.com/join/?t=' + i.token); }
  // Previews open with a read-only key of their own (from ob-detail), never the rep's personal link. Demo data has no key.
  function pvLink(i, path) { return i.pv ? 'https://salesops.localairegistry.com/join/' + (path || '') + '?t=' + encodeURIComponent(i.pv) + '&pv=1' : pkgLink(i).replace('/join/?', '/join/' + (path || '') + '?') + '&pv=1'; }
  function preview(i) { window.open(pvLink(i), '_blank', 'noopener'); }
  function invText(i) { return first(i.name) + ', welcome to Local AI Registry and Lumis. This is the beginning of the rest of your life. Your custom onboarding package is ready: ' + pkgLink(i); }
  function congrats(i) { return 'Congrats ' + first(i.name) + ", you're officially in! Look out for Bridgette (sales training) and Eric (payments, setup and access). They'll be in touch soon."; }
  $('fchips').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; FILTER = b.getAttribute('data-f'); render(); });
  $('q').addEventListener('input', render); $('fby').addEventListener('change', render);
  $('rows').addEventListener('click', function (e) { var b = e.target.closest('.pr'); if (!b) return; select(b.getAttribute('data-id')); });
  /* AI credit card (Pipeline tab): estimated Gemini balance, burn rate and run-out date. */
  function aiCard() {
    var money = function (v) { return '$' + (Math.round(v * 100) / 100).toFixed(2); };
    api('ob-ai-status').then(function (f) {
      $('ai-bal').textContent = f.balance == null ? 'Not logged' : money(f.balance);
      $('ai-day').textContent = money(f.perDay || 0);
      $('ai-left').textContent = f.daysLeft == null ? (f.balance == null ? 'Log a top-up' : 'No spend yet') : (f.daysLeft < 1 ? 'Today' : Math.floor(f.daysLeft) + ' days' + (f.runsOut ? ' (' + f.runsOut + ')' : ''));
      $('ai-calls').textContent = f.calls || 0;
      $('ai-left').parentNode.classList.toggle('low', f.daysLeft != null && f.daysLeft <= 10);
      var e = f.lastError; $('ai-err').hidden = !(e && /prepay|credit|billing|quota|exhaust/i.test(e.err || '') && Date.now() - new Date(e.at).getTime() < 864e5);
      if (!$('ai-err').hidden) $('ai-err').textContent = 'Gemini is out of credit right now. Zara auto-replies and the AI check are paused until you top up.';
      $('ai-auto').textContent = f.auto ? 'Zara auto-replies are on. If anyone on the team replies from the console, Zara stays quiet for 30 minutes.' : 'Zara auto-replies are off.';
    }).catch(function () {});
  }
  if ($('aitop')) $('aitop').onsubmit = function (e) {
    e.preventDefault(); var v = +$('ai-usd').value; if (!(v > 0)) { $('ai-usd').focus(); return; }
    var b = this.querySelector('.cta'); b.textContent = 'Saving...';
    api('ob-ai-topup', { method: 'POST', body: JSON.stringify({ usd: v }) }).then(function () { b.textContent = 'Logged'; $('ai-usd').value = ''; aiCard(); setTimeout(function () { b.textContent = 'Log top-up'; }, 1600); }).catch(function () { b.textContent = 'Log top-up'; });
  };
  var ONLY = /[?&]invite=1/.test(location.search);
  function show(v) { VIEW = v; if (v === 'pipe') aiCard(); document.querySelectorAll('.ibtabs [data-view]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-view') === v); }); $('vagents').hidden = v !== 'agents'; $('vinbox').hidden = v !== 'inbox'; $('vpipe').hidden = v !== 'pipe'; $('invopen').parentNode.hidden = v !== 'inbox'; if (v === 'agents') agents(); }
  document.querySelectorAll('.ibtabs [data-view]').forEach(function (b) { b.onclick = function () { show(b.getAttribute('data-view')); }; });
  // Zara's card on the front page: the same living picture as her own page.
  var ZL = null, POSES = { text: 'text', email: 'email', research: 'research', hobby: 'hobby', read: 'email', off: 'off' };
  function agents() {
    if (DEMO || !$('agpic')) return;
    api('ob-zara', { method: 'POST', body: '{}' }).then(function (d) {
      var n = d.now || {}, off = !d.working, line = off ? (d.holiday ? 'Off for ' + d.holiday : 'Off the clock. Back at 9 Pacific') : (n.line || 'At my desk'), w = (d.asks || []).length + (d.can || []).filter(function (c) { return !c.on && !c.soon; }).length;
      $('agline').textContent = line; $('agneed').hidden = !w; $('agneed').textContent = w + (w === 1 ? ' thing needs you' : ' things need you');
      if (window.ZaraLive) { ZL = ZL || window.ZaraLive($('agpic'), 'zara/'); ZL.pose(off ? 'off' : POSES[n.doing] || 'think', line); }
    }).catch(function (e) { $('agline').textContent = e.message; });
  }
  document.querySelectorAll('.kpi').forEach(function (b) { b.onclick = function () { FILTER = { all: 'all', unopened: 'unopened', opened: 'opened', signed: 'signed' }[b.getAttribute('data-f')] || 'all'; document.querySelector('.ibtabs [data-view="inbox"]').click(); render(); }; });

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
  function resetInv() { ['iname', 'iemail', 'iphone', 'inote'].forEach(function (id) { $(id).value = ''; $(id).classList.remove('bad'); }); document.querySelectorAll('#invform .ferr').forEach(function (e) { e.textContent = ''; }); setPreset('reg'); setType('1099'); document.querySelectorAll('#invform details').forEach(function (d) { d.open = false; }); }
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
    var p = []; if (t.pct_intro && t.intro_months) p.push(t.pct_intro + '% of the first ' + t.intro_months + ' months on deals they close' + (t.intro_solo ? ' on their own' : ''));
    p.push(t.pct_lead + '% on everything they bring in'); if (t.bonus_team || t.bonus_solo) p.push('$' + (+t.bonus_team).toLocaleString() + ' on day 91, or $' + (+t.bonus_solo).toLocaleString() + ' if they close it'); if (t.pct_meet) p.push((t.pct_lead + t.pct_meet) + '% closing with us'); if (t.pct_close) p.push(T.total(t) + '% closing solo');
    if (t.pct_lumis) p.push(t.pct_lumis + '% on Lumis brands'); return p.join(', ');
  }
  function review() {
    var t = readTerms('i'), pb = document.querySelector('#invform .kind[data-preset="' + LASTP + '"] b'), pv = T.clean(PRESETS[LASTP] || {}), edited = ['pct_lead', 'bonus_team', 'bonus_solo', 'pct_meet', 'pct_close', 'pct_intro', 'intro_months', 'intro_solo', 'pct_lumis', 'lumis_months'].some(function (k) { return +pv[k] !== +t[k]; }), kind = (pb ? pb.textContent : 'Custom pay') + (edited ? ' (edited)' : '');
    var rows = [['Name', $('iname').value], ['Email', $('iemail').value], ['Mobile', $('iphone').value || 'None, email only'], ['Role', kind + ' · ' + $('itype').value], ['Title', $('ititle').value || $('ititlesel').value], ['Reports to', $('ireports').selectedOptions[0].textContent], ['Pay', payPlain(t)]];
    var go = { Name: 1, Email: 1, Mobile: 1, Role: 2, Title: 3, 'Reports to': 3, Pay: 3 };
    $('review').innerHTML = rows.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b>' + (go[r[0]] ? '<button type="button" class="redit" data-goto="' + go[r[0]] + '"' + (r[0] === 'Pay' ? ' data-open="pct"' : '') + '>Edit</button>' : '') + '</div>'; }).join('') +
      (isExt() ? '<p class="cs">Zara says hello' + ($('iphone').value ? ' by text and email' : ' by email') + ' and sends their dashboard. Nothing to&nbsp;sign.</p>' : '<p class="cs">They get a branded welcome email' + ($('iphone').value ? ' and two texts, a welcome and an intro from Zara,' : '') + ' with their own onboarding&nbsp;package.</p>');
  }
  $('invopen').onclick = function () { openInv(true); };
  $('fab').onclick = function () { openInv(true); };
  $('invclose').onclick = function () { openInv(false); };
  $('idone').onclick = function () { if (ONLY) { parent.postMessage('invite-done', location.origin); return; } openInv(false); };
  $('ianother').onclick = function () { resetInv(); capNote(); goStep(1); };
  $('inext').onclick = function () {     if (STEP === 1 && !step1ok()) return;
    if (STEP === 2) { $('ierr').textContent = isExt() && !$('iext').value ? 'Pick the date they signed.' : ''; if ($('ierr').textContent) return; }
    goStep(STEP + 1); };
  $('iback').onclick = function () { goStep(Math.max(1, STEP - 1)); };
  $('review').addEventListener('click', function (e) { var b = e.target.closest('[data-goto]'); if (!b) return; var n = +b.getAttribute('data-goto'); goStep(n); if (b.getAttribute('data-open') === 'pct') { var d = document.querySelector('#iterms details.tadv'); if (d) { d.open = true; setTimeout(function () { d.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); } } });
  $('invform').addEventListener('click', function (e) { if (e.target === $('invform')) openInv(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('invform').classList.contains('open')) openInv(false); if (e.key === 'Enter' && $('invform').classList.contains('open') && STEP < 4 && e.target.tagName === 'INPUT') { e.preventDefault(); $('inext').click(); } });
  document.querySelectorAll('#invform .kind').forEach(function (k) { k.addEventListener('click', function () { $('irole').value = 'Sales rep'; }); });
  document.querySelectorAll('#invform .seg [data-type]').forEach(function (b) { b.onclick = function () { setType(b.getAttribute('data-type')); }; });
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
      if (f[2] === 'yn') { lab.className = 'wide tyn'; lab.innerHTML = '<span class="tf"><input type="checkbox" id="' + pre + 't_' + k + '" data-k="' + k + '"> ' + esc(f[1]) + '</span>' + (f[7] ? '<span class="thelp">' + esc(f[7]) + '</span>' : ''); groups[g].appendChild(lab); lab.querySelector('input').checked = !!+vals[k]; return; }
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
    T.fields.forEach(function (f) { var el = $(pre + 't_' + f[0]); if (el) o[f[0]] = el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.value; });
    if (pre === 'i') { o.title = $('ititle').value.trim(); o.reports_to = $('ireports').value; }
    if (pre === 'e') { o.title = $('etitle').value.trim(); o.reports_to = $('ereports').value.trim(); }
    if (pre === 'i' && isExt()) Object.assign(o, PRESETS[LASTP], { title: o.title, reports_to: o.reports_to });
    if (pre === 'e' && DET && DET.invite && (DET.invite.terms || {}).kept) o.kept = 1;
    return T.clean(o);
  }
  function setTitle(v) {
    var sel = $('ititlesel'), has = [].some.call(sel.options, function (o) { return o.value === v; });
    sel.value = has ? v : '__other'; $('ititle').value = v; $('ititlew').hidden = has;
  }
  $('ititlesel').addEventListener('change', function () { var v = this.value; $('ititlew').hidden = v !== '__other'; $('ititle').value = v === '__other' ? '' : v; if (v === '__other') $('ititle').focus(); });
  var PRESETS = {
    asc: { pct_lead: 2.5, bonus_team: 250, bonus_solo: 1000, pct_meet: 0, pct_close: 0, pct_intro: 0, intro_months: 0, intro_solo: 0, pct_lumis: 10, lumis_months: 12, title: 'Associate Practice Growth Partner' },
    reg: { pct_lead: 5, bonus_team: 500, bonus_solo: 1500, pct_meet: 0, pct_close: 0, pct_intro: 0, intro_months: 0, intro_solo: 0, pct_lumis: 10, lumis_months: 12, title: 'Practice Growth Partner' },
    sen: { pct_lead: 5, bonus_team: 750, bonus_solo: 2000, pct_meet: 0, pct_close: 0, pct_intro: 0, intro_months: 0, intro_solo: 0, pct_lumis: 10, lumis_months: 12, title: 'Senior Practice Growth Partner' }
  };
  // Deals signed before this platform. Same pay, no new agreement: Zara just says hello and sends the dashboard.
  var K0 = { kept: 1, bonus_team: 0, bonus_solo: 0, pct_meet: 0, pct_close: 0, pct_intro: 0, intro_months: 0, intro_solo: 0, pct_lumis: 0, title: 'Referral Partner' };
  PRESETS.k555 = Object.assign({}, K0, { pct_lead: 5, pct_meet: 5, pct_close: 5 });
  PRESETS.k15 = Object.assign({}, K0, { pct_lead: 15 });
  PRESETS.k5 = Object.assign({}, K0, { pct_lead: 5 });
  function isExt() { return /^k/.test(LASTP); }
  var LASTP = 'reg';
  function setPreset(which) {
    LASTP = PRESETS[which] ? which : 'reg';
    if ($('iextw')) { $('iextw').hidden = !isExt(); $('iext').max = new Date().toLocaleDateString('en-CA'); if (!isExt()) $('iext').value = ''; }
    $('ibtn').textContent = isExt() ? 'Add them and say hello' : 'Send their onboarding package';
    document.querySelectorAll('#iterms details.tadv').forEach(function (d) { d.hidden = isExt(); });
    var v = T.clean(PRESETS[LASTP]);
    termInputs('i', v, { main: $('tmain'), adv: $('tadv') });
    setTitle(v.title);
    document.querySelectorAll('[data-preset]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-preset') === which); });
    sumTerms();
  }
  function sumTerms() {
    var t = readTerms('i'), m = function (p) { return '$' + Math.round(50 * p).toLocaleString(); }, L = [];
    var bonus = t.pct_intro > 0 && t.intro_months > 0, bn = bonus ? ' (' + t.pct_intro + '% for the first ' + t.intro_months + ' month' + (t.intro_months > 1 ? 's' : '') + ', ' + m(t.pct_intro) + ' a month)' : '';
    L.push('<b>Brings in a client:</b> ' + t.pct_lead + '%, ' + m(t.pct_lead) + ' a month');
    if (t.bonus_team || t.bonus_solo) L.push('<b>Client still paying on day 91:</b> $' + (+t.bonus_team).toLocaleString() + ' once, or $' + (+t.bonus_solo).toLocaleString() + ' if they closed it on their own');
    if (bonus && (t.intro_solo || (!t.pct_meet && !t.pct_close))) L.push('<b>Closes ' + (t.intro_solo ? 'on their own' : 'it') + ':</b> ' + t.pct_intro + '% for the first ' + t.intro_months + ' month' + (t.intro_months > 1 ? 's' : '') + ' (' + m(t.pct_intro) + ' a month), then ' + t.pct_lead + '%');
    if (t.pct_meet) L.push('<b>Closes with Aneesh or Steve:</b> ' + (t.pct_lead + t.pct_meet) + '%, ' + m(t.pct_lead + t.pct_meet) + ' a month' + bn);
    if (t.pct_close) L.push('<b>Closes on their own:</b> ' + T.total(t) + '%, ' + m(T.total(t)) + ' a month' + bn);
    if (t.pct_lumis) L.push('<b>Brings in a Lumis brand:</b> ' + t.pct_lumis + '% of what the brand pays');
    $('tsum').innerHTML = '<span class="tsh">On a $5,000 a month client, for as long as it stays:</span>' + L.map(function (x) { return '<span class="tsl">' + x + '</span>'; }).join('');
  }
  if ($('iterms')) {
    setPreset('reg');
    document.querySelectorAll('[data-preset]').forEach(function (b) { b.addEventListener('click', function () { setPreset(b.getAttribute('data-preset')); }); });
    $('iterms').addEventListener('input', function (e) {
      var el = e.target;
      // Hard limits: a value outside the allowed range is pulled back right away, with a note saying why.
      if (el.type === 'number' && el.value !== '') { var v = +el.value, lo = +el.min, hi = +el.max, n = Math.min(hi, Math.max(lo, v)); var note = el.closest('label').querySelector('.tlim');
        if (n !== v) { el.value = n; if (note) { note.classList.add('hit'); note.textContent = (v > hi ? 'Max is ' : 'Min is ') + (v > hi ? hi : lo) + (el.closest('label').querySelector('.u') && el.closest('label').querySelector('.u').textContent === '%' ? '%' : '') + '. Set to that.'; clearTimeout(el._t); el._t = setTimeout(function () { note.classList.remove('hit'); note.textContent = lo + ' to ' + hi + (el.closest('label').querySelector('.u') && el.closest('label').querySelector('.u').textContent === '%' ? '%' : ''); }, 2200); } } }
      if (el.closest('#tmain')) { document.querySelectorAll('[data-preset]').forEach(function (b) { b.classList.remove('on'); }); $('ikindnote') && ($('ikindnote').hidden = false); }
      sumTerms();
    });
    $('iterms').addEventListener('change', function (e) { var el = e.target; if (el.type === 'number' && el.value === '') el.value = el.min; if (el.type === 'number' && el.value !== '') { var n = Math.min(+el.max, Math.max(+el.min, +el.value)); if (n !== +el.value) el.value = n; } sumTerms(); });
  }
  $('invform').addEventListener('submit', function (e) {
    e.preventDefault(); $('ierr').textContent = '';
    var b = { name: $('iname').value.trim(), email: $('iemail').value.replace(/\s/g, '').toLowerCase(), phone: $('iphone').value.trim(), emp_type: $('itype').value, role: $('irole').value, notes: $('inote').value.trim(), terms: readTerms('i') };
    if (isExt()) b.ext = { signed: $('iext').value, where: 'PandaDoc' };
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
      li.push(j.invite.email_sent ? ['ok', 'Email sent to ' + esc(j.invite.email) + (j.invite.profile && j.invite.profile.ext ? ' with their dashboard link.' : ' with their package link.')] : ['no', 'The email did not send. Check the address, then use Resend.']);
      if (j.invite.phone) li.push(j.invite.sms_sent ? ['ok', 'Zara texted ' + f + ' to say hi. When ' + f + ' replies, ' + (j.invite.profile && j.invite.profile.ext ? 'their dashboard' : 'the package') + ' link and her contact card go out on their own.'] : ['no', 'The text did not go out. Use Resend from their details.']);
      else li.push(['na', 'No phone number, so no text. Email only.']);
      $('sentmsg').textContent = f.replace(/&amp;/g, '&') + ' is on the list. Nothing else to do.';
      $('sentlist').innerHTML = li.map(function (x) { return '<li class="' + x[0] + '"><i>' + (x[0] === 'ok' ? '&#10003;' : x[0] === 'no' ? '!' : '&ndash;') + '</i><span>' + x[1] + '</span></li>'; }).join('');
      DATA.invites.unshift(Object.assign({ pages: {}, texts: [], link: j.link }, j.invite)); FILTER = 'all'; render(); select(j.invite.id); capNote(); resetInv();
    }).catch(function (x) { $('ierr').textContent = x.message; }).finally(function () { $('ibtn').disabled = false; $('ibtn').textContent = isExt() ? 'Add them and say hello' : 'Send their onboarding package'; });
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
    if (i.profile && i.profile.held) return [{ c: 'gray', h: 'Not contacted yet', t: i.signed_at ? 'Already signed. Tap Say hello and Zara sends one text and one email with their dashboard.' : 'Hasn\u2019t signed yet. Tap Say hello and Zara sends their package to sign.' }];
    if (i.signed_at && i.profile && i.profile.ext) return [{ c: i.first_open_at ? 'green' : 'blue', h: i.first_open_at ? 'On the dashboard' : 'Zara said hello', t: 'Signed ' + new Date(i.signed_at).toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' in ' + i.profile.ext.where + '. Their pay stays the same.' }];
    if (i.signed_at) {
      if (min < 5) out.push({ c: 'amber', h: 'Signed without reading', t: 'Only ' + dur(ms) + ' on the package before signing. Have Bridgette walk them through Sales 101 before their first call.' });
      else out.push({ c: 'green', h: 'Signed and did the reading', t: 'Read ' + seen + ' of ' + PAGES.length + ' pages. Ready for training with Bridgette and setup with Eric.' });
    } else if (!i.first_open_at) {
      if (hrs < 24) out.push({ c: 'gray', h: 'Just sent', t: 'Give it a day. Zara already said hi by text.' });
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
  /* ---------- selected person: middle (texts + activity) and right (profile + insights) ---------- */
  function tlItems(i, evs) {
    var out = [{ at: i.sent_at, k: 'sys', h: (i.profile && i.profile.held ? 'Added by ' : 'Invited by ') + esc(byName(i)) + (i.profile && i.profile.held ? '. Nothing was sent.' : ''), sub: esc(T.clean(i.terms).title) + ' · ' + esc(i.role) + ' · ' + esc(i.emp_type) }];
    var sess = {};
    evs.forEach(function (e) {
      if (/^mail_/.test(e.type)) { out.push({ at: e.at, k: 'sys', h: (e.type === 'mail_out' ? 'Emailed: ' : 'Email didn\u2019t send: ') + esc((e.data || {}).subject || ''), sub: esc((e.data || {}).to || '') }); return; }
      if (e.type === 'call_log') { out.push({ at: e.at, k: 'sys', h: 'Call: ' + esc((e.data || {}).how || ''), sub: esc([(e.data || {}).by, (e.data || {}).note].filter(Boolean).join('. ')) }); return; }
      if (/^sms_/.test(e.type)) { if (/sms_(out|in|fail)/.test(e.type)) out.push({ at: e.at, k: e.type, e: e }); return; }
      (sess[e.sid] = sess[e.sid] || []).push(e);
    });
    Object.keys(sess).forEach(function (sid) {
      var L = sess[sid], o = L.find(function (e) { return e.type === 'open'; }) || L[0], pages = [], read = 0, bits = [];
      L.forEach(function (e) {
        if (e.type === 'open' && pages.indexOf(PN[e.page] || e.page) < 0) pages.push(PN[e.page] || e.page);
        if (e.type === 'outlink' && e.data && e.data.key) pages.push(PN[e.data.key] || e.data.key);
        if (e.type === 'tick') read += e.ms || 0;
        if (e.type === 'click' && e.data && e.data.text) bits.push('Clicked "' + esc(e.data.text) + '"');
        if (e.type === 'copy' && e.data && e.data.text) bits.push('<span class="hot">Copied "' + esc(String(e.data.text).slice(0, 90)) + '"</span>');
        if (e.type === 'shot' || e.type === 'print') bits.push('<span class="hot">' + (e.type === 'shot' ? 'Screenshot shortcut' : 'Printed or saved PDF') + '</span>');
      });
      var signed = L.some(function (e) { return e.type === 'signed'; });
      out.push({ at: o.at, k: 'act', h: (signed ? 'Signed the agreement' : 'Read ' + (pages.join(' → ') || 'the package')), sub: (read ? dur(read) + ' reading · ' : '') + device(o.ua) + (o.city ? ' in ' + esc(o.city) : ''), bits: bits.filter(function (v, k, a) { return a.indexOf(v) === k; }).slice(0, 8), good: signed });
    });
    return out.sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); });
  }
  function select(id) {
    SEL = id; document.body.classList.add('ib-sel'); document.body.classList.remove('ib-info');
    document.querySelectorAll('#rows .pr').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-id') === id); });
    var i0 = DATA.invites.find(function (v) { return v.id === id; }); if (!i0) return;
    $('pconv').innerHTML = convHead(i0) + '<div class="tl"><p class="cs" style="text-align:center">Loading...</p></div>'; $('pinfo').innerHTML = '';
    bindHead(i0);
    api('ob-detail?id=' + encodeURIComponent(id)).then(function (j) { if (SEL !== id) return; DET = j; paint(j); }).catch(function (e) { $('pconv').querySelector('.tl').innerHTML = '<p class="gerr">' + esc(e.message) + '</p>'; });
  }
  function convHead(i) {
    var x = insight(i)[0];
    return '<div class="ch3"><button type="button" class="ibback" id="ibback" aria-label="Back to people">&#8249;</button>' + av(i.name) + '<div class="chn"><b>' + esc(i.name) + '</b><span><i class="dot ' + x.c + '"></i>' + esc(i.archived ? 'Canceled' : x.h) + '</span></div><button type="button" class="b sm" id="ibinfo">Profile</button></div>';
  }
  function bindHead(i) {
    $('ibback').onclick = function () { SEL = null; document.body.classList.remove('ib-sel', 'ib-info'); render(); };
    $('ibinfo').onclick = function () { document.body.classList.toggle('ib-info'); };
  }
  var STG = { list: 'On their list', talked: 'Talked', intro: 'Reached out', booked: 'Call booked', signed: 'Signed', lost: 'Not now' };
  function leadsBox(L, i) {
    var tr = (i.profile && i.profile.training) || {}, ks = Object.keys(tr);
    var trh = ks.length ? '<h3 class="ph">Training</h3><ul class="ptr">' + ks.map(function (k) { var v = tr[k]; return '<li class="' + (v.best >= (k === 'final' ? 90 : 80) ? 'on' : '') + '"><b>' + esc(k.replace(/-/g, ' ')) + '</b><span>' + v.best + '% · ' + v.tries + (v.tries === 1 ? ' try' : ' tries') + '</span></li>'; }).join('') + '</ul>' : '';
    // Lead names only. A close the rep marked as signed shows its confirm button, since it sets their pay.
    var lh = L.length ? '<h3 class="ph">Leads (' + L.length + ')</h3><p class="cs">Names only. Each rep\u2019s lead details stay private to them.</p><ul class="plead">' + L.map(function (l) { return '<li' + (l.stage === 'signed' ? ' class="s-signed"' : '') + '><b>' + esc(l.business) + '</b>' + (l.stage === 'signed' ? '<em>Marked signed</em><button type="button" class="b sm lconfb" data-confirm="' + esc(l.id) + '" data-on="' + (l.confirmed_at ? '0' : '1') + '">' + (l.confirmed_at ? '&#10003; Close confirmed (undo)' : 'Confirm this close') + '</button>' : '') + '</li>'; }).join('') + '</ul>' : (i.signed_at ? '<h3 class="ph">Leads</h3><p class="cs">No leads logged yet.</p>' : '');
    var sc = i.score, ms = i.milestones || [];
    var top = i.signed_at && sc ? '<h3 class="ph">Results</h3><p class="cs"><b>' + (sc.pts || 0).toLocaleString() + ' points</b> \u00b7 ' + sc.leads + ' reached \u00b7 ' + sc.booked + ' booked \u00b7 ' + sc.closes + ' closed' + (sc.pending ? ' \u00b7 <b>' + sc.pending + ' close' + (sc.pending > 1 ? 's' : '') + ' to confirm</b>' : '') + '<br>This week: ' + (i.goal ? (i.reached_week || 0) + ' of ' + i.goal + ' owners' : 'no number set') + (i.list_n ? ' \u00b7 ' + i.list_n + ' on their warm list' : '') + '</p>' +
      (ms.length ? '<ul class="pms">' + ms.map(function (m) { return '<li class="' + (m.done ? 'ok' : m.missed ? 'late' : '') + '"><b>' + esc(m.label) + '</b><span>' + (m.done ? 'Done' : (m.missed ? 'Missed, was due ' : 'Due ') + new Date(m.due).toLocaleDateString([], { month: 'short', day: 'numeric' })) + '</span></li>'; }).join('') + '</ul>' : '') : '';
    return top + trh + lh;
  }
  // Confirming a rep's reported close makes it count (points and the first-close milestone).
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-confirm]'); if (!b) return;
    var on = b.getAttribute('data-on') === '1';
    if (on && !confirm('Confirm this close? It counts toward their points and payout tracking.')) return;
    b.disabled = true;
    api('ob-confirm', { method: 'POST', body: JSON.stringify({ id: b.getAttribute('data-confirm'), on: on }) }).then(function () { if (SEL) { load(); select(SEL); } }).catch(function (x) { b.disabled = false; alert(x.message); });
  });
  function paint(j) {
    var i = Object.assign({}, DATA.invites.find(function (v) { return v.id === j.invite.id; }) || {}, j.invite), evs = j.events || [];
    var replied = evs.some(function (e) { return e.type === 'sms_in'; });
    var lastOut = -1; evs.forEach(function (e, k) { if (e.type === 'sms_out') lastOut = k; });
    var read = evs.some(function (e) { return e.type === 'sms_read'; }), deliv = evs.some(function (e) { return e.type === 'sms_delivered'; });
    var lastOutAt = lastOut > -1 ? evs[lastOut].at : '';
    var items = tlItems(i, evs), day = '';
    var tl = items.map(function (it) {
      var d = new Date(it.at).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }), sep = d !== day ? '<div class="tday">' + d + '</div>' : ''; day = d;
      var tm = new Date(it.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      if (it.k === 'sms_in') return sep + '<div class="bub in' + (it.e.data.group ? ' grp' : '') + '">' + (it.e.data.group ? '<span class="who">' + (it.e.data.from ? esc(it.e.data.from) + ', in the group text' : esc(first(i.name)) + ', in the group text') + '</span>' : it.e.data.ch === 'app' ? '<span class="who">' + esc(first(i.name)) + ', in the app</span>' : '') + '<p>' + linkify(esc(it.e.data.text || '')) + '</p><time>' + tm + '</time></div>';
      if (it.k === 'sms_out' || it.k === 'sms_fail') { var dd = it.e.data || {}; return sep + '<div class="bub out' + (it.k === 'sms_fail' ? ' fail' : '') + (dd.group ? ' grp' : '') + '"><span class="who">' + (dd.group ? 'Zara, in the group text' : dd.ch === 'app' ? 'Zara, in the app' : dd.by === 'coach' ? 'Zara, coaching' : 'Zara') + '</span><p>' + linkify(esc(String(dd.text || '').replace(/^\[Group text with [^\]]+\] /, ''))).replace(/\n/g, '<br>') + (dd.card ? '<span class="vc">&#128100; Contact card: Zara Fontaine</span>' : '') + '</p><time>' + tm + (it.k === 'sms_fail' ? ' · Didn\'t send' + failWhy(dd.err) : it.e.at === lastOutAt ? (read ? ' · Read' : deliv ? ' · Delivered' : ' · Sent') : '') + '</time></div>'; }
      return sep + '<div class="tact' + (it.good ? ' good' : '') + '"><i></i><div><b>' + it.h + '</b><span>' + it.sub + '</span>' + (it.bits && it.bits.length ? '<ul>' + it.bits.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>' : '') + '</div><time>' + tm + '</time></div>';
    }).join('');
    var canText = i.phone && !i.archived;
    $('pconv').innerHTML = convHead(i) + audBox(j.audit, i) + useBox(j.usage, i) + memBox(j.marcus) + '<div class="tl" id="tl">' + tl + '</div>' +
      (canText ? '<div class="sugg" id="sugg"><button type="button" class="sgbtn" id="sgo">&#10024; Suggest replies</button></div><div class="comp"><textarea id="mtxt" rows="1" placeholder="Text ' + esc(first(i.name)) + ' as Zara"></textarea><button type="button" class="cta" id="msend">Send</button></div><p class="compn' + (j.streak >= (j.streak_max || 4) ? ' stop' : '') + '" id="compn">' + streakNote(j, i, replied) + '</p>' : '<p class="compn">' + (i.archived ? 'Canceled. Restore them to text again.' : 'No phone number, so email only.') + '</p>');
    bindHead(i);
    var tlEl = $('tl'); tlEl.scrollTop = tlEl.scrollHeight;
    if (canText) {
      var ta = $('mtxt'); ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; });
      ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('msend').click(); });
      var lastT = evs.filter(function (e) { return /sms_(in|out)/.test(e.type); }).pop();
      // Group texts: pick where the reply goes. Defaults to wherever they last wrote.
      var hasGroup = evs.some(function (e) { return /sms_/.test(e.type) && e.data && e.data.group; });
      var lastIn = evs.filter(function (e) { return e.type === 'sms_in'; }).pop();
      var TO = hasGroup && lastIn && lastIn.data && lastIn.data.group ? 'group' : '1on1';
      var paused = (j.streak || 0) >= (j.streak_max || 4);
      var setTo = function (v) {
        TO = v; var tb = $('tobar'); if (tb) tb.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-to') === v); });
        ta.placeholder = v === 'group' ? 'Text the group as Zara' : 'Text ' + first(i.name) + ' as Zara';
        $('msend').disabled = v === '1on1' && paused;
        $('compn').textContent = v === 'group' ? 'Goes to the group text. Everyone in it sees this.' : $('compn').getAttribute('data-base');
        $('compn').classList.toggle('stop', v === '1on1' && paused);
      };
      if (hasGroup) {
        $('compn').setAttribute('data-base', $('compn').textContent);
        var bar = document.createElement('div'); bar.className = 'tobar'; bar.id = 'tobar';
        bar.innerHTML = '<span>Reply to</span><button type="button" data-to="group">The group text</button><button type="button" data-to="1on1">Just ' + esc(first(i.name)) + '</button>';
        $('sugg').parentNode.insertBefore(bar, $('sugg'));
        bar.querySelectorAll('button').forEach(function (b) { b.onclick = function () { setTo(b.getAttribute('data-to')); suggest(); }; });
      }
      var suggest = function () {
        $('sugg').innerHTML = '<span class="sgload">Drafting replies...</span>';
        api('ob-suggest?id=' + encodeURIComponent(i.id) + '&to=' + TO).then(function (r) {
          if (SEL !== i.id) return;
          $('sugg').innerHTML = (r.replies || []).map(function (x) { return '<button type="button" class="sgopt">' + esc(x) + '</button>'; }).join('') + '<button type="button" class="sgbtn" id="sgo">&#8635; New ideas</button>';
          $('sugg').querySelectorAll('.sgopt').forEach(function (b) { b.onclick = function () { ta.value = b.textContent; ta.dispatchEvent(new Event('input')); ta.focus(); }; });
          $('sgo').onclick = suggest;
        }).catch(function (e) { $('sugg').innerHTML = '<span class="sgload">' + esc(e.message) + '</span>'; });
      };
      $('sgo').onclick = suggest;
      if (lastT && lastT.type === 'sms_in') suggest();
      if (paused) { $('msend').disabled = true; $('msend').title = 'Paused until they reply'; }
      if (hasGroup) setTo(TO);
      $('msend').onclick = function () {
        var v = ta.value.trim(); if (!v) return; var b = $('msend'); b.disabled = true; b.textContent = 'Sending...';
        api('ob-reply', { method: 'POST', body: JSON.stringify({ id: i.id, text: v, group: TO === 'group' }) }).then(function () { select(i.id); })
          .catch(function (e) { b.disabled = false; b.textContent = 'Send'; $('compn').textContent = e.message; });
      };
    }
    info(i, j);
  }
  // Texting rule from our provider: at most 4 texts in a row until they text Zara back (group texts don't count).
  function streakNote(j, i, replied) {
    var n = j.streak || 0, mx = j.streak_max || 4, f = esc(first(i.name)), left = mx - n;
    if (left <= 0) return 'Paused: Zara has sent ' + mx + ' texts in a row and ' + f + ' hasn\u2019t replied to her directly. More can\u2019t go out until ' + f + ' texts Zara back. Reach ' + f + ' in the group text or by phone.';
    var base = replied ? 'Texts go out from Zara over iMessage.' : 'Until they reply, iMessage only allows plain text. No links yet.';
    return base + (n ? ' ' + left + ' more text' + (left > 1 ? 's' : '') + ' can go out before ' + f + ' has to reply.' : '');
  }
  function failWhy(e) {
    e = String(e || ''); if (!e) return '';
    if (/content_restricted/i.test(e)) return ': links wait for their first reply';
    if (/\b(402|payment|credit|balance|quota|plan)\b/i.test(e)) return ': texting account out of credit';
    if (/streak/i.test(e)) return ': 4 in a row with no reply, waiting on them';
    if (/\b429\b|rate.?limit/i.test(e)) return ': too many too fast';
    if (/\b(401|403)\b/i.test(e)) return ': texting key refused';
    return ': ' + esc(e.slice(0, 60));
  }
  function info(i, j) {
    var evs = (j.events || []).filter(function (e) { return !/^sms_/.test(e.type); }), perPage = {}, depth = {}, order = [];
    evs.forEach(function (e) { if (e.type === 'tick') perPage[e.page] = (perPage[e.page] || 0) + e.ms; if (e.type === 'open' && order.indexOf(e.page) < 0) order.push(e.page); if (e.type === 'outlink' && e.data && e.data.key && order.indexOf(e.data.key) < 0) order.push(e.data.key); if (e.type === 'depth') depth[e.page] = Math.max(depth[e.page] || 0, Number(e.data && e.data.pct) || 0); });
    var lastEv = i.signed_at ? null : evs.filter(function (e) { return PATH.hasOwnProperty(e.page) && /open|depth|sec|click|tick|leave/.test(e.type); }).pop();
    var lastSec = ''; evs.forEach(function (e) { if (lastEv && e.page === lastEv.page && e.data && (e.data.sec || e.data.name)) lastSec = String(e.data.sec || e.data.name).split(':').pop(); });
    var lastOpen = evs.filter(function (e) { return e.type === 'open'; }).pop(), phone = lastOpen && /iPhone|Android|Mobile/i.test(lastOpen.ua || '');
    var ins = insight(i), t = T.clean(i.terms), pg = i.pages || {};
    var steps = PAGES.map(function (p) { var v = pg[p[0]]; var on = v && (v.opens || v.ms) || order.indexOf(p[0]) > -1; return '<li class="' + (on ? 'on' : '') + (lastEv && lastEv.page === p[0] ? ' stop' : '') + '"><i></i><b>' + p[1] + '</b><span>' + (perPage[p[0]] ? dur(perPage[p[0]]) : on ? 'Opened' : '') + (depth[p[0]] ? ' · ' + depth[p[0]] + '%' : '') + (lastEv && lastEv.page === p[0] ? ' · stopped here' : '') + '</span></li>'; }).join('') +
      '<li class="' + (i.signed_at ? 'on' : '') + '"><i></i><b>Signed</b><span>' + (i.signed_at ? new Date(i.signed_at).toLocaleDateString([], { month: 'short', day: 'numeric' }) : '') + '</span></li>';
    $('pinfo').innerHTML = '<div class="pih"><button type="button" class="ibback2" id="ibclose" aria-label="Back to messages">&#8249; Messages</button>' + av(i.name) + '<h2>' + esc(i.name) + '</h2><p>' + esc(t.title) + '</p>' +
      '<div class="pact"><button class="b sm" type="button" id="dpv">See what they see</button>' + (i.archived ? '' : i.profile && i.profile.held ? '<button class="b sm" type="button" id="dhello" style="background:#1F4FE0;border-color:#1F4FE0;color:#fff">Say hello</button>' : i.signed_at ? '' : '<button class="b sm" type="button" id="dres">Resend</button>') + '</div></div>' +
      ins.map(function (x) { return '<div class="ins ' + x.c + '"><b>' + x.h + '</b><p>' + esc(x.t) + '</p></div>'; }).join('') +
      '<dl class="pdl"><dt>Email</dt><dd>' + esc(i.email) + '</dd>' + (i.phone || (i.profile && i.profile.held && i.profile.held.phone) ? '<dt>Phone</dt><dd>' + esc(fmtPhone(i.phone || i.profile.held.phone)) + '</dd>' : '') + '<dt>' + (i.profile && i.profile.held ? 'Added' : 'Invited') + '</dt><dd>' + esc(byName(i)) + ', ' + new Date(i.sent_at).toLocaleDateString([], { month: 'short', day: 'numeric' }) + '</dd><dt>Role</dt><dd>' + esc(i.role) + ' · ' + esc(i.emp_type) + '</dd>' + (i.signed_at ? '<dt>Their link</dt><dd>' + ((i.refs && i.refs.clicks) || 0) + ' opens, ' + ((i.refs && i.refs.booked) || 0) + ' booked' + (i.code ? '<br><span style="color:#8C94A3">salesops.localairegistry.com/r/' + esc(i.code) + '</span>' : '') + '</dd>' : '') + (i.profile && i.profile.address ? '<dt>Address</dt><dd>' + esc(i.profile.address.formatted) + '</dd>' : '') + '<dt>Pay</dt><dd>' + esc(T.short(i.terms)) + '</dd><dt>Reports to</dt><dd>' + esc(String(t.reports_to || '').split(',')[0]) + '</dd>' + (i.city ? '<dt>Location</dt><dd>' + esc(i.city) + '</dd>' : '') + '</dl>' +
      '<h3 class="ph">Progress</h3><ol class="psteps">' + steps + '</ol>' +
      (lastEv ? '<h3 class="ph">Where they stopped</h3><div class="peek' + (phone ? ' ph' : '') + '"><div class="pbar"><i></i><i></i><i></i><span>' + (PN[lastEv.page] || lastEv.page) + (lastSec ? ' · ' + esc(lastSec) : '') + '</span></div><div class="pwin"><iframe id="peekf" tabindex="-1" loading="lazy" title="Where they stopped"></iframe></div></div><p class="cs">' + ago(lastEv.at, new Date().toISOString()) + ' on ' + (phone ? 'their phone' : 'a computer') + '</p>' : '') +
      (j.signature ? '<div class="dsig"><b>Signed</b> by ' + esc(j.signature.legal_name) + ' on ' + new Date(j.signature.signed_at).toLocaleString() + '<br><span>IP ' + esc(j.signature.ip || '') + ' · document ' + esc((j.signature.agreement_sha256 || '').slice(0, 12)) + '</span></div>' : '') +
      leadsBox(j.leads || [], i) +
      '<h3 class="ph">Notes</h3><textarea id="dnotes" rows="3" placeholder="Calls, follow-ups, anything the team should know">' + esc(i.notes || '') + '</textarea><button class="b sm" type="button" id="dsave">Save notes</button>' +
      (i.signed_at ? '' : '<h3 class="ph">Agreement terms</h3><details class="tc pterms"><summary>Change what their agreement says</summary><p class="thelp">Saved changes show on their agreement right away. Locked once they sign.</p>' +
        '<div class="tgrid"><label class="wide">Title<span class="tf"><input id="etitle" autocomplete="off"></span></label><label class="wide">They report to, as written in the agreement<span class="tf"><input id="ereports" autocomplete="off"></span></label></div>' +
        '<div class="tgrid" id="emain"></div><h4 class="pth">Agreement details</h4><div class="tgrid" id="eadv"></div><button class="b sm" type="button" id="tsave">Save terms</button> <span class="thelp" id="tmsg"></span></details>') +
      '<h3 class="ph">Team console</h3><p class="tacc" id="dteamp">' + teamText(i) + '</p>' + (teamDom(i) ? '' : '<button class="b sm" type="button" id="dteam">' + (i.team ? 'Remove console access' : 'Give console access') + '</button>') +
      (i.signed_at ? '' : '<div class="pdanger">' + (i.archived ? '<button class="b sm" type="button" id="darch">Restore invite</button><button class="b sm danger" type="button" id="dkill">Delete forever</button>' : '<button class="b sm danger" type="button" id="darch">Cancel invite</button><span>Their links stop working right away.</span>') + '</div>');
    if (lastEv) {
      var f = $('peekf'), dp = depth[lastEv.page] || 0, W = phone ? 390 : 1200, H = phone ? 760 : 900;
      f.style.width = W + 'px'; f.style.height = H + 'px';
      var box = f.parentNode, fit = function () { var sc = box.clientWidth / W; f.style.transform = 'scale(' + sc + ')'; box.style.height = Math.round(H * sc) + 'px'; };
      requestAnimationFrame(fit);
      f.onload = function () { try { var h = f.contentDocument.documentElement.scrollHeight - H; setTimeout(function () { f.contentWindow.scrollTo(0, Math.max(0, h * dp / 100)); }, 400); } catch (e) {} };
      f.src = pvLink(Object.assign({ link: j.link, pv: j.pv }, i), PATH[lastEv.page]);
    }
    $('ibclose').onclick = function () { document.body.classList.remove('ib-info'); };
    if ($('emain')) {
      termInputs('e', t, { main: $('emain'), adv: $('eadv') }); $('etitle').value = t.title; $('ereports').value = t.reports_to;
      $('tsave').onclick = function () {
        var b = $('tsave'), nt = readTerms('e'); b.disabled = true; $('tmsg').textContent = 'Saving...';
        api('ob-update', { method: 'POST', body: JSON.stringify({ id: i.id, terms: nt }) }).then(function (r) {
          b.disabled = false; if (r && r.error) { $('tmsg').textContent = r.error; return; }
          i.terms = nt; var x = DATA.invites.find(function (v) { return v.id === i.id; }); if (x) x.terms = nt;
          $('tmsg').textContent = 'Saved. Their agreement shows this now.';
        }).catch(function (e) { b.disabled = false; $('tmsg').textContent = e.message || 'Could not save.'; });
      };
    }
    $('dpv').onclick = function () { preview(Object.assign({ link: j.link, pv: j.pv }, i)); };
    if ($('dhello')) $('dhello').onclick = function () { var b = $('dhello'); b.disabled = true; b.textContent = 'Sending...'; api('ob-hello', { method: 'POST', body: JSON.stringify({ id: i.id }) }).then(function (r) { var k = DATA.invites.findIndex(function (v) { return v.id === i.id; }); if (k > -1) DATA.invites[k] = Object.assign({}, DATA.invites[k], r.invite); render(); capNote(); select(i.id); }).catch(function (e) { b.textContent = e.message; }); };
    if ($('dres')) $('dres').onclick = function () { var b = $('dres'); b.textContent = 'Sending...'; api('ob-resend', { method: 'POST', body: JSON.stringify({ id: i.id }) }).then(function (r) { b.textContent = r.ok ? (r.texted ? 'Email and text sent' : 'Email sent') : 'Email failed'; select(i.id); }).catch(function () { b.textContent = 'Email failed'; }); };
    if ($('dteam')) $('dteam').onclick = function () {
      var on = !i.team, btn = $('dteam'); btn.disabled = true;
      api('ob-team', { method: 'POST', body: JSON.stringify({ id: i.id, on: on }) }).then(function (j) {
        i.team = j.team; var x = DATA.invites.find(function (v) { return v.id === i.id; }); if (x) x.team = j.team;
        $('dteamp').innerHTML = teamText(i); btn.textContent = i.team ? 'Remove console access' : 'Give console access'; btn.disabled = false;
      }).catch(function (e) { btn.disabled = false; $('dteamp').textContent = e.message; });
    };
    $('dsave').onclick = function () { api('ob-update', { method: 'POST', body: JSON.stringify({ id: i.id, notes: $('dnotes').value }) }).then(function () { $('dsave').textContent = 'Saved'; var x = DATA.invites.find(function (v) { return v.id === i.id; }); if (x) x.notes = $('dnotes').value; }); };
    if ($('darch')) $('darch').onclick = function () {
      var b = $('darch');
      if (!i.archived && !b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Tap again to cancel'; return; }
      api('ob-update', { method: 'POST', body: JSON.stringify({ id: i.id, archived: !i.archived }) }).then(function () { var x = DATA.invites.find(function (v) { return v.id === i.id; }); if (x) x.archived = !i.archived; render(); select(i.id); });
    };
    if ($('dkill')) $('dkill').onclick = function () {
      var b = $('dkill'); if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Tap again to delete for good'; return; }
      api('ob-delete', { method: 'POST', body: JSON.stringify({ id: i.id }) }).then(function () { DATA.invites = DATA.invites.filter(function (v) { return v.id !== i.id; }); SEL = null; $('pconv').innerHTML = '<div class="ibempty"><b>Deleted</b><span>They and their activity are gone.</span></div>'; $('pinfo').innerHTML = ''; render(); capNote(); }).catch(function (er) { b.textContent = er.message; });
    };
  }
  setInterval(function () { if (!$('app').hidden && !DEMO && !$('invform').classList.contains('open')) api('ob-list').then(function (j) { var was = DET && DET.events ? DET.events.length : 0; DATA = j; render(); if (SEL && !(document.activeElement && /mtxt|dnotes/.test(document.activeElement.id)) && !document.querySelector('.pterms[open]')) api('ob-detail?id=' + encodeURIComponent(SEL)).then(function (d) { if ((d.events || []).length !== was) { DET = d; paint(d); } }); }).catch(function () {}); }, 30000);

  /* ---------- demo data for previews (?demo=1) ---------- */
  function demo(path, opts) {
    var now = Date.now(), iso = function (h) { return new Date(now - h * 36e5).toISOString(); };
    var inv = [
      { id: 'a', texts: [{ type: 'sms_out', at: iso(70), text: "Hey Jordan, it's Zara Fontaine with Local AI Registry and Lumis. Welcome aboard! Steve just sent your custom onboarding package to your email.\n\nReply YES and I'll text your package here too, plus my contact card so you can save me." }, { type: 'sms_read', at: iso(69) }, { type: 'sms_in', at: iso(69), text: 'YES' }, { type: 'sms_out', at: iso(69), text: "Here's your custom onboarding package, Jordan: https://salesops.localairegistry.com/join/?t=demo" }, { type: 'sms_out', at: iso(69), text: "Hey Jordan! I'm Zara Fontaine, your dedicated sales support...", card: true }, { type: 'sms_in', at: iso(2), text: 'When is my first training?' }], token: 'demo-token-a-1234567890', name: 'Jordan Rivera', email: 'jordan@example.com', phone: '+15555550101', emp_type: '1099', role: 'Sales rep', stage: 'signed', sent_at: iso(70), first_open_at: iso(68), last_seen_at: iso(20), signed_at: iso(20), invited_by_name: 'Steve Lee', terms: { pct_lead: 5, pct_meet: 5, pct_close: 5, pct_intro: 25, intro_months: 3, pct_lumis: 10 }, city: 'Irvine, California', pages: { hub: { ms: 95000, opens: 3 }, company: { ms: 240000, opens: 1 }, culture: { opens: 1, ms: 0 }, brand: { opens: 1, ms: 0 }, compensation: { ms: 520000, opens: 2, depth: 100 }, training: { ms: 310000, opens: 1 }, agreement: { ms: 410000, opens: 2 } }, copies: 3, shots: 1, aways: 4, active_ms: 1575000 },
      { id: 'b', token: 'demo-token-b-1234567890', name: 'Taylor Brooks', email: 'taylor@example.com', phone: '+15555550102', emp_type: '1099', role: 'Referral partner', stage: 'opened', sent_at: iso(30), first_open_at: iso(26), last_seen_at: iso(3), invited_by_name: 'Aneesh Patel', city: 'Austin, Texas', pages: { hub: { ms: 40000, opens: 2 }, compensation: { ms: 300000, opens: 1, depth: 75 } }, copies: 1, shots: 0, aways: 2, active_ms: 340000 },
      { id: 'c', texts: [{ type: 'sms_out', at: iso(76), text: "Hey Morgan, it's Zara Fontaine with Local AI Registry and Lumis. Welcome aboard!" }, { type: 'sms_read', at: iso(70) }], token: 'demo-token-c-1234567890', name: 'Morgan Lee', email: 'morgan@example.com', phone: '+15555550103', emp_type: 'W-2', role: 'Sales rep', stage: 'invited', sent_at: iso(76), invited_by_name: 'Steve Lee', pages: {}, copies: 0, shots: 0, aways: 0, active_ms: 0 },
      { id: 'd', token: 'demo-token-d-1234567890', name: 'Casey Kim', email: 'casey@example.com', phone: '', emp_type: '1099', role: 'Referral partner', stage: 'invited', sent_at: iso(5), invited_by_name: 'Bridgette DeBrino', pages: {}, copies: 0, shots: 0, aways: 0, active_ms: 0 },
      { id: 'f', token: 'demo-token-f-1234567890', name: 'Sam Ortiz', email: 'sam@example.com', phone: '', emp_type: '1099', role: 'Sales rep', stage: 'invited', archived: true, sent_at: iso(90), invited_by_name: 'Steve Lee', pages: {}, copies: 0, shots: 0, aways: 0, active_ms: 0 },
      { id: 'e', token: 'demo-token-e-1234567890', name: 'Riley Chen', email: 'riley@example.com', phone: '+15555550105', emp_type: '1099', role: 'Sales rep', stage: 'opened', sent_at: iso(50), first_open_at: iso(49), last_seen_at: iso(30), invited_by_name: 'Eric Sim', city: 'Riverside, California', pages: { hub: { ms: 60000, opens: 1 }, company: { ms: 90000, opens: 1 } }, copies: 0, shots: 0, aways: 1, active_ms: 150000 }];
    if (path === 'ob-list') return { me: { name: 'Steve Lee', email: 'team@example.com', picture: '' }, now: new Date(now).toISOString(), invites: inv };
    if (path.indexOf('ob-detail') === 0) {
      var t0 = now - 68 * 36e5, ev = function (m, page, type, d, ms, extra) { return Object.assign({ sid: 's' + Math.floor(m / 600), page: page, type: type, data: d || {}, ms: ms || 0, at: new Date(t0 + m * 60000).toISOString() }, extra || {}); };
      var evs = [ev(0, 'hub', 'open', { ref: '' }, 0, { city: 'Irvine', region: 'California', ua: 'iPhone' }), ev(1, 'hub', 'tick', {}, 95000), ev(2, 'hub', 'click', { text: 'The Upside Salary: ethos and how it works' }), ev(2, 'compensation', 'open', {}, 0, { city: 'Irvine', region: 'California', ua: 'iPhone' }), ev(4, 'compensation', 'depth', { pct: 50, sec: 'x:How we pay' }), ev(6, 'compensation', 'copy', { text: '25% of the first 3 months' }), ev(7, 'compensation', 'tick', {}, 520000), ev(9, 'compensation', 'away', { sec: 'x:Calculator' }), ev(12, 'compensation', 'back', {}), ev(13, 'compensation', 'shot', { keys: 'cmd+shift+4' }), ev(610, 'agreement', 'open', {}, 0, { city: 'Irvine', region: 'California', ua: 'Mac' }), ev(611, 'agreement', 'tick', {}, 410000), ev(618, 'agreement', 'sign_draw'), ev(619, 'agreement', 'signed'), ev(-2, '', 'sms_out', { text: "Hey Jordan, it's Zara Fontaine with Local AI Registry and Lumis. Welcome aboard! Steve just sent your custom onboarding package to your email.\n\nReply YES and I'll text your package here too, plus my contact card so you can save me." }), ev(-1, '', 'sms_in', { text: 'Yes!' }), ev(-1, '', 'sms_out', { text: "Here's your custom onboarding package, Jordan: https://salesops.localairegistry.com/join/?t=demo" }), ev(-1, '', 'sms_out', { text: "Hey Jordan! I'm Zara Fontaine, your dedicated sales support...", card: true }), ev(0, '', 'sms_read', {})];
      return { invite: inv[0], events: evs, signature: { legal_name: 'Jordan A. Rivera', signed_at: new Date(t0 + 619 * 60000).toISOString(), ip: '203.0.113.7', agreement_sha256: 'a1b2c3d4e5f6a7b8' }, link: location.origin + '/join/?t=demo', sms: 'Welcome text', congrats_sms: 'Congrats text' };
    }
    if (path === 'ob-invite') return { invite: { id: 'z', terms: JSON.parse(opts.body).terms, name: $('iname').value, email: $('iemail').value, phone: $('iphone').value, emp_type: $('itype').value, role: $('irole').value, email_sent: true, sms_sent: !!$('iphone').value, sent_at: new Date().toISOString(), stage: 'invited' }, link: location.origin + '/join/?t=demo', sms: 'Welcome text' };
    return { ok: true };
  }
  boot();
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-audclear]'); if (!b) return;
    var on = b.getAttribute('data-on') === '1';
    if (!confirm(on ? 'Clear them to run live AI audits? Each scan costs money. Do this after their practice audit with Bridgette.' : 'Turn off live audits for them? Their pass stops working within 5 minutes.')) return;
    b.disabled = true;
    api('ob-audit-clear', { method: 'POST', body: JSON.stringify({ id: b.getAttribute('data-audclear'), on: on }) }).then(function () { if (SEL) { load(); select(SEL); } }).catch(function (x) { b.disabled = false; alert(x.message); });
  });
})();