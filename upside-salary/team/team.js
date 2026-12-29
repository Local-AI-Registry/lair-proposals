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
  // The old people view moved to Zara's page. Old links land on the same person there.
  var OLDP = new URLSearchParams(location.search).get('p'); if (OLDP && !DEMO) { location.replace('zara/?p=' + encodeURIComponent(OLDP)); return; }
  function load() {
    api('ob-list').then(function (j) {
      DATA = j; $('gate').hidden = true; $('app').hidden = false; document.body.classList.add('ib-on');
      $('mename').textContent = first(j.me.name) || j.me.email;
      if (j.me.picture) { $('meimg').src = j.me.picture; $('meimg').hidden = false; } else $('meimg').hidden = true;
      render(); capNote();
      if (window.LumisTop) LumisTop.set({ me: j.me, boss: /^(steve|aneesh)@/i.test(j.me.email || '') });
      if (ONLY) { document.body.classList.add('inv-only'); openInv(true); return; }
      show(new URLSearchParams(location.search).get('view') === 'pipe' ? 'pipe' : 'agents');
    }).catch(function (e) { if (!sess) showGate(); else { $('gerr').textContent = e.message; showGate(); } });
  }
  function status(i, now) {
    if (i.signed_at) return { k: 'signed', t: 'Signed ' + ago(i.signed_at, now), c: 'good' };
    if (i.first_open_at) return { k: 'opened', t: 'Opened ' + span(i.sent_at, i.first_open_at) + ' after sending', c: '' };
    var h = (new Date(now) - new Date(i.sent_at)) / 36e5;
    return { k: 'unopened', t: 'Not opened · ' + span(i.sent_at, now), c: h > 48 ? 'bad' : 'warn' };
  }
  var SEL = null, VIEW = 'agents', DET = null;
  function render() {
    var now = DATA.now || new Date().toISOString(), all = DATA.invites || [], inv = all.filter(function (i) { return !i.archived; });
    // Pipeline view numbers
    var n = { all: inv.length, unopened: 0, opened: 0, signed: 0 };
    inv.forEach(function (i) { var s = status(i, now).k; n[s]++; if (s === 'signed') n.opened++; });
    Object.keys(n).forEach(function (k) { $('k-' + k).textContent = n[k]; });
    var steps = [['Invited', inv.length], ['Opened', inv.filter(function (i) { return i.first_open_at; }).length], ['Read the pay page', inv.filter(function (i) { return i.pages && i.pages.compensation; }).length], ['Opened agreement', inv.filter(function (i) { return i.pages && i.pages.agreement; }).length], ['Signed', n.signed]];
    $('funnel').innerHTML = steps.map(function (s) { var p = inv.length ? Math.round(s[1] / inv.length * 100) : 0; return '<div class="fr"><span>' + s[0] + '</span><i><b style="width:' + p + '%"></b></i><em>' + s[1] + '</em></div>'; }).join('');
    var by = {}; inv.forEach(function (i) { var k = byName(i); by[k] = by[k] || { n: 0, o: 0, s: 0 }; by[k].n++; if (i.first_open_at) by[k].o++; if (i.signed_at) by[k].s++; });
    $('byw').innerHTML = '<div class="byr hd"><span>Invited by</span><em>Sent</em><em>Opened</em><em>Signed</em></div>' + Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; }).map(function (k) { return '<div class="byr"><span class="who">' + av(k) + '<b>' + esc(k) + '</b></span><em>' + by[k].n + '</em><em>' + by[k].o + '</em><em>' + by[k].s + '</em></div>'; }).join('');
  }
  function pkgLink(i) { return i.link || ('https://salesops.localairegistry.com/join/?t=' + i.token); }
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
  function show(v) { VIEW = v; if (v === 'pipe') aiCard(); if (window.LumisTop) LumisTop.set({ at: v === 'pipe' ? 'pipe' : 'agents', title: v === 'pipe' ? 'Pipeline' : 'Agents' }); $('vagents').hidden = v !== 'agents'; $('vpipe').hidden = v !== 'pipe'; $('invopen').parentNode.hidden = v !== 'pipe'; if (v === 'agents') agents(); }
  // The same bar as Zara's page. Her face there switches agents, so this page only shows for people who can't open one yet.
  if (window.LumisTop) LumisTop.mount($('top'), { base: 'zara/', api: function (p) { return api(p, { method: 'POST', body: '{}' }); }, make: function (k) { if (k !== 'person') return false; openInv(true); return true; }, out: function () { $('signout').click(); } });
  // Zara's card on the front page: the same living picture as her own page.
  var ZL = null, POSES = { text: 'text', email: 'email', research: 'research', hobby: 'hobby', read: 'email', off: 'off' };
  var LOCK = '<span class="lk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11"/></svg>Locked</span>';
  function names(a) { return a.length === 1 ? 'Only ' + a[0] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function agents() {
    if (DEMO) return;
    var post = { method: 'POST', body: '{}' };
    (($('agpic')) ? Promise.resolve() : api('ob-agents', post).then(function (j) {
      var go = j.agents.filter(function (a) { return !a.lock; })[0]; if (go) { location.replace(go.id + '/'); return new Promise(function () {}); }
      var z = [], k = j.agents.filter(function (a) { return a.lock; });
      $('aglist').innerHTML = z.map(function (a) { return '<a class="agc" href="' + esc(a.id) + '/"><span class="agp" id="agpic"></span><span class="agt"><img class="agf" src="' + esc(a.id) + '.jpg" alt="' + esc(a.name) + '" width="96" height="96"><b>' + esc(a.name) + '</b><span>' + esc(a.job) + '</span><span>' + esc(a.does) + '</span><span id="agline"></span><em id="agneed" hidden></em></span><span class="cta agb">Go to ' + esc(first(a.name)) + '</span></a>'; }).join('') +
        '<div class="agrid">' + k.map(function (a) { return '<div class="agx"><div class="pic"><img src="zara/art/' + esc(a.id) + '.webp" alt="">' + LOCK + '</div><b>' + esc(a.name) + '</b><p class="job">' + esc(a.job) + '</p><p>' + esc(a.does) + '</p><p class="see">' + esc(names(a.who)) + ' can open this.</p></div>'; }).join('') +
        '<div class="agx add"><div class="pic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' + LOCK + '</div><b>Add new</b><p>Your next agent goes here.</p></div></div>';
    })).then(function () { return api('ob-zara', post); }).then(function (d) {
      var n = d.now || {}, old = Date.now() - Date.parse(n.at || 0) > 72e4, line = !n.line || old || n.doing === 'off' || n.line === 'At my desk' ? (d.working ? 'At my desk' : 'Working late') : n.line, w = (d.asks || []).length + (d.can || []).filter(function (c) { return !c.on && c.urgent; }).length;
      $('agline').textContent = line; $('agneed').hidden = !w; $('agneed').textContent = w + (w === 1 ? ' thing needs you' : ' things need you');
      if (window.ZaraLive) { ZL = ZL || window.ZaraLive($('agpic'), 'zara/', d.clips); ZL.pose(POSES[n.doing] && n.doing !== 'off' ? POSES[n.doing] : 'think', line); }
    }).catch(function (e) { if ($('agline')) $('agline').textContent = e.message; else $('aglist').innerHTML = '<p class="cs">' + esc(e.message) + '</p>'; });
  }
  document.querySelectorAll('.kpi').forEach(function (b) { b.onclick = function () { location.href = 'zara/?f=' + ({ unopened: 'un', opened: 'read', signed: 'sign' }[b.getAttribute('data-f')] || 'all'); }; });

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
  // Pay split by who did what: source, audit meeting, close.
  function split3(t) { return +t.pct_lead > 0 && +t.pct_meet > 0 && +t.pct_close > 0 && !+t.bonus_team && !+t.bonus_solo && !+t.pct_intro; }
  function payPlain(t) {
    var p = []; if (t.pct_intro && t.intro_months) p.push(t.pct_intro + '% of the first ' + t.intro_months + ' months on deals they close' + (t.intro_solo ? ' on their own' : ''));
    if (split3(t)) p.push(t.pct_lead + '% source, ' + t.pct_meet + '% audit meeting, ' + t.pct_close + '% close'); else p.push(t.pct_lead + '% on everything they bring in'); if (t.bonus_team || t.bonus_solo) p.push('$' + (+t.bonus_team).toLocaleString() + ' on day 91, or $' + (+t.bonus_solo).toLocaleString() + ' if they close it'); if (t.pct_meet && !split3(t)) p.push((t.pct_lead + t.pct_meet) + '% closing with us'); if (t.pct_close && !split3(t)) p.push(T.total(t) + '% closing solo');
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
  // The plan most of Bridgette's people are on. New people sign for it here; k555 is for deals signed before the platform.
  PRESETS.s555 = Object.assign({}, PRESETS.k555, { kept: 0, title: 'AI Consultant' });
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
    if (which === 's555' || which === 'k555') $('ireports').value = 'Bridgette DeBrino, VP of Marketing and Sales'; else if (which !== 'k15' && which !== 'k5') $('ireports').selectedIndex = [].findIndex.call($('ireports').options, function (o) { return o.defaultSelected; });
    document.querySelectorAll('[data-preset]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-preset') === which); });
    sumTerms();
  }
  function sumTerms() {
    var t = readTerms('i'), m = function (p) { return '$' + Math.round(50 * p).toLocaleString(); }, L = [];
    var bonus = t.pct_intro > 0 && t.intro_months > 0, bn = bonus ? ' (' + t.pct_intro + '% for the first ' + t.intro_months + ' month' + (t.intro_months > 1 ? 's' : '') + ', ' + m(t.pct_intro) + ' a month)' : '';
    if (split3(t)) L.push('<b>Sources the lead:</b> ' + t.pct_lead + '%, ' + m(t.pct_lead) + ' a month', '<b>Also runs the audit meeting:</b> ' + (t.pct_lead + t.pct_meet) + '%, ' + m(t.pct_lead + t.pct_meet) + ' a month', '<b>Also closes:</b> ' + T.total(t) + '%, ' + m(T.total(t)) + ' a month');
    else L.push('<b>Brings in a client:</b> ' + t.pct_lead + '%, ' + m(t.pct_lead) + ' a month');
    if (t.bonus_team || t.bonus_solo) L.push('<b>Client still paying on day 91:</b> $' + (+t.bonus_team).toLocaleString() + ' once, or $' + (+t.bonus_solo).toLocaleString() + ' if they closed it on their own');
    if (bonus && (t.intro_solo || (!t.pct_meet && !t.pct_close))) L.push('<b>Closes ' + (t.intro_solo ? 'on their own' : 'it') + ':</b> ' + t.pct_intro + '% for the first ' + t.intro_months + ' month' + (t.intro_months > 1 ? 's' : '') + ' (' + m(t.pct_intro) + ' a month), then ' + t.pct_lead + '%');
    if (t.pct_meet && !split3(t)) L.push('<b>Closes with Aneesh or Steve:</b> ' + (t.pct_lead + t.pct_meet) + '%, ' + m(t.pct_lead + t.pct_meet) + ' a month' + bn);
    if (t.pct_close && !split3(t)) L.push('<b>Closes on their own:</b> ' + T.total(t) + '%, ' + m(T.total(t)) + ' a month' + bn);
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
      DATA.invites.unshift(Object.assign({ pages: {}, texts: [], link: j.link }, j.invite)); render(); capNote(); resetInv();
    }).catch(function (x) { $('ierr').textContent = x.message; }).finally(function () { $('ibtn').disabled = false; $('ibtn').textContent = isExt() ? 'Add them and say hello' : 'Send their onboarding package'; });
  });

  setInterval(function () { if (!$('app').hidden && !DEMO && !$('invform').classList.contains('open')) api('ob-list').then(function (j) { DATA = j; render(); }).catch(function () {}); }, 60000);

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
})();