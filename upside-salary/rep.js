window.OBIcon = window.OBIcon || function () { return ""; };
/* Rep dashboard (after signing): tabs, get-started checklist, personal link and stats,
   copy-and-paste scripts, LinkedIn copy, downloadable posts and stories, people near me, account. */
(function () {
  if (!window.OB) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ME = null, NEAR = null;
  function post(path, body) {
    if (OB.preview && (path === 'ob-profile' || (path === 'ob-lead' && body.action !== 'list'))) return Promise.reject(new Error('Preview only. Changes aren\'t saved here.'));
    return fetch(OB.api + path, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(Object.assign({ t: OB.t }, OB.preview ? { pv: 1 } : {}, body)) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.error) { var e = new Error(j.error || 'Something went wrong.'); e.j = j; throw e; } return j; }); });
  }
  function fmtPhone(p) { var d = String(p || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : ''; }
  function first() { return (ME.profile && ME.profile.preferred ? ME.profile.preferred : ME.name || '').split(' ')[0]; }
  function fullName() { return (ME.profile && ME.profile.preferred) || ME.name || ''; }
  function copyBtn(text, label) { return '<button type="button" class="cpy" data-copy="' + esc(text) + '">' + (label || 'Copy') + '</button>'; }
  function track(t, d) { try { OB.track(t, d || {}); } catch (e) {} }

  /* ---------- tabs ---------- */
  var TABS = ['home', 'training', 'pay', 'links', 'kit', 'near', 'account', 'wins'];
  function show(tab) {
    if (TABS.indexOf(tab) < 0) tab = 'home';
    if (OB.tab !== tab) { OB.tab = tab; track('tab', { tab: tab }); }
    document.querySelectorAll('.dpane').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== tab; });
    document.querySelectorAll('#dtabs [data-tab]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-tab') === tab); a.setAttribute('aria-current', a.getAttribute('data-tab') === tab ? 'page' : 'false'); });
    if (tab === 'near') loadNear();
    if (tab === 'kit') drawCreatives();
    if (tab === 'pay' && window.OBPay) OBPay($('payroot'), ME);
    if (tab === 'pay') payPipe();
    if (tab === 'account') signinCard();
    if (tab === 'training' && window.OBTrain) OBTrain.mount($('academy'), ME);
    if (tab === 'links') loadLeads();
    if (tab === 'wins') drawWins();
    var dm = $('dmore'); if (dm) dm.classList.toggle('on', ['pay', 'kit', 'account', 'wins'].indexOf(tab) > -1);
    var sh = $('dsheet'); if (sh) sh.hidden = true;
    window.scrollTo(0, 0);
    track('click', { text: 'Tab: ' + tab, sec: 'dash' });
  }
  addEventListener('hashchange', function () { if (document.body.classList.contains('ob-signed')) show(location.hash.slice(1)); });

  /* ---------- copy anything ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b) return;
    var t = b.getAttribute('data-copy'), lab = b.textContent;
    var ok = function () { b.textContent = 'Copied'; b.classList.add('ok'); setTimeout(function () { b.textContent = lab; b.classList.remove('ok'); }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, ok); else ok();
    track('copy', { text: t.slice(0, 80), sec: 'dash' });
  });

  /* ---------- home ---------- */
  /* Get-started checklist with points. Est. leads are rough, motivational guesses, labeled "est." */
  var SOC = { lairIg: 'https://www.instagram.com/localairegistry/', lumisIg: 'https://www.instagram.com/lumiscognition/', lairLi: 'https://www.linkedin.com/company/local-ai-registry', lumisLi: 'https://www.linkedin.com/company/lumis-cognition/' };
  // Points follow the money: 25 per real conversation, 250 per booked call, 1,000 per close the team confirms.
  var LEVELS = [[0, 'Rookie', OBIcon('leaf')], [100, 'Rising Star', OBIcon('star')], [500, 'Pro', OBIcon('spark')], [1500, 'Closer', OBIcon('brief')], [5000, 'Legend', OBIcon('trophy')]];
  var PTS = { lead: 25, booked: 250, close: 1000 };
  function myScore() {
    var L = LEADS || [], real = L.filter(function (l) { return l.stage !== 'list'; });
    var cb = ((ME.stats || {}).bookings || []).length;
    var booked = Math.max(cb, real.filter(function (l) { return ['booked', 'proposal', 'nego', 'signed'].indexOf(l.stage) > -1; }).length);
    var closes = real.filter(function (l) { return l.stage === 'signed' && l.confirmed_at; }).length;
    if (!LEADS && ME.score) return ME.score;
    return { leads: real.length, booked: booked, closes: closes, pts: real.length * PTS.lead + booked * PTS.booked + closes * PTS.close };
  }
  function weekStart() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
  function reachedWeek() { if (!LEADS) return ME.reached_week || 0; var w = weekStart(); return LEADS.filter(function (l) { return l.stage !== 'list' && new Date(l.updated_at || l.at).getTime() >= w; }).length; }
  function items() {
    var s2 = ME.stats || {}, pr = ME.profile || {}, seen = OB.seen || {};
    return [
      { k: 'app', xp: 50, i: OBIcon('phone'), t: 'Get the LAIR Hub app', d: 'Your hub on your home screen. Opens like an app.', a: '<a class="cpy" href="#" data-install>Add it</a>', auto: !!(standalone() || pwaDone()) },
      { k: 'li_job', star: 1, xp: 300, leads: 3, i: OBIcon('brief'), t: 'Add Local AI Registry to your LinkedIn', d: 'Your #1 move. People in your network see it and reach out. Takes 3 minutes.', a: '<a class="cpy" href="#kit" data-go="li">Show me how</a>' },
      { k: 'card', xp: 50, i: OBIcon('card'), t: 'Save Zara to your contacts', d: 'So her texts never land in spam.', a: '<a class="cpy" href="https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-vcard" data-mark="card">Save contact</a>' },
      { k: 'handbook', xp: 100, i: OBIcon('cap'), t: 'Read Sales Training 101 first', d: 'About 20 minutes. The basics before the courses.', a: '<a class="cpy" href="playbook/">Open</a>', auto: !!(seen.training || (ME.opened && ME.opened.training)) },
      { k: 'training', xp: 150, leads: 1, i: OBIcon('cap'), t: 'Pass your first training course', d: 'Short lessons, a quiz, and points for every course you pass.', a: '<a class="cpy" href="#training">Start</a>', auto: !!(window.OBTrain && OBTrain.passedAny()) },
      { k: 'igsetup', xp: 200, leads: 2, i: OBIcon('camera'), t: 'Get your Instagram ready', d: 'Bio, link, highlights. A 10-minute guide, step by step.', a: '<a class="cpy" href="#kit">Start</a>' },
      { k: 'f_lair_ig', xp: 25, i: OBIcon('check'), t: 'Follow @localairegistry on Instagram', d: 'Then turn on post notifications so you can repost fast.', a: '<a class="cpy" href="' + SOC.lairIg + '" target="_blank" rel="noopener" data-mark="f_lair_ig">Follow</a>' },
      { k: 'f_lumis_ig', xp: 25, i: OBIcon('chart'), t: 'Follow @lumiscognition on Instagram', d: 'Our research arm. Great stuff to repost.', a: '<a class="cpy" href="' + SOC.lumisIg + '" target="_blank" rel="noopener" data-mark="f_lumis_ig">Follow</a>' },
      { k: 'f_lair_li', xp: 25, i: OBIcon('link'), t: 'Follow Local AI Registry on LinkedIn', d: 'And like or repost our next update.', a: '<a class="cpy" href="' + SOC.lairLi + '" target="_blank" rel="noopener" data-mark="f_lair_li">Follow</a>' },
      { k: 'f_lumis_li', xp: 25, i: OBIcon('link'), t: 'Follow Lumis Cognition on LinkedIn', d: 'Brand leaders follow this page.', a: '<a class="cpy" href="' + SOC.lumisLi + '" target="_blank" rel="noopener" data-mark="f_lumis_li">Follow</a>' },
      { k: 'lumispost', xp: 100, leads: 1, i: OBIcon('share'), t: 'Repost Lumis 2026 Wrapped', d: 'The reel people love to share. One tap to your story.', a: '<a class="cpy" href="#kit" data-go="lumis">Repost</a>' },
      { k: 'post', xp: 150, leads: 2, i: OBIcon('share'), t: 'Share your first Guaranteed post', d: 'Your name and number are already on it.', a: '<a class="cpy" href="#kit">Get posts</a>' },
      { k: 'send', xp: 150, leads: 1, i: OBIcon('send'), t: 'Send your link to 3 people', d: 'Bookings from it are credited to you.', a: '<a class="cpy" href="#links">My link</a>', auto: (s2.clicks || 0) >= 3 },
      { k: 'address', xp: 25, i: OBIcon('pin'), t: 'Add your address', d: 'Unlocks businesses near you.', a: '<a class="cpy" href="#account">Add</a>', auto: !!(pr.address && pr.address.lat) },
      { k: 'visit', xp: 250, leads: 2, i: OBIcon('door'), t: 'Visit your first business from Near me', d: 'Call ahead, show the proof on your phone, walk in.', a: '<a class="cpy" href="#near">Near me</a>' }
    ];
  }
  function doneMap() { try { return JSON.parse(localStorage.getItem('ob_checks') || '{}'); } catch (e) { return {}; } }
  function score() {
    var d = doneMap(), n = 0, list = items();
    list.forEach(function (x) { if (x.auto || d[x.k]) n++; });
    var xp = myScore().pts;
    var lv = LEVELS[0], nx = null; LEVELS.forEach(function (l, i) { if (xp >= l[0]) { lv = l; nx = LEVELS[i + 1] || null; } });
    return { xp: xp, n: n, of: list.length, lv: lv, nx: nx };
  }
  var LASTXP = null;
  function checks() {
    var d = doneMap(), list = items();
    list.sort(function (a, b) { var A = a.auto || d[a.k] ? 1 : 0, Bb = b.auto || d[b.k] ? 1 : 0; return A - Bb; });
    $('checks').innerHTML = list.map(function (x) { var on = x.auto || d[x.k];
      return '<li class="' + (on ? 'on' : '') + (x.star && !on ? ' star' : '') + '"><i>' + (on ? '&#10003;' : x.i) + '</i><span><b>' + x.t + (x.star && !on ? ' <em class="hot">Biggest win</em>' : '') + '</b><em>' + x.d + '</em></span>' + (on ? '' : '<span class="cka">' + x.a + (!('auto' in x) ? '<button type="button" class="ckdone" data-mark="' + x.k + '" aria-label="Mark done">Done</button>' : '') + '</span>') + '</li>'; }).join('');
    var sc = score();
    $('st-done').textContent = sc.n + ' of ' + sc.of; if ($('st-done2')) $('st-done2').textContent = sc.n + ' of ' + sc.of + ' done';
    today(); miles();
    var lvl = $('lvl'); if (lvl) {
      var pct = sc.nx ? Math.round((sc.xp - sc.lv[0]) / (sc.nx[0] - sc.lv[0]) * 100) : 100;
      lvl.innerHTML = '<span class="lvi">' + sc.lv[2] + '</span><span class="lvt"><b>' + sc.lv[1] + '</b><em>' + sc.xp.toLocaleString() + ' points' + (sc.nx ? ' \u00b7 ' + (sc.nx[0] - sc.xp) + ' to ' + sc.nx[1] : ' \u00b7 top level') + '</em><span class="lvbar"><i style="width:' + pct + '%"></i></span></span><button type="button" class="lvl2" data-goalset><b>' + (ME.goal ? reachedWeek() + ' of ' + ME.goal : 'Set') + '</b><em>' + (ME.goal ? 'owners this week' : 'your number this week') + '</em></button>';
    }
    if (LASTXP != null && sc.xp > LASTXP) xpToast('+' + (sc.xp - LASTXP) + ' points' + (sc.lv[1] !== LASTLV ? ' \u00b7 You\u2019re now a ' + sc.lv[1] + '!' : ''));
    LASTXP = sc.xp; LASTLV = sc.lv[1];
  }
  var LASTLV = null, LEADN = 0;
  function xpToast(m) { var el = document.getElementById('xptoast'); if (!el) { el = document.createElement('div'); el.id = 'xptoast'; el.className = 'ktoast xpt'; document.body.appendChild(el); } el.textContent = m; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 2600); }
  window.OBXP = function () { if (ME) checks(); };
  document.addEventListener('click', function (e) {
    var m = e.target.closest('[data-mark]'); if (m) { var d = doneMap(); d[m.getAttribute('data-mark')] = 1; localStorage.setItem('ob_checks', JSON.stringify(d)); setTimeout(checks, 300); }
    var g = e.target.closest('[data-go]'); if (g) { var w = g.getAttribute('data-go'); setTimeout(function () { if (w === 'li' && $('lihead')) $('lihead').scrollIntoView({ behavior: 'smooth' }); if (w === 'lumis') { var b = document.querySelector('[data-lane="lumis"]'); if (b) b.click(); } }, 400); }
  });
  function stats() {
    var s = ME.stats || {};
    ['st-clicks', 'st-clicks2'].forEach(function (id) { if ($(id)) $(id).textContent = s.clicks || 0; });
    ['st-booked', 'st-booked2'].forEach(function (id) { if ($(id)) $(id).textContent = (s.bookings || []).length; });
    if ($('st-week')) $('st-week').textContent = s.clicks_week || 0;
  }

  /* ---------- my link + scripts ---------- */
  function link() { return ME.rep_link || ME.book_link || ''; }
  /* Who takes the calls from this rep's link: set by who they report to. */
  function callWith() { return ME.call_with || 'Aneesh and Steve'; }
  function callIntro() { var w = callWith(); return w === 'Aneesh and Steve' ? 'our founders, Aneesh and Steve' : w === 'Bridgette' ? 'Bridgette, who runs our sales team' : (ME.call_founders === false ? w + ' on our team' : w + ', our co-founder'); }
  function callShort() { return ME.call_founders === false ? callWith() + ' on our team' : callWith() === 'Aneesh and Steve' ? 'our founders' : callWith() + ', our co-founder'; }
  function shortLink() { return link().replace(/^https?:\/\//, ''); }
  function scripts() {
    var L = shortLink(), f = first(), ph = fmtPhone(ME.phone);
    return [
      { g: 'In person and on the phone', sub: 'For businesses you find in Near me. Do them in this order.' },
      { i: OBIcon('phone'), h: 'Call ahead (to the front desk)', w: 'A day or two before you visit', b: 'Hi, this is ' + f + ' with Local AI Registry. Quick one for the owner or office manager: I asked ChatGPT who the best ' + 'med spa near here is, and your practice didn\'t come up, even with your reviews. I saved a screenshot of what it says. Can I stop by and show the owner this week? When are they usually in?' },
      { i: OBIcon('help'), h: 'If they ask "Is this a sales call?"', w: 'Be honest. It works.', b: 'Honestly, yes, but a short one. I\'ll show you who AI recommends near you, and you\'re not on it yet. I\'ll text you the screenshot either way.' },
      { i: OBIcon('door'), h: 'Walk-in opener', w: 'At the front desk. Smile, slow down.', b: 'Hi! I\'m ' + f + ' with Local AI Registry. I\'m not here to sell ads. I asked ChatGPT who the best ' + 'med spa near here is, and you\'re not on its list. Here it is on my phone. Who\'s the best person to show this to?' },
      { i: OBIcon('mic'), h: 'Voicemail', w: 'Under 20 seconds', b: 'Hi, it\'s ' + f + ' with Local AI Registry. I asked ChatGPT who it recommends near you, and your practice isn\'t on the list yet. I\'ll text you what it said. ' + (ph ? 'My number is ' + ph + '.' : '') + ' Talk soon.' },
      { i: OBIcon('chat'), h: 'Text after a drop-in', w: 'Same day, within a few hours', b: 'Great meeting you today! Here\'s where you can grab 20 minutes with ' + callIntro() + '. You\'ll see exactly how we get you on that list. Guaranteed: ' + L },
      { g: 'Texts, DMs and email', sub: 'For people you already know.' },
      { i: OBIcon('chat'), h: 'Text to an owner you know', w: 'Friends, past clients, your own providers', b: 'Hey! Random question. Have you checked if ChatGPT recommends your practice when someone asks for the best one nearby? I just joined a team that gets businesses named by AI. Guaranteed. Worth a quick look: ' + L },
      { i: OBIcon('users'), h: 'Text after you mention it in person', w: 'Right after the conversation', b: 'Great seeing you! Here\'s the link I mentioned to grab time with ' + callWith() + '. You\'ll see where you show up in AI today: ' + L },
      { i: OBIcon('camera'), h: 'Instagram DM', w: 'After you\'ve liked a few of their posts', b: 'Love what you\'re doing with the practice! Quick one: when people ask ChatGPT for the best spot nearby, does yours come up? My team gets businesses named by AI. Guaranteed. Want me to check for you?' },
      { i: OBIcon('brief'), h: 'LinkedIn message', w: 'Owners and managers in your network', b: 'Hi! I work with Local AI Registry. We get businesses named when people ask AI tools like ChatGPT and Google for a recommendation. Guaranteed. If that\'s on your radar this year, here\'s 20 minutes with ' + callShort() + ': ' + L },
      { i: OBIcon('mail'), h: 'Email', w: 'When you have their email', b: 'Subject: Is AI recommending your business?\n\nHi,\n\nMore people now ask ChatGPT and Google AI who to see instead of scrolling search results. I recently joined Local AI Registry, and we get local businesses named in those answers. Guaranteed.\n\nHappy to show you where you stand today. Here\'s a link to grab 20 minutes with ' + callShort() + ':\n' + L + '\n\nThanks,\n' + fullName() + (ph ? '\n' + ph : '') },
      { i: OBIcon('share'), h: 'Follow-up a few days later', w: 'If you haven\'t heard back', b: 'Hey, just bumping this in case it got buried. Happy to answer anything first, or you can book a quick call here: ' + L }
    ];
  }
  function renderLinks() {
    $('replink').textContent = shortLink() || 'Your link is being set up';
    $('lcopy').onclick = function () { var b = $('lcopy'); if (navigator.clipboard) navigator.clipboard.writeText(link()); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy link'; }, 1600); track('copy', { text: 'rep link', sec: 'links' }); };
    $('lshare').onclick = function () { if (navigator.share) navigator.share({ title: 'Book a call with Local AI Registry', text: 'Get your practice named by AI. Guaranteed.', url: link() }).catch(function () {}); else $('lcopy').click(); };
    if (window.QRCode && link() && !$('qr').hasChildNodes()) new QRCode($('qr'), { text: link(), width: 132, height: 132, colorDark: '#0B1A2E', colorLight: '#ffffff' });
    var bk = (ME.stats && ME.stats.bookings) || [];
    $('bookings').innerHTML = bk.length ? bk.map(function (b) { return '<div class="brow"><b>' + esc(b.name || 'Someone') + '</b><span>' + (b.start ? 'Call on ' + new Date(b.start).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Booked ' + new Date(b.at).toLocaleDateString()) + '</span></div>'; }).join('') : '<p class="dsub">No bookings yet. Send your link to a few people you know and they\'ll show up here. Zara will text you the moment someone books.</p>';
    var open = 0; $('scripts').innerHTML = scripts().map(function (x) { if (x.g) return '<div class="scg"><h3>' + x.g + '</h3><p>' + x.sub + '</p></div>'; return '<details class="scr2"' + (open++ === 0 ? ' open' : '') + '><summary><i>' + x.i + '</i><span><b>' + x.h + '</b><em>' + x.w + '</em></span></summary><p>' + esc(x.b).replace(/\n/g, '<br>') + '</p><div class="scbtn">' + copyBtn(x.b, 'Copy message') + '</div></details>'; }).join('');
  }

  /* ---------- marketing kit ---------- */
  function linkedin() {
    var t = (window.OBTerms ? OBTerms.clean(ME.terms || {}).title : 'Practice Growth Partner'), n = fullName();
    var items = [
      { h: 'Headline', b: t + ' at Local AI Registry | Helping practices get named by AI. Guaranteed.' },
      { h: 'About', b: 'Patients don\'t just Google anymore. They ask ChatGPT, Google AI and Perplexity who to see. I help practices get named in those answers.\n\nI\'m a ' + t + ' with Local AI Registry and Lumis Cognition. We get local businesses recommended by AI assistants. Guaranteed. One team instead of a stack of agencies.\n\nIf you run a practice and want to know where you show up in AI today, message me or book time with our founders: ' + shortLink() },
      { h: 'Experience: title', b: t },
      { h: 'Experience: company', b: 'Local AI Registry' },
      { h: 'Experience: description', b: 'Help practices and local businesses get named by AI assistants like ChatGPT, Google AI and Perplexity. Guaranteed. Partner with practice owners on visibility, reputation and growth with one team instead of many agencies.' },
      { h: 'Post to announce it', b: 'Some news: I\'ve joined Local AI Registry as a ' + t + '.\n\nMore people now ask AI who to see instead of searching. We make sure local practices are the ones it names. Guaranteed.\n\nIf you own a practice, or know someone who does, I\'d love to show you where you stand: ' + shortLink() }
    ];
    $('li').innerHTML = items.map(function (x) { return '<div class="scr"><div class="scrh"><b>' + x.h + '</b>' + copyBtn(x.b) + '</div><p>' + esc(x.b).replace(/\n/g, '<br>') + '</p></div>'; }).join('');
  }
  var CREATIVES = [
    { k: 'post1', w: 1080, h: 1080, kind: 'Instagram post', lead: 'Is AI recommending', head: 'your practice?', sub: 'We get practices named by AI. Guaranteed.' },
    { k: 'post2', w: 1080, h: 1350, kind: 'Feed post (tall)', lead: '3 in 4 local searches.', head: 'AI answers first.', sub: 'Let\u2019s make sure it names you. Guaranteed.' },
    { k: 'story1', w: 1080, h: 1920, kind: 'Story', lead: 'Patients ask AI who to see.', head: 'Does it say you?', sub: 'I can get your practice named. Guaranteed.' }
  ];
  function captions() {
    var ph = fmtPhone(ME.phone), L = shortLink();
    return {
      post1: 'When someone asks ChatGPT for the best med spa near them, does your practice come up? I help practices get named by AI. Guaranteed. Text me' + (ph ? ' at ' + ph : '') + ' or book a quick call: ' + L,
      post2: 'More patients ask AI who to see than ever. If your practice isn\'t in those answers, you\'re invisible to them. My team fixes that. Guaranteed. DM me or text' + (ph ? ' ' + ph : ' me') + '.',
      story1: 'Practice owners: want to know if AI recommends you? Text me' + (ph ? ' ' + ph : '') + ' or tap the link in my bio. ' + L
    };
  }
  var LOGO = null;
  function logoImg(cb) {
    if (LOGO) return cb(LOGO);
    var svg = document.querySelector('.navr .lairlk'); if (!svg) return cb(null);
    var s = new XMLSerializer().serializeToString(svg), im = new Image();
    im.onload = function () { LOGO = im; cb(im); }; im.onerror = function () { cb(null); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.indexOf('xmlns=') > -1 ? s : s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
  }
  function wrap(ctx, text, maxW) { var words = text.split(' '), lines = [], cur = ''; words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  function paint(c, x, logo) {
    var W = x.w, H = x.h, ctx = c.getContext('2d'), P = 96, ph = fmtPhone(ME.phone);
    c.width = W; c.height = H;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
    // soft brand band
    ctx.fillStyle = '#F4F1EA'; ctx.fillRect(0, H * 0.62, W, H * 0.38);
    // coral dot eyebrow
    var y = x.h > 1500 ? 300 : 190;
    ctx.fillStyle = '#FF5A3C'; ctx.beginPath(); ctx.arc(P + 9, y - 10, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#1F4FE0'; ctx.font = '700 30px "Bricolage Grotesque", Arial'; ctx.fillText('LOCAL AI REGISTRY', P + 34, y);
    // two-tone headline
    var fs = x.h > 1500 ? 104 : 92; y += fs + 40;
    ctx.font = '400 ' + fs + 'px "Hanken Grotesk", Arial';
    ctx.fillStyle = '#8C94A3'; wrap(ctx, x.lead, W - P * 2).forEach(function (l) { ctx.fillText(l, P, y); y += fs * 1.12; });
    ctx.fillStyle = '#0B1A2E'; wrap(ctx, x.head, W - P * 2).forEach(function (l) { ctx.fillText(l, P, y); y += fs * 1.12; });
    y += 20; ctx.font = '400 40px "Hanken Grotesk", Arial'; ctx.fillStyle = '#46526A';
    wrap(ctx, x.sub, W - P * 2).forEach(function (l) { ctx.fillText(l, P, y); y += 54; });
    // contact block
    var by = H - (x.h > 1500 ? 420 : 300);
    ctx.fillStyle = '#0B1A2E'; ctx.font = '700 52px "Bricolage Grotesque", Arial'; ctx.fillText(ph ? 'Text me ' + ph : 'Message me', P, by);
    ctx.fillStyle = '#46526A'; ctx.font = '400 36px "Hanken Grotesk", Arial'; ctx.fillText(fullName(), P, by + 56);
    // pill
    var pill = 'Guaranteed'; ctx.font = '700 32px "Hanken Grotesk", Arial'; var pw = ctx.measureText(pill).width + 64;
    ctx.fillStyle = '#1F4FE0'; roundRect(ctx, P, by + 96, pw, 66, 33); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(pill, P + 32, by + 140);
    if (logo) { var lw = 420, lh = lw * (logo.height / logo.width || 0.125); ctx.drawImage(logo, P, H - (x.h > 1500 ? 140 : 100) - lh / 2, lw, lh); }
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  var drawn = false;
  function drawCreatives() {
    if (!ME || drawn || !window.OBKit) return; drawn = true;
    window.OBKit(document.getElementById('creatives'), ME);
    if (window.OBSocial) OBSocial(document.getElementById('social'), ME);
  }

  /* ---------- near me: ask AI who it recommends nearby; businesses it doesn't name are the best visits ---------- */
  var nearLoaded = false, NNICHE = 'med spa', MARKET = {}, MAP = null, HERE = null, LASTM = null, LASTL = [];
  var NN = [['med spa', 'Med spas'], ['plastic surgeon', 'Plastic surgeons'], ['dermatologist', 'Dermatologists']];
  // Near me follows the rep: if they've allowed location, search where they are now (e.g. traveling), else around their home address.
  var HERECITY = '';
  function loadNear() {
    if (!ME) return;
    if (nearLoaded) { autoHere(); return; }
    nearLoaded = true;
    var box = $('nearbox'); box.innerHTML = '<p class="dsub">Finding businesses near you...</p>';
    canLocate().then(function (ok) { if (ok) locate(true); else fetchNear(null); });
  }
  function canLocate() {
    try { return navigator.permissions.query({ name: 'geolocation' }).then(function (s) { return s.state === 'granted'; }, function () { return false; }); } catch (e) { return Promise.resolve(false); }
  }
  // Reopening Near me after moving more than 10 miles reloads it for the new spot.
  function autoHere() {
    canLocate().then(function (ok) { if (!ok) return; navigator.geolocation.getCurrentPosition(function (pos) { var p = { lat: pos.coords.latitude, lng: pos.coords.longitude }; if (!HERE || dist(HERE, p) > 10) fetchNear(p); }, function () {}, { timeout: 10000, maximumAge: 300000 }); });
  }
  function fetchNear(here) {
    var box = $('nearbox'); if (here || !(NEAR && NEAR.length)) box.innerHTML = '<p class="dsub">' + (here ? 'Finding businesses where you are now...' : 'Finding businesses near you...') + '</p>';
    return post('ob-places', here ? { action: 'near', here: here } : { action: 'near' }).then(function (j) {
      NEAR = j.list || []; MARKET = {};
      // The live backend names the town for this spot; without it, keep home results and just sort by distance.
      HERE = here; HERECITY = here && j.city ? j.city + (j.st ? ', ' + j.st : '') : '';
      renderNear();
    }).catch(function (e) { if (!here) nearLoaded = false; box.innerHTML = '<div class="nempty"><b>' + esc(e.message) + '</b>' + (e.j && e.j.need_address ? '<a class="cta" href="#account">Add your address</a>' : '') + '</div>'; });
  }
  function market(niche) {
    var k = niche + (HERECITY ? '|' + HERECITY : '');
    if (MARKET[k]) return Promise.resolve(MARKET[k]);
    return post('ob-places', HERECITY ? { action: 'market', niche: niche, here: HERE } : { action: 'market', niche: niche }).then(function (j) { MARKET[k] = j; return j; });
  }
  function norm(n) { return String(n || '').toLowerCase().replace(/&/g, 'and').replace(/\b(the|med ?spa|medspa|llc|inc|md|facs|of|and|clinic|center|aesthetics?|plastic|surgery|dermatology|skin|beauty|wellness)\b/g, ' ').replace(/[^a-z0-9]/g, ''); }
  function named(p, m) {
    var a = norm(p.name), hits = [];
    (m.engines || []).forEach(function (e) { (e.top || []).forEach(function (t) { var b = norm(t.name); if ((p.id && t.id === p.id) || (a && b && (a.indexOf(b) > -1 || b.indexOf(a) > -1) && Math.min(a.length, b.length) >= 4)) hits.push({ engine: e.name, rank: t.rank }); }); });
    return hits;
  }
  function dist(a, b) { var R = 3958.8, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lng - a.lng) * r, x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.sqrt(x)); }
  function srcLabel(m) { return m.source === 'ai' ? m.engines.map(function (e) { return e.name; }).join(' and ') : 'Google Maps'; }
  function renderNear() {
    var box = $('nearbox');
    box.innerHTML = '<div class="nhow"><div><i>1</i><b>Pick a type</b><em>We ask AI who it recommends near you.</em></div><div><i>2</i><b>Find who\u2019s missing</b><em>Great reviews, but AI doesn\u2019t name them.</em></div><div><i>3</i><b>Plan the visit</b><em>Call ahead, show the proof on your phone, walk in.</em></div></div>' +
      '<div class="ntools"><div class="kniche nnch">' + NN.map(function (n) { return '<button type="button" data-nn="' + n[0] + '" class="' + (n[0] === NNICHE ? 'on' : '') + '">' + n[1] + '</button>'; }).join('') + '</div><button type="button" class="dsave" id="nhere">' + (HERE ? 'Back to my home area' : 'Use where I am now') + '</button></div>' +
      (HERECITY ? '<p class="nwhere">' + OBIcon('pin') + '<span>Showing where you are now: <b>' + esc(HERECITY) + '</b>. Closest first.</span></p>' : '') +
      '<div class="mkt" id="mkt"><p class="dsub">Asking AI who it recommends near you. About 10 seconds...</p></div><div class="nmap" id="nmap"></div><div id="nlist"></div><div id="nkol"></div>' +
      '<div id="fdesk"></div>';
    $('nhere').onclick = function () { if (HERE) { HERE = null; HERECITY = ''; fetchNear(null); } else locate(); };
    $('fdesk').innerHTML = frontDesk();
    kols();
    market(NNICHE).then(function (m) {
      LASTM = m;
      var list = NEAR.filter(function (p) { return (p.src || 'med spa') === NNICHE; }).map(function (p) { var h = named(p, m); return Object.assign({ hits: h }, p, HERE && p.lat ? { mi: Math.round(dist(HERE, p) * 10) / 10 } : {}); });
      if (HERE) list.sort(function (a, b) { return a.mi - b.mi; });
      LASTL = list;
      var prospects = list.filter(function (p) { return !p.hits.length; }), top = list.filter(function (p) { return p.hits.length; });
      var when = new Date(m.at).toLocaleDateString([], { month: 'short', day: 'numeric' }), lab = srcLabel(m), ai = m.source === 'ai';
      $('mkt').innerHTML = '<div class="mkth"><div><span class="dkick">' + (ai ? 'What AI recommends today' : 'Google Maps top 10 today') + '</span><b>We asked ' + esc(lab) + ': &ldquo;' + esc(m.query) + '?&rdquo;</b><em>Checked ' + when + '. Businesses on this list already show up, so skip them for now.</em></div><button type="button" class="cpy" id="mktimg">Share this list</button></div>' +
        (m.engines || []).map(function (e) { return '<div class="mkte"><span class="mken">' + esc(e.name) + ' said</span><ol class="mktl">' + (e.top || []).map(function (p) { return '<li><i>' + p.rank + '</i><span>' + esc(p.name) + '</span></li>'; }).join('') + '</ol></div>'; }).join('');
      $('mktimg').onclick = function () { proof(m, null, 'share'); };
      $('nlist').innerHTML = '<h3 class="dh3">Your best visits: great reviews, but ' + (ai ? 'AI doesn\u2019t name them' : 'not in the top 10') + ' (' + prospects.length + ')</h3>' + (prospects.length ? prospects.map(function (p, i) { return row(p, i, true, m); }).join('') : '<p class="dsub">Everyone nearby already shows up. Try another type above.</p>') +
        (top.length ? '<details class="nskip"><summary>Already named by ' + esc(lab) + ' (' + top.length + '). Skip these for now.</summary>' + top.map(function (p, i) { return row(p, i, false, m); }).join('') + '</details>' : '');
      mapIt(prospects, top);
    }).catch(function (e) { $('mkt').innerHTML = '<p class="dsub">' + esc(e.message) + '</p>'; });
  }
  function row(p, i, good, m) {
    var tel = p.phone ? p.phone.replace(/[^\d+]/g, '') : '', ai = m.source === 'ai', who = srcLabel(m), f = first(), L = shortLink();
    var call = 'Hi, this is ' + f + ' with Local AI Registry. Quick one for the owner or office manager: I asked ' + (ai ? who.split(' and ')[0] : 'Google') + ' for the best ' + m.niche + ' near ' + m.city + ', and ' + p.name + ' didn\u2019t come up, even with ' + (p.reviews ? p.reviews + ' great reviews' : 'your great reviews') + '. I saved a screenshot of what it says. Can I stop by and show the owner this week? When are they usually in?';
    var walk = 'Hi! I\u2019m ' + f + ' with Local AI Registry. I called earlier this week. I asked ' + (ai ? who.split(' and ')[0] : 'Google') + ' who the best ' + m.niche + ' near here is, and ' + p.name + ' isn\u2019t on the list. Here it is on my phone. Who\u2019s the best person to show this to?';
    var fol = 'Great meeting you today! Here\u2019s that link to grab 20 minutes with ' + callIntro() + '. You\u2019ll see exactly how we get ' + p.name + ' on that list. Guaranteed: ' + L;
    var meta = esc(p.type || 'Business') + ' &middot; ' + p.mi + ' mi' + (p.rating ? ' &middot; &#9733; ' + (p.rating || 0).toFixed(1) + ' (' + p.reviews + ')' : '');
    if (!good) return '<div class="nrow skip" id="np' + p.id + '"><div class="nn"><i>\u2713</i><div><b>' + esc(p.name) + '</b><span>' + meta + '</span><span class="ntag">Named by ' + esc(p.hits.map(function (h) { return h.engine + ' (#' + h.rank + ')'; }).join(', ')) + '</span></div></div></div>';
    return '<div class="nrow" id="np' + p.id + '"><div class="nn"><i>' + (i + 1) + '</i><div><b>' + esc(p.name) + '</b><span>' + meta + '</span><span class="ntag good">Not named by ' + esc(who) + '. Great visit.</span></div></div>' +
      '<div class="nbtns">' + (tel ? '<a class="cpy" href="tel:' + esc(tel) + '">Call</a>' : '') + (p.maps ? '<a class="cpy" href="' + esc(p.maps) + '" target="_blank" rel="noopener">Directions</a>' : '') + (p.web ? '<a class="cpy" href="' + esc(p.web) + '" target="_blank" rel="noopener">Website</a>' : '') + '</div>' +
      '<details class="nplan"><summary>Plan my visit, step by step</summary><ol class="npl">' +
        '<li><i>' + OBIcon('phone') + '</i><div><b>1. Call ahead</b><em>A day or two before. Ask for the owner or office manager, and when they\u2019re usually in. Ask the front desk person\u2019s name and write it down.</em><p class="npq">' + esc(call) + '</p><div class="nbtns">' + copyBtn(call, 'Copy what to say') + (tel ? '<a class="cpy" href="tel:' + esc(tel) + '">Call now</a>' : '') + '</div></div></li>' +
        '<li><i>' + OBIcon('eye') + '</i><div><b>2. Have the proof ready</b><em>A screenshot of what ' + esc(who) + ' says when someone asks for the best ' + esc(m.niche) + ' near ' + esc(m.city) + ', dated today, with ' + esc(p.name) + ' marked as missing. Show it on your phone at the desk, then text it to them so the owner sees it too.</em><div class="nbtns"><button type="button" class="cta" data-proof="' + esc(p.id) + '" data-pmode="show">Show it on my phone</button><button type="button" class="cpy" data-proof="' + esc(p.id) + '" data-pmode="share">Text it to them</button></div><p class="nfine">Want paper? Tap Text it to them, send it to yourself, and any UPS Store or FedEx can print it from your phone.</p></div></li>' +
        '<li><i>' + OBIcon('door') + '</i><div><b>3. Walk in</b><em>Best times: Tuesday to Thursday, 10 to 11:30am or 2 to 4pm. Use the front desk person\u2019s name. Show the proof first, talk second.</em><p class="npq">' + esc(walk) + '</p><div class="nbtns">' + copyBtn(walk, 'Copy what to say') + '</div></div></li>' +
        '<li><i>' + OBIcon('chat') + '</i><div><b>4. Follow up the same day</b><em>Text the person you met. Your link books a call with ' + callWith() + ', credited to you.</em><p class="npq">' + esc(fol) + '</p><div class="nbtns">' + copyBtn(fol, 'Copy the text') + '<button type="button" class="cta" data-mark="visit" data-loglead="' + esc(p.id) + '">I visited, log the lead</button></div></div></li>' +
      '</ol></details></div>';
  }
  function frontDesk() {
    var tips = [
      [OBIcon('clock'), 'Go at the right time', 'Tuesday to Thursday, 10 to 11:30am or 2 to 4pm. Never Monday morning, lunch, or Friday afternoon.'],
      [OBIcon('target'), 'Ask for the right person', 'At med spas the owner is often an injector with patients all day. Ask for the office or practice manager. They run the calendar.'],
      [OBIcon('user'), 'Learn the front desk person\u2019s name', 'Ask it on the call, write it down, use it when you walk in. They\u2019re your champion, not your blocker.'],
      [OBIcon('gift'), 'Lead with the gift, not the ask', 'Show the proof first. \u201cThis is for the owner, it\u2019s what ChatGPT says about you.\u201d People pass along useful things.'],
      [OBIcon('help'), '\u201cWhat\u2019s this regarding?\u201d', 'Say: \u201cIt\u2019s about how patients find you when they ask AI. I have something quick to show the owner. It takes two minutes.\u201d'],
      [OBIcon('ban'), '\u201cWe already have a marketing company\u201d', 'Say: \u201cPerfect. This is a great thing to ask them about. If they can\u2019t guarantee it, we can.\u201d'],
      [OBIcon('pen'), '\u201cCan you just leave it?\u201d', 'Yes, happily. Write \u201cCall me\u201d with your name and number on it, and ask when the owner is usually in.'],
      [OBIcon('share'), 'Come back within 48 hours', 'Most yeses come on the second visit. Bring coffee for the front desk if you can.'],
      [OBIcon('heart'), 'Do your homework first', 'Like 3 of their Instagram posts and read their newest reviews. Compliment something specific.'],
      [OBIcon('ban'), 'Never pitch the front desk', 'Your only goal is a name, a time, and the proof in front of the owner.']
    ];
    return '<h3 class="dh3">Getting past the front desk</h3><p class="dsub">The front desk decides if the owner ever hears your name. Make their day easier, not harder.</p><div class="fdk">' + tips.map(function (t) { return '<div><i>' + t[0] + '</i><span><b>' + t[1] + '</b><em>' + t[2] + '</em></span></div>'; }).join('') + '</div>';
  }
  /* KOLs near the rep, from Cliq's public-record feed: peer advocates, not prospects. Hidden when there are none. */
  var KOLS = {}, KOLOPEN = null;
  function kols() {
    var k = HERECITY ? HERE.lat.toFixed(1) + ',' + HERE.lng.toFixed(1) : 'home';
    var show = function (list) { if ($('nkol')) $('nkol').innerHTML = kolHtml(list || []); };
    if (KOLS[k]) return show(KOLS[k]);
    post('ob-places', HERECITY ? { action: 'kols', here: HERE } : { action: 'kols' }).then(function (j) { KOLS[k] = j.list || []; show(KOLS[k]); }).catch(function () {});
  }
  function kolWhy(x) {
    var m = x.meetings ? x.meetings.split(', ').slice(0, 2).join(' and ') : 'top meetings';
    return 'Spoke at ' + x.top + ' sessions at ' + m + ' in the last five years' + (x.year ? ', most recently in ' + x.year : '') + '.';
  }
  function kolScript(x) {
    var f = first(), dr = /\b(MD|DO)\b/.test(x.cred) ? 'Dr. ' + x.name.split(' ').slice(-1)[0] : x.name.split(' ')[0];
    return 'Hi ' + dr + ', I\u2019m ' + f + ' with Local AI Registry. You\u2019re one of the names people trust in aesthetics' + (x.city ? ' around ' + x.city : '') + '. I\u2019d love to run a free check on what ChatGPT says about your practice and send it to you, no strings attached. If it\u2019s useful, I\u2019d value an intro to one or two colleagues who should see it too.';
  }
  function kolHtml(list) {
    if (!list.length) return '';
    return '<h3 class="dh3">People who shape this market (' + list.length + ')</h3><p class="dsub">Leading injectors and trainers near you, from public congress programs. Don\u2019t pitch them. Win one as a fan, and their peers hear about us.</p>' +
      '<div class="klist">' + list.map(function (x) {
        var on = KOLOPEN === x.id, q = encodeURIComponent(x.name + ' ' + (x.city || '') + ' ' + (x.st || ''));
        return '<div class="kol' + (on ? ' on' : '') + '"><div class="kolh"><span class="koli">' + OBIcon('star') + '</span><span><b>' + esc(x.name) + (x.cred ? ', ' + esc(x.cred) : '') + '</b><em>' + esc([x.city, x.st].filter(Boolean).join(', ')) + ' \u00b7 ' + x.mi + ' mi</em></span></div>' +
          '<p class="kolw">' + esc(kolWhy(x)) + '</p>' +
          (on ? '<div class="kols"><span class="dkick">How to approach</span><p>' + esc(kolScript(x)) + '</p><button type="button" class="cpy" data-copy="' + esc(kolScript(x)) + '">Copy message</button></div>' : '') +
          '<div class="kola"><button type="button" class="dsave" data-kol="' + esc(x.id) + '">' + (on ? 'Hide' : 'How to approach') + '</button><a class="dsave" href="https://www.google.com/maps/search/?api=1&query=' + q + '" target="_blank" rel="noopener">Find their practice</a><button type="button" class="dsave" data-kolsave="' + esc(x.id) + '">Save to my leads</button></div></div>';
      }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-kol]'); if (b) { var id = b.getAttribute('data-kol'); KOLOPEN = KOLOPEN === id ? null : id; track('click', { text: 'KOL: how to approach', sec: 'near' }); kols(); return; }
    var s = e.target.closest('[data-kolsave]'); if (s) {
      var all = [].concat.apply([], Object.keys(KOLS).map(function (k) { return KOLS[k]; })), x = all.filter(function (y) { return y.id === s.getAttribute('data-kolsave'); })[0];
      if (x) { addLead({ business: x.name + (x.cred ? ', ' + x.cred : ''), city: x.city, how: 'KOL', stage: 'list' }, true); s.textContent = 'Saved'; s.disabled = true; track('click', { text: 'KOL: save to leads', sec: 'near' }); }
    }
  });
  function locate(quiet) {
    var b = $('nhere');
    if (!navigator.geolocation) { if (quiet) fetchNear(null); else if (b) b.textContent = 'Location isn\u2019t available here'; return; }
    if (b) b.textContent = 'Finding you...';
    navigator.geolocation.getCurrentPosition(function (pos) { if (!quiet) track('click', { text: 'Near me: use my location', sec: 'near' }); fetchNear({ lat: pos.coords.latitude, lng: pos.coords.longitude }); },
      function () { if (quiet) fetchNear(null); else if (b) b.textContent = 'Allow location in your browser to use this'; }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-nn]'); if (b) { NNICHE = b.getAttribute('data-nn'); renderNear(); return; }
    var lg = e.target.closest('[data-loglead]'); if (lg && LASTM) { var lp = LASTL.filter(function (x) { return x.id === lg.getAttribute('data-loglead'); })[0]; if (lp) addLead({ business: lp.name, place_id: lp.id, city: LASTM.city, phone: lp.phone || '', how: 'Walk-in', stage: 'talked' }, true); }
    var pb = e.target.closest('[data-proof]'); if (pb && LASTM) { var p = LASTL.filter(function (x) { return x.id === pb.getAttribute('data-proof'); })[0]; proof(LASTM, p, pb.getAttribute('data-pmode')); }
  });
  /* The printout: what AI said for the search, dated, with the business called out as missing. */
  function proof(m, p, mode) {
    var e = (m.engines || [])[0] || { name: 'Google Maps', top: m.top || [] }, ai = m.source === 'ai', list = (e.top || []).slice(0, 10);
    var W = 1080, H = 470 + list.length * 84 + (p ? 190 : 30) + 300, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d'), F = "'Hanken Grotesk', Arial, sans-serif", BF = "'Bricolage Grotesque', Arial, sans-serif";
    var fit = function (t, max) { t = String(t || ''); if (c.measureText(t).width <= max) return t; while (t.length > 1 && c.measureText(t + '\u2026').width > max) t = t.slice(0, -1); return t.trim() + '\u2026'; };
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#FF5A3C'; c.beginPath(); c.arc(79, 99, 10, 0, 7); c.fill(); c.fillStyle = '#1F4FE0'; c.font = '700 30px ' + BF; c.fillText((ai ? 'WHAT ' + e.name.toUpperCase() + ' SAYS' : 'GOOGLE MAPS TOP 10').replace("'", ''), 104, 110);
    c.fillStyle = '#8C94A3'; c.font = '400 54px ' + F; c.fillText('We asked:', 70, 205);
    c.fillStyle = '#0B1A2E'; c.font = '400 58px ' + F; c.fillText(fit('\u201c' + m.query.replace(/^best/, 'Best') + '?\u201d', W - 140), 70, 285);
    c.fillStyle = '#8C94A3'; c.font = '400 30px ' + F; c.fillText('Asked ' + new Date(m.at).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), 70, 340);
    list.forEach(function (t, i) { var y = 440 + i * 84; c.fillStyle = i % 2 ? '#fff' : '#F6F7F9'; c.fillRect(50, y - 54, W - 100, 78); c.fillStyle = '#1F4FE0'; c.font = '700 34px ' + F; c.fillText(String(t.rank), 80, y); c.fillStyle = '#0B1A2E'; c.font = '400 36px ' + F; c.fillText(fit(t.name, W - 240), 145, y); });
    var by = 440 + list.length * 84 + 10;
    if (p) { c.fillStyle = '#FDEDEA'; c.fillRect(50, by - 10, W - 100, 150); c.fillStyle = '#B42318'; c.font = '700 32px ' + F; c.fillText('Not on the list:', 80, by + 46); c.fillStyle = '#0B1A2E'; c.font = '700 46px ' + F; c.fillText(fit(p.name, W - 160), 80, by + 108); by += 170; }
    var fy = by + 90; c.font = '400 52px ' + F; c.fillStyle = '#8C94A3'; var l1 = 'We get you on this list. '; c.fillText(l1, 70, fy); c.fillStyle = '#1F4FE0'; var w1 = c.measureText(l1).width; if (70 + w1 + c.measureText('Guaranteed.').width > W - 60) { c.fillText('Guaranteed.', 70, fy + 64); fy += 64; } else c.fillText('Guaranteed.', 70 + w1, fy);
    c.fillStyle = '#0B1A2E'; c.font = '700 36px ' + BF; c.fillText(fit(fullName() + (fmtPhone(ME.phone) ? ' \u00b7 ' + fmtPhone(ME.phone) : ''), W - 140), 70, fy + 80);
    c.fillStyle = '#46526A'; c.font = '400 28px ' + F; c.fillText('Local AI Registry \u00b7 localairegistry.com', 70, fy + 124);
    track('click', { text: 'Proof ' + (mode || '') + ' ' + (p ? p.name : m.niche), sec: 'near' });
    if (mode === 'print') mode = 'show';
    if (mode === 'show') {
      var ov = document.createElement('div'); ov.className = 'pshow'; ov.innerHTML = '<button type="button" class="pshx" aria-label="Close">&times;</button><div class="pscroll"><img alt="What AI says" src="' + cv.toDataURL('image/png') + '"></div><div class="psb"><button type="button" class="dsave" data-pshare>Text it to them</button><button type="button" class="cta" data-pdone>Done</button></div>';
      ov.addEventListener('click', function (x) { if (x.target.closest('[data-pshare]')) { proof(m, p, 'share'); return; } if (x.target.closest('[data-pdone]') || x.target.closest('.pshx')) { ov.remove(); document.body.classList.remove('kmodal-on'); } }); document.body.appendChild(ov); document.body.classList.add('kmodal-on');
      return;
    }
    if (mode === 'print') {
      var url = cv.toDataURL('image/png'), w = window.open('', '_blank');
      if (!w) return;
      w.document.write('<!doctype html><title>' + esc(p ? p.name : m.query) + '</title><style>@page{size:letter;margin:0}body{margin:0}img{width:100%;display:block}</style><img src="' + url + '" onload="setTimeout(function(){print()},300)">'); w.document.close();
      return;
    }
    cv.toBlob(function (blob) {
      var f = new File([blob], 'What AI says ' + (p ? p.name : m.niche).replace(/[^A-Za-z0-9 ]/g, '') + '.png', { type: 'image/png' });
      var cap = p ? 'Hi! Here\u2019s what ' + (ai ? e.name : 'Google') + ' says when someone asks for the best ' + m.niche + ' near ' + m.city + ' today. ' + p.name + ' isn\u2019t on it yet. We get businesses on this list. Guaranteed. Happy to show you how: ' + shortLink() : 'What ' + (ai ? e.name : 'Google') + ' recommends for "' + m.query + '" today.';
      try { navigator.clipboard.writeText(cap); } catch (x) {}
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
    }, 'image/png');
  }
  function mapIt(prospects, top) {
    var go = function () {
      var a = ME.profile.address; if (MAP) { MAP.remove(); MAP = null; }
      var m = MAP = L.map('nmap', { scrollWheelZoom: false }).setView([a.lat, a.lng], 12);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19 }).addTo(m);
      var me2 = HERE || a; L.circleMarker([me2.lat, me2.lng], { radius: 9, color: '#fff', fillColor: HERE ? '#1F4FE0' : '#0B1A2E', fillOpacity: 1, weight: 3 }).addTo(m).bindTooltip(HERE ? 'You, right now' : 'Your address');
      var pts = [[me2.lat, me2.lng]];
      var pin = function (p, i, good) { if (!p.lat) return; pts.push([p.lat, p.lng]); L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'npin' + (good ? ' good' : ' skip'), html: '<span>' + (good ? i + 1 : '') + '</span>', iconSize: [26, 26] }) }).addTo(m).bindPopup('<b>' + esc(p.name) + '</b><br>' + (good ? 'Not named by AI. Great visit.' : 'Already named')).on('click', function () { var r = document.getElementById('np' + p.id); if (r) { r.scrollIntoView({ behavior: 'smooth', block: 'center' }); r.classList.add('hl'); setTimeout(function () { r.classList.remove('hl'); }, 1500); } }); };
      top.forEach(function (p, i) { pin(p, i, false); }); prospects.forEach(function (p, i) { pin(p, i, true); });
      if (pts.length > 1) m.fitBounds(pts, { padding: [24, 24], maxZoom: 13 });
    };
    if (window.L) return go();
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
    var s2 = document.createElement('script'); s2.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s2.onload = go; document.head.appendChild(s2);
  }

  /* ---------- account (with address autocomplete) ---------- */
  var ADDR = null, sess = Math.random().toString(36).slice(2), atimer = null;
  window.OBAddr = function (input, list, onPick) {
    input.addEventListener('input', function () {
      clearTimeout(atimer); var q = input.value.trim(); if (q.length < 4) { list.hidden = true; return; }
      atimer = setTimeout(function () {
        post('ob-places', { action: 'auto', q: q, session: sess }).then(function (j) {
          list.innerHTML = (j.results || []).map(function (r) { return '<li><button type="button" data-pid="' + esc(r.id) + '">' + esc(r.text) + '</button></li>'; }).join(''); list.hidden = !(j.results || []).length;
        }).catch(function () { list.hidden = true; });
      }, 250);
    });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pid]'); if (!b) return; list.hidden = true; input.value = b.textContent;
      post('ob-places', { action: 'detail', id: b.getAttribute('data-pid'), session: sess }).then(function (j) { sess = Math.random().toString(36).slice(2); input.value = j.address.formatted; onPick(j.address); }).catch(function () {});
    });
    input.addEventListener('blur', function () { setTimeout(function () { list.hidden = true; }, 200); });
    // Keyboard: arrows move through suggestions, Enter picks, Escape closes.
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list');
    input.addEventListener('keydown', function (e) {
      var opts = [].slice.call(list.querySelectorAll('[data-pid]')); if (list.hidden || !opts.length) return;
      var cur = opts.indexOf(list.querySelector('.act'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); cur = e.key === 'ArrowDown' ? (cur + 1) % opts.length : (cur <= 0 ? opts.length - 1 : cur - 1);
        opts.forEach(function (o, k) { o.classList.toggle('act', k === cur); }); opts[cur].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && cur > -1) { e.preventDefault(); opts[cur].click(); }
      else if (e.key === 'Escape') { list.hidden = true; }
    });
  };
  function account() {
    var pr = ME.profile || {};
    $('a_pref').value = pr.preferred || ME.name || ''; $('a_phone').value = fmtPhone(ME.phone); $('a_email').value = ME.email || '';
    $('a_addr').value = (pr.address && pr.address.formatted) || ''; $('a_li').value = pr.linkedin || ''; $('a_ig').value = pr.instagram ? '@' + pr.instagram : '';
    window.OBAddr($('a_addr'), $('a_addrs'), function (a) { ADDR = a; });
    $('a_phone').addEventListener('input', function () { var d = this.value.replace(/\D/g, '').slice(0, 10); this.value = d.length > 6 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : d.length > 3 ? '(' + d.slice(0, 3) + ') ' + d.slice(3) : d; });
    $('acct').onsubmit = function (e) {
      e.preventDefault(); $('a_err').textContent = '';
      var d = $('a_phone').value.replace(/\D/g, ''); if (d.length !== 10) { $('a_err').textContent = 'Enter a 10-digit mobile number.'; return; }
      var body = { preferred: $('a_pref').value, phone: '+1' + d, linkedin: $('a_li').value, instagram: $('a_ig').value };
      if (ADDR) body.address = ADDR;
      var b = $('a_save'); b.disabled = true; b.textContent = 'Saving...';
      post('ob-profile', body).then(function (j) { ME.profile = j.profile; ME.phone = j.phone; b.textContent = 'Saved'; drawn = false; nearLoaded = false; NEAR = null; checks(); renderLinks(); linkedin(); setTimeout(function () { b.textContent = 'Save'; b.disabled = false; }, 1400); })
        .catch(function (x) { $('a_err').textContent = x.message; b.textContent = 'Save'; b.disabled = false; });
    };
  }

  /* ---------- Message Zara: the same conversation as texts, so she remembers both ---------- */
  var MC = { open: false, msgs: [], busy: false, t: null };
  function mcSeen() { try { return localStorage.getItem('marcus_seen') || ''; } catch (e) { return ''; } }
  function mcMark() { var l = MC.msgs[MC.msgs.length - 1]; if (l) try { localStorage.setItem('marcus_seen', l.at); } catch (e) {} mcDot(); }
  function mcDot() { var b = $('mcbtn'); if (!b) return; var l = MC.msgs.filter(function (m) { return !m.me; }).pop(); b.classList.toggle('new', !!(l && l.at > mcSeen() && !MC.open)); }
  function mcLoad() { return post('ob-marcus', { action: 'list' }).then(function (j) { MC.msgs = j.messages || []; if (MC.open) { mcDraw(); mcMark(); } else mcDot(); }).catch(function () {}); }
  function mcLink(s) { return esc(s).replace(/\b((?:https?:\/\/)?(?:[a-z0-9-]+\.)*(?:localairegistry|lumiscognition)\.com(?:\/[^\s<]*)?)/gi, function (u) { var h = /^https?:/i.test(u) ? u : 'https://' + u; return '<a href="' + h + '" target="_blank" rel="noopener">' + u + '</a>'; }); }
  function mcDraw() {
    var box = $('mclist'); if (!box) return;
    var last = '';
    box.innerHTML = (MC.msgs.length ? '' : '<p class="mcempty">Ask Zara anything: what to say to an owner, how to handle a pushback, what to do next. She remembers your texts too.</p><p class="mcempty"><button type="button" class="cpy" data-mcprac>Practice the AI audit with Zara</button></p>') + MC.msgs.map(function (m) {
      var d = new Date(m.at).toDateString(), sep = d !== last ? '<p class="mcday">' + new Date(m.at).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) + '</p>' : ''; last = d;
      var img = m.img && /^https:\/\/audit\.localairegistry\.com\//.test(m.img) ? '<a class="mcimg" href="' + esc(m.img) + '" target="_blank" rel="noopener"><img src="' + esc(m.img) + '" alt="The audit screen Zara is asking about" loading="lazy"></a>' : '';
      var demo = m.demo && /^https:\/\/audit\.localairegistry\.com\//.test(m.demo) ? '<a class="mcdemo" href="' + esc(m.demo) + '" target="_blank" rel="noopener">Open this screen in the demo</a>' : '';
      return sep + '<div class="mcb ' + (m.me ? 'me' : 'him') + (img ? ' wide' : '') + '"><p>' + mcLink(m.text).replace(/\n/g, '<br>') + '</p>' + img + demo + '<time>' + new Date(m.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + (m.ch === 'text' ? ' \u00b7 by text' : '') + (m.team ? ' \u00b7 from the team' : '') + '</time></div>';
    }).join('') + (MC.busy ? '<div class="mcb him typing"><p><i></i><i></i><i></i></p></div>' : '');
    box.scrollTop = box.scrollHeight;
  }
  function mcOpen(v) {
    MC.open = v; var pn = $('mcpanel'); if (!pn) return;
    pn.hidden = !v; document.body.classList.toggle('mc-on', v);
    if (v) { mcDraw(); mcLoad(); mcMark(); setTimeout(function () { var i = $('mcin'); if (i && innerWidth > 760) i.focus(); }, 50); clearInterval(MC.t); MC.t = setInterval(mcLoad, 30000); track('click', { text: 'Opened Zara chat', sec: 'marcus' }); }
    else clearInterval(MC.t);
    mcDot();
  }
  // Audit practice: Zara plays the owner of the demo business and shows each screen of the real audit; the rep answers in the chat.
  function mcPractice(restart) {
    if (OB.preview) return; if (!$('mcbtn')) mcMount(); if (!MC.open) mcOpen(true); if (MC.busy) return;
    MC.busy = true; mcDraw(); track('click', { text: 'Started the audit practice with Zara', sec: 'marcus' });
    post('ob-marcus', { action: 'practice', restart: !!restart }).then(function (j) { MC.busy = false; MC.msgs = j.messages || MC.msgs; mcDraw(); mcMark(); })
      .catch(function (x) { MC.busy = false; MC.msgs.push({ at: new Date().toISOString(), me: false, text: x.message, ch: 'app' }); mcDraw(); });
  }
  window.OBPractice = mcPractice;
  function mcMount() {
    if ($('mcbtn') || OB.preview) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'mcbtn'; b.className = 'mcbtn'; b.setAttribute('aria-label', 'Message Zara');
    b.innerHTML = '<span class="mcav"><img src="/zara.jpg" alt="" width="34" height="34"></span><span class="mct">Message Zara</span>';
    var pn = document.createElement('section'); pn.id = 'mcpanel'; pn.className = 'mcpanel'; pn.hidden = true; pn.setAttribute('aria-label', 'Chat with Zara');
    pn.innerHTML = '<header><span class="mcav"><img src="/zara.jpg" alt="" width="34" height="34"></span><div><b>Zara Fontaine</b><span>Your coach. Same chat as your texts.</span></div><button type="button" class="mcprac" data-mcprac title="Zara plays the owner and walks you through every screen of the audit">Practice the audit</button><button type="button" class="mcx" id="mcx" aria-label="Close">\u00d7</button></header><div class="mclist" id="mclist" aria-live="polite"></div>' +
      '<form id="mcform" class="mcform"><textarea id="mcin" rows="1" maxlength="1500" placeholder="Message Zara" aria-label="Message Zara"></textarea><button type="submit" class="cta">Send</button></form>';
    document.body.appendChild(b); document.body.appendChild(pn);
    b.onclick = function () { mcOpen(!MC.open); };
    $('mcx').onclick = function () { mcOpen(false); };
    var inp = $('mcin');
    inp.addEventListener('input', function () { inp.style.height = 'auto'; inp.style.height = Math.min(140, inp.scrollHeight) + 'px'; });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && innerWidth > 760) { e.preventDefault(); $('mcform').requestSubmit(); } });
    $('mcform').addEventListener('submit', function (e) {
      e.preventDefault(); var text = inp.value.trim(); if (!text || MC.busy) return;
      MC.msgs.push({ at: new Date().toISOString(), me: true, text: text, ch: 'app' }); MC.busy = true; inp.value = ''; inp.style.height = 'auto'; mcDraw();
      post('ob-marcus', { action: 'send', text: text }).then(function (j) { MC.busy = false; MC.msgs = j.messages || MC.msgs; mcDraw(); mcMark(); })
        .catch(function (x) { MC.busy = false; MC.msgs.push({ at: new Date().toISOString(), me: false, text: x.message, ch: 'app' }); mcDraw(); });
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && MC.open) mcOpen(false); });
    pn.addEventListener('click', function (e) { if (e.target.closest('[data-mcprac]')) mcPractice(); });
    mcLoad();
  }

  /* ---------- sign in with Google (Account tab) ---------- */
  function signinCard() {
    var el = $('asignin'); if (!el || !ME || OB.preview) return;
    if (ME.google_login) { el.innerHTML = '<div class="lgm on"><div><b>You sign in with Google</b><span>' + esc(ME.google_login) + '. Your old personal link no longer opens your account.</span></div><button type="button" class="lgbtn" id="asout">Sign out of this device</button></div>'; return; }
    el.innerHTML = '<div class="lgm"><div><b>Sign in with Google from now on</b><span>Safer than your personal link. Once you do, the link stops working, so nobody you forwarded it to can get in. Use your @localairegistry.com account.</span></div><div id="agbtn"></div><p class="lmiss" id="agerr" role="alert"></p></div>';
    OB.googleButton($('agbtn'), function (j) { if (j && j.t) { xpToast('Done. You sign in with Google now.'); setTimeout(function () { OB.signedIn(j); }, 900); } else $('agerr').textContent = (j && j.error) || 'That didn\u2019t work. Try again.'; });
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('#asout')) return;
    post('ob-rep-signout', {}).catch(function () {}).then(function () { try { localStorage.removeItem('ob_t'); localStorage.removeItem('ob_me'); localStorage.removeItem('ob_state'); } catch (x) {} location.href = location.pathname; });
  });

  /* ---------- Pay: what the rep's open pipeline is worth to them, from their own terms ---------- */
  var ODDS = { talked: 0.1, intro: 0.1, booked: 0.25, proposal: 0.4, nego: 0.6 };
  function payPipe() {
    var el = $('paypipe'); if (!el || !ME) return;
    var go = function () {
      var tt = window.OBTerms ? OBTerms.clean(ME.terms || {}) : {}, rate = window.OBTerms ? OBTerms.total(tt) : 5, bonus = Number(tt.bonus_team) || 0;
      var open = (LEADS || []).filter(function (l) { return OPEN.indexOf(l.stage) >= 0; }), priced = open.filter(function (l) { return lval(l) > 0; });
      if (!open.length) { el.innerHTML = ''; return; }
      var all = priced.reduce(function (a, l) { return a + lval(l) * rate / 100; }, 0), likely = priced.reduce(function (a, l) { return a + lval(l) * rate / 100 * (ODDS[l.stage] || 0); }, 0);
      var top = priced.slice().sort(function (a, b) { return lval(b) - lval(a); }).slice(0, 3);
      el.innerHTML = '<div class="ppipe"><span class="ppe">Your pipeline, paid to you</span><div class="ppn"><div><b>' + money(all) + '<small>/mo</small></b><em>if every open deal signs</em></div><div><b>' + money(likely) + '<small>/mo</small></b><em>likely, by stage</em></div>' +
        (bonus ? '<div><b>' + money(bonus * priced.length) + '</b><em>in 3-month bonuses</em></div>' : '') + '</div>' +
        '<p>' + rate + '% of ' + priced.length + ' priced deal' + (priced.length === 1 ? '' : 's') + (open.length > priced.length ? '. ' + (open.length - priced.length) + (open.length - priced.length === 1 ? ' more has' : ' more have') + ' no value yet: add one in the lead\u2019s account profile.' : '.') +
        (top.length ? ' Biggest: ' + top.map(function (l) { return esc(l.business) + ' (' + money(lval(l) * rate / 100) + '/mo to you)'; }).join(', ') + '.' : '') + '</p></div>';
    };
    if (LEADS) go(); else post('ob-lead', { action: 'list' }).then(function (j) { LEADS = j.leads || []; LEADN = LEADS.length; go(); }).catch(function () {});
  }

  /* ---------- leads ---------- */
  var STG = [['list', 'On my list'], ['talked', 'Talked'], ['intro', 'Reached out'], ['booked', 'Call booked'], ['proposal', 'Proposal sent'], ['nego', 'Negotiating'], ['signed', 'Signed'], ['lost', 'Not now']];
  var LEADS = null;
  function loadLeads() {
    var box = $('leads'); if (!box) return;
    if (!LEADS) box.innerHTML = '<p class="dsub">Loading your leads...</p>';
    Promise.all([post('ob-lead', { action: 'list' }), gLoad()]).then(function (r) { var j = r[0]; LEADS = j.leads || []; LEADN = LEADS.length; drawLeads(); checks(); }).catch(function (x) { box.innerHTML = '<p class="dsub">' + esc(x.message) + '</p>'; });
  }
  /* Gmail and Calendar: the rep connects their own work account (read-only). Mail and meetings with leads land on the timeline,
     and people they write to or meet who aren't leads yet show up as suggestions. */
  var GST = null;
  function gLoad() { return post('ob-google', { action: 'status' }).then(function (j) { GST = j; }, function () { GST = null; }); }
  function gAgo(s) { var m = Math.round((Date.now() - new Date(s).getTime()) / 6e4); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago'; }
  function gBox() {
    var g = GST; if (!g || !g.ready) return '';
    if (!g.connected) return '<div class="lgm"><div><b>' + (g.reconnect ? 'Reconnect your Gmail and Calendar' : 'Connect your work Gmail and Calendar') + '</b><span>Emails and meetings with your leads land on their timeline on their own, and people you email show up here as suggested leads. Read-only. Only you see it.</span></div><button type="button" class="cta" id="gcon">Connect</button></div>';
    var sg = g.suggestions || [];
    return '<div class="lgm on"><div><b>Gmail and Calendar connected</b><span>' + esc(g.email) + (g.synced_at ? ' \u00b7 synced ' + esc(gAgo(g.synced_at)) : ' \u00b7 first sync running') + '</span></div><button type="button" class="lgbtn" id="gsync">Sync now</button><button type="button" class="lgbtn" id="gdis">Disconnect</button></div>' +
      (sg.length ? '<div class="lcard lsug"><h3 class="lh">Suggested leads \u00b7 ' + sg.length + '</h3><p class="lmiss">People you emailed or met who aren\u2019t in your leads yet.</p>' + sg.slice(0, 8).map(function (x) {
        return '<div class="lsg"><span class="lav">' + esc(initials(x.name || x.email)) + '</span><span class="lrn"><b>' + esc(x.name || x.email) + '</b><span>' + esc(x.name ? x.email : '') + (x.subject ? (x.name ? ' \u00b7 ' : '') + esc(x.subject) : '') + ' \u00b7 ' + esc(lago(x.last_at)) + '</span></span>' +
          '<button type="button" class="lgbtn" data-gno="' + esc(x.id) + '">Not a lead</button><button type="button" class="cta" data-gadd="' + esc(x.id) + '">Add</button></div>';
      }).join('') + '</div>' : '');
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#gcon')) { t.disabled = true; post('ob-google', { action: 'start' }).then(function (j) { location.href = j.url; }).catch(function (x) { t.disabled = false; xpToast(x.message); }); return; }
    if (t.closest('#gsync')) { t.disabled = true; t.textContent = 'Syncing...'; post('ob-google', { action: 'sync' }).then(function (j) { xpToast(j.recent ? 'Already up to date' : 'Synced \u00b7 ' + (j.touches || 0) + ' new on your timeline'); LEADS = null; loadLeads(); }).catch(function (x) { t.disabled = false; t.textContent = 'Sync now'; xpToast(x.message); }); return; }
    if (t.closest('#gdis')) { if (!confirm('Disconnect your Gmail and Calendar? What\u2019s already on your timeline stays.')) return; post('ob-google', { action: 'disconnect' }).then(function () { xpToast('Disconnected'); loadLeads(); }).catch(function (x) { xpToast(x.message); }); return; }
    var a = t.closest('[data-gadd]'), n = t.closest('[data-gno]');
    if (a || n) {
      var id = (a || n).getAttribute(a ? 'data-gadd' : 'data-gno');
      if (GST && GST.suggestions) GST.suggestions = GST.suggestions.filter(function (x) { return x.id !== id; });
      post('ob-google', { action: a ? 'suggest-add' : 'suggest-dismiss', id: id }).then(function () { if (a) { xpToast('+25 points \u00b7 Lead logged'); LEADS = null; loadLeads(); } else drawLeads(); }).catch(function (x) { xpToast(x.message); loadLeads(); });
    }
  });
  (function () {   // back from Google's connect screen
    var g = new URLSearchParams(location.search).get('g'); if (!g) return;
    var M = { ok: 'Connected. Your emails and meetings are syncing.', domain: 'Use your @localairegistry.com Google account to connect.', scopes: 'Allow both Gmail and Calendar, then try again.', cancelled: 'Connect cancelled.', expired: 'That connect link expired. Try again.', setup: 'Gmail connect isn\u2019t set up yet.', failed: 'Couldn\u2019t connect. Try again.' };
    setTimeout(function () { try { xpToast(M[g] || M.failed); } catch (e) {} }, 800);
    try { var u = new URL(location.href); u.searchParams.delete('g'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) {}
  })();
  /* Lead desk, laid out like a CRM: a pipeline summary, Table / Board / Today views, and a lead record with the prospect,
     a draft account profile (filled from what we know, gaps marked), the next step, activity and proposals. */
  var LVIEW = null, LSORT = 'last'; try { LVIEW = localStorage.getItem('lead.view'); } catch (e) {}
  var DAY = 864e5, OPEN = ['talked', 'intro', 'booked', 'proposal', 'nego'];
  var FREE = /@(gmail|googlemail|yahoo|hotmail|outlook|live|icloud|me|aol|msn|comcast|att|proton)\./i;
  var PF = [['industry', 'Industry', 'Med spa'], ['website', 'Website', 'glowmedspa.com'], ['locations', 'Locations', '2 (Irvine, Tustin)'], ['size', 'Team size', '12 staff'],
    ['decision', 'Decision maker', 'Dana Lee, owner'], ['plan', 'Plan discussed', 'AI visibility, Growth'], ['value', 'Monthly value ($)', '3500'], ['competitors', 'Competitors', 'Skin Lab, Lux MD']];
  function ldate(s) { return s ? new Date(s) : null; }
  function lshort(s) { var d = ldate(s); return d ? d.toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''; }
  function lwhen(s) { var d = ldate(s); return d ? d.toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''; }
  function lago(s) { var d = ldate(s); if (!d) return ''; var n = Math.floor((Date.now() - d.getTime()) / DAY); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + 'd ago'; }
  function llast(l) { var t = [l.updated_at, l.at]; (l.t || []).forEach(function (x) { t.push(x[0]); }); (l.props || []).forEach(function (p) { if (p.last) t.push(p.last); }); return t.filter(Boolean).sort().pop() || ''; }
  function lnextUp(l) { var d = ldate(l.next_at); return d && d.getTime() > Date.now() - 2 * 36e5 && d.getTime() < Date.now() + 14 * DAY; }
  function lhot(l) { return (l.props || []).some(function (p) { return p.last && Date.now() - new Date(p.last).getTime() < 3 * DAY; }); }
  function ldue(l) {
    if (OPEN.indexOf(l.stage) < 0 || lnextUp(l)) return false;
    var nd = ldate(l.next_at); if (nd && nd.getTime() < Date.now()) return true;
    return Date.now() - new Date(llast(l)).getTime() > 3 * DAY;
  }
  function stName(k) { var s = STG.filter(function (x) { return x[0] === k; })[0]; return s ? s[1] : k; }
  function lprof(l) {   // saved profile, plus drafts from what we already know (marked so the rep can confirm)
    var p = Object.assign({}, l.profile || {}), d = {};
    var ppl = lpeople(l), em = (ppl.filter(function (x) { return x[1] && !FREE.test(x[1]); })[0] || [])[1];
    if (!p.website && em) { p.website = em.split('@')[1]; d.website = 'From their email'; }
    if (!p.decision && ppl[0] && ppl[0][0]) { p.decision = ppl[0][0]; d.decision = 'First contact'; }
    if (!p.locations && l.city) { p.locations = l.city; d.locations = 'From the city'; }
    return { p: p, d: d, filled: PF.filter(function (f) { return p[f[0]]; }).length };
  }
  function lpeople(l) {
    var out = (Array.isArray(l.people) ? l.people : []).map(function (x) { return Array.isArray(x) ? [x[0] || '', x[1] || '', x[2] || ''] : [x.name || '', x.email || '', x.phone || '']; }).filter(function (x) { return x[0] || x[1] || x[2]; });
    if (!out.length && (l.contact || l.email || l.phone)) out.push([l.contact || '', l.email || '', l.phone || '']);
    return out;
  }
  function lval(l) { var v = Number(((l.profile || {}).value || '').toString().replace(/[^\d.]/g, '')); return v > 0 ? v : 0; }
  function money(v) { return '$' + Math.round(v).toLocaleString(); }
  function initials(n) { return String(n || '?').replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function pill(st) { return '<em class="lpill s-' + esc(st) + '">' + esc(stName(st)) + '</em>'; }
  function ldr(l, sub) {
    return '<button type="button" class="ldr s-' + esc(l.stage) + '" data-lopen="' + esc(l.id) + '"><span class="lav">' + esc(initials(l.business)) + '</span><span class="lrn"><b>' + esc(l.business) + '</b><span>' + sub + '</span></span>' +
      (lhot(l) ? '<i class="lhot">Reading</i>' : '') + pill(l.stage) + '</button>';
  }
  function drawLeads(msg) {
    var box = $('leads'), L = LEADS || [];
    var open = L.filter(function (l) { return OPEN.indexOf(l.stage) >= 0; });
    var pipe = open.reduce(function (a, l) { return a + lval(l); }, 0), won = L.filter(function (l) { return l.stage === 'signed'; });
    var up = L.filter(lnextUp).sort(function (a, b) { return a.next_at.localeCompare(b.next_at); });
    var hot = L.filter(function (l) { return lhot(l) && !lnextUp(l); });
    var due = L.filter(function (l) { return ldue(l) && !lhot(l); }).sort(function (a, b) { return llast(a).localeCompare(llast(b)); });
    var nToday = up.length + hot.length + due.length;
    var wide = innerWidth >= 760;
    var view = ['today', 'pipe', 'table'].indexOf(LVIEW) >= 0 ? LVIEW : 'table';
    var html = gBox() + '<div class="lkpi"><div><span>Open pipeline</span><b>' + (pipe ? money(pipe) + '<small>/mo</small>' : open.length + ' deals') + '</b><em>' + open.length + ' open deal' + (open.length === 1 ? '' : 's') + '</em></div>' +
      '<div><span>Calls coming up</span><b>' + up.length + '</b><em>next 14 days</em></div>' +
      '<div><span>Need a follow-up</span><b>' + due.length + '</b><em>quiet 3+ days</em></div>' +
      '<div><span>Won</span><b>' + won.length + '</b><em>' + (won.reduce(function (a, l) { return a + lval(l); }, 0) ? money(won.reduce(function (a, l) { return a + lval(l); }, 0)) + '/mo' : 'signed accounts') + '</em></div></div>' +
      (msg ? '<p class="lok">' + esc(msg) + '</p>' : '');
    html += '<div class="ltool"><div class="lviews" role="tablist">' + [['table', 'All leads \u00b7 ' + L.length], ['pipe', 'Board'], ['today', 'Today' + (nToday ? ' \u00b7 ' + nToday : '')]].map(function (v) { return '<button type="button" role="tab" data-lview="' + v[0] + '" aria-selected="' + (view === v[0]) + '">' + v[1] + '</button>'; }).join('') + '</div>' +
      '<input type="search" class="lq" id="lq" placeholder="Search leads" aria-label="Search leads"><button type="button" class="cta lnewb" id="lnew">+ New lead</button></div>';
    if (!L.length) { box.innerHTML = html + '<p class="lempty">No leads yet. Add anyone you\u2019ve talked to with <b>+ New lead</b>. Anyone who books from your link shows up here on their own.</p>'; return; }
    if (view === 'today') {
      html += '<div class="lcard">' + (up.length ? '<h3 class="lh">Coming up</h3>' + up.map(function (l) { return ldr(l, esc(lwhen(l.next_at)) + (l.next_text ? ' \u00b7 ' + esc(l.next_text) : '')); }).join('') : '') +
        (hot.length ? '<h3 class="lh">Reading your proposal</h3>' + hot.map(function (l) { var p = (l.props || []).slice().sort(function (a, b) { return (b.last || '').localeCompare(a.last || ''); })[0]; return ldr(l, 'Opened ' + p.opens + (p.opens === 1 ? ' time' : ' times') + ', last ' + esc(lago(p.last)) + '. Good moment to check in.'); }).join('') : '') +
        (due.length ? '<h3 class="lh">Follow up</h3>' + due.map(function (l) { return ldr(l, (l.next_text ? esc(l.next_text) + ' \u00b7 ' : '') + 'Last touch ' + esc(lago(llast(l)))); }).join('') : '') +
        (nToday ? '' : '<p class="lempty">Nothing due. Every lead is moving or waiting on them.</p>') + '</div>';
    } else if (view === 'pipe') {
      html += '<div class="lboard">' + STG.map(function (s) {
        var ls = L.filter(function (l) { return l.stage === s[0]; }), v = ls.reduce(function (a, l) { return a + lval(l); }, 0);
        if (!ls.length) return ''; return '<div class="lcol s-' + s[0] + '"><p>' + s[1] + ' <span>' + ls.length + '</span></p>' + (v ? '<p class="lcv">' + money(v) + '/mo</p>' : '') + (ls.map(function (l) {
          var pf = lprof(l).p;
          return '<button type="button" class="lmini" data-lopen="' + esc(l.id) + '"><b>' + esc(l.business) + '</b><span>' + esc(pf.industry || l.contact || l.city || '') + '</span>' +
            '<span class="lmf">' + (lval(l) ? '<i class="lmv">' + money(lval(l)) + '/mo</i>' : '') + '<i>' + esc(l.next_at && lnextUp(l) ? lshort(l.next_at) : lago(llast(l))) + '</i></span>' + (lhot(l) ? '<i class="lhot">Reading</i>' : '') + '</button>';
        }).join('') || '<p class="lnone">None</p>') + '</div>';
      }).join('') + '</div>';
    } else {
      var rows = L.slice().sort(function (a, b) {
        if (LSORT === 'name') return a.business.localeCompare(b.business);
        if (LSORT === 'stage') return STG.map(function (x) { return x[0]; }).indexOf(a.stage) - STG.map(function (x) { return x[0]; }).indexOf(b.stage);
        if (LSORT === 'value') return lval(b) - lval(a);
        if (LSORT === 'next') return (a.next_at || '9').localeCompare(b.next_at || '9');
        return llast(b).localeCompare(llast(a));
      });
      if (!wide) { html += '<div class="lcard" id="lall">' + rows.map(function (l) { var pf = lprof(l).p, c = lpeople(l)[0] || ['']; return ldr(l, esc([pf.industry || l.city, c[0]].filter(Boolean).join(' \u00b7 ')) + '<br>' + (lval(l) ? '<b class="lmv2">' + money(lval(l)) + '/mo</b> \u00b7 ' : '') + esc(l.next_text ? l.next_text : 'Last touch ' + lago(llast(l)))); }).join('') + '</div>'; box.innerHTML = html; return; }
      var th = function (k, t) { return '<th><button type="button" data-lsort="' + k + '"' + (LSORT === k ? ' class="on"' : '') + '>' + t + '</button></th>'; };
      html += '<div class="lcard ltab"><table><thead><tr>' + th('name', 'Company') + '<th>Contact</th>' + th('stage', 'Stage') + th('value', 'Value') + th('next', 'Next step') + th('last', 'Last activity') + '</tr></thead><tbody id="lall">' +
        rows.map(function (l) {
          var pf = lprof(l).p, c = lpeople(l)[0] || ['', '', ''];
          return '<tr data-lopen="' + esc(l.id) + '" tabindex="0"><td><div class="lco"><span class="lav">' + esc(initials(l.business)) + '</span><span><b>' + esc(l.business) + '</b><small>' + esc(pf.industry || l.city || l.how || '') + '</small></span></div></td>' +
            '<td class="lct">' + esc(c[0] || '') + '<small>' + esc(c[1] || (c[2] ? fmtPhone(c[2]) : '')) + '</small></td><td>' + pill(l.stage) + (lhot(l) ? ' <i class="lhot">Reading</i>' : '') + '</td>' +
            '<td class="lnum">' + (lval(l) ? money(lval(l)) + '<small>/mo</small>' : '<span class="lmiss">\u2014</span>') + '</td>' +
            '<td class="lnx">' + (l.next_text || l.next_at ? '<span>' + esc(l.next_text || 'Follow up') + '</span><small>' + esc(l.next_at ? lwhen(l.next_at) : '') + '</small>' : '<span class="lmiss">None set</span>') + '</td>' +
            '<td class="lago">' + esc(lago(llast(l))) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    box.innerHTML = html;
  }
  function newLeadForm() {
    modal('<span class="dkick">New lead</span><h2>Who did you talk to?</h2><p class="wsub">Takes 20 seconds. Logged leads are yours for 60 days. +25 points each, +250 when they book a call.</p><form id="lform" class="lform" autocomplete="off">' +
      '<label>Business name<input name="business" required placeholder="Glow Med Spa"></label>' +
      '<label>City<input name="city" placeholder="Irvine"></label>' +
      '<label>Who you talked to<input name="contact" placeholder="Dana, office manager"></label>' +
      '<label>Their phone<input name="phone" inputmode="tel" placeholder="(949) 555-0123"></label>' +
      '<label>Their email<input name="email" type="email" inputmode="email" placeholder="dana@glowmedspa.com"></label>' +
      '<label>How you met<select name="how"><option>Walk-in</option><option>Phone call</option><option>Someone I know</option><option>Instagram or LinkedIn</option><option>Event</option><option>Other</option></select></label>' +
      '<label>Where it stands<select name="stage">' + STG.slice(1, 6).map(function (s) { return '<option value="' + s[0] + '">' + s[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="lwide">Notes<textarea name="note" rows="2" placeholder="Owner is in Thursdays. Interested, wants to see the audit."></textarea></label>' +
      '<button type="submit" class="cta">Save lead</button><span class="lerr" id="lerr"></span></form>', 'lnewm');
  }
  var SRCN = { manual: 'You', calendly: 'Booking link', proposal: 'Proposal', email: 'Email', calendar: 'Calendar' };
  // The AI audit tool, opened on this lead's business (its Google place when we have it). A saved audit opens without a new scan.
  // Live audits unlock after the audit training and a practice audit with Bridgette (the team clears them in the console).
  var AUD = null;
  function audLoad() { if (OB.preview) return Promise.resolve(); return post('ob-audit', {}).then(function (j) { AUD = j; }).catch(function () {}); }
  function auditUrl(l) { var a = 'https://audit.localairegistry.com/ai-audit/?' + (AUD && AUD.pass ? 'team=' + encodeURIComponent(AUD.pass) + '&' : ''); return a + (l.place_id ? 'id=' + encodeURIComponent(l.place_id) : 'q=' + encodeURIComponent([l.business, l.city].filter(Boolean).join(' '))); }
  function audLock() {
    if (!AUD || AUD.ready) return '';
    var left = AUD.reqs.filter(function (r) { return !r.done; }).length;
    return '<div class="laudlock" id="laudlock" hidden><b>' + (AUD.trained ? 'Training done. One step left.' : 'Unlock live AI audits: ' + (AUD.reqs.length - left) + ' of ' + AUD.reqs.length + ' done') + '</b>' +
      '<ul>' + AUD.reqs.map(function (r) { return '<li class="' + (r.done ? 'ok' : '') + '">' + esc(r.t) + '</li>'; }).join('') + '<li class="' + (AUD.cleared ? 'ok' : '') + '">A practice audit with Bridgette, then the team clears you</li></ul>' +
      (AUD.reqs.some(function (r) { return r.k === 'practice' && !r.done; }) ? '<p><button type="button" class="cpy" data-audprac>Practice the audit with Zara</button></p>' : '') +
      '<p>' + (AUD.trained ? '<button type="button" class="cpy" data-audmc>Ask Zara to set up your practice audit</button>' : '<a class="cpy" href="#training" data-audtr>Go to Training</a>') + '</p></div>';
  }
  function leadPage(id, note, tab) {
    var l = (LEADS || []).filter(function (x) { return x.id === id; })[0]; if (!l) return;
    var tl = (l.t || []).map(function (t) { return { at: t[0], src: t[1], s: t[2] }; });
    (l.props || []).forEach(function (p) {
      if (p.sent_at) tl.push({ at: p.sent_at, src: 'proposal', s: 'Proposal sent' + (p.company ? ' to ' + p.company : '') });
      if (p.opens) tl.push({ at: p.last, src: 'proposal', s: p.opens === 1 ? 'Opened the proposal' : 'Opened the proposal again (' + p.opens + ' opens so far)' });
    });
    tl.sort(function (a, b) { return (b.at || '').localeCompare(a.at || ''); });
    var nd = l.next_at ? new Date(l.next_at) : null, ndv = nd ? new Date(nd.getTime() - nd.getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : '';
    var pr = lprof(l), ppl = lpeople(l), c0 = ppl[0] || ['', '', ''];
    var si = STG.map(function (x) { return x[0]; }).indexOf(l.stage);
    var path = '<div class="lpath">' + STG.slice(0, 7).map(function (s, i) { return '<button type="button" data-lstage="' + s[0] + '" data-lid="' + esc(l.id) + '" class="' + (l.stage === s[0] ? 'on' : (l.stage !== 'lost' && i < si) ? 'done' : '') + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="lnotnow' + (l.stage === 'lost' ? ' on' : '') + '" data-lstage="lost" data-lid="' + esc(l.id) + '">' + (l.stage === 'lost' ? 'Marked Not now' : 'Not now') + '</button>';
    var prospect = '<section class="lsec"><h3>Prospect</h3>' + (ppl.length ? ppl.map(function (p) {
      return '<div class="lperson"><span class="lav sm">' + esc(initials(p[0] || p[1])) + '</span><div><b>' + esc(p[0] || 'Contact') + '</b>' +
        (p[1] ? '<a href="mailto:' + esc(p[1]) + '">' + esc(p[1]) + '</a>' : '') + (p[2] ? '<a href="tel:' + esc(p[2]) + '">' + esc(fmtPhone(p[2]) || p[2]) + '</a>' : '') + '</div></div>';
    }).join('') : '<p class="lmiss">No contact yet. Add one under Edit.</p>') +
      '<dl class="ldl"><dt>Source</dt><dd>' + esc(l.how || '\u2014') + '</dd><dt>Added</dt><dd>' + esc(lshort(l.at)) + '</dd><dt>Owner</dt><dd>You</dd></dl></section>';
    var acct = '<section class="lsec"><h3>Account profile <i class="ldraft">Draft</i><span class="lmeter" title="' + pr.filled + ' of ' + PF.length + ' filled"><span style="width:' + Math.round(pr.filled / PF.length * 100) + '%"></span></span></h3>' +
      '<dl class="ldl">' + PF.map(function (f) {
        var v = pr.p[f[0]];
        return '<dt>' + f[1] + '</dt><dd>' + (v ? esc(f[0] === 'value' ? money(Number(String(v).replace(/[^\d.]/g, '')) || 0) + '/mo' : v) + (pr.d[f[0]] ? '<small>' + esc(pr.d[f[0]]) + '</small>' : '') : '<button type="button" class="ladd2" data-ledit="' + esc(l.id) + '">Add</button>') + '</dd>';
      }).join('') + '</dl><p class="lfine">Filled from their email, your notes and proposals. Check it and fill the gaps before the call. It becomes their account when they sign.</p></section>';
    var right = '<form class="lnext" id="lnext" data-id="' + esc(l.id) + '"><h3>Next step</h3><input name="next_text" value="' + esc(l.next_text || '') + '" placeholder="Drop off the audit Thursday" aria-label="Next step"><input name="next_at" type="datetime-local" value="' + esc(ndv) + '" aria-label="When"><button type="submit" class="cpy">Save</button></form>' +
      '<section class="lsec"><h3>Activity</h3><form class="llog" id="llog" data-id="' + esc(l.id) + '"><textarea name="log" rows="2" placeholder="Log a call, a visit or a note" aria-label="Log activity"></textarea><button type="submit" class="cpy">Log</button></form>' +
        (tl.length ? '<ol class="ltl">' + tl.map(function (t) { return '<li class="src-' + esc(t.src) + '"><span>' + esc(lshort(t.at)) + ' \u00b7 ' + esc(SRCN[t.src] || t.src) + '</span>' + esc(t.s) + '</li>'; }).join('') + '</ol>' : '<p class="lmiss">Nothing yet. Bookings from your link and proposal opens show up here on their own.</p>') + '</section>' +
      '<section class="lsec"><h3>Proposals and audits' + (AUD && AUD.ready ? '<a class="laud" data-laudit="' + esc(l.id) + '" href="' + esc(auditUrl(l)) + '" target="_blank" rel="noopener">Run the AI audit</a>' : '<button type="button" class="laud lock" data-laudlock>' + OBIcon('lock') + ' Run the AI audit</button>') + '</h3>' + audLock() + ((l.props || []).length || (l.slugs || []).length ? '<ul class="lprops">' + (l.props || []).map(function (p) { return '<li><b>' + esc(p.company || p.slug) + '</b><span>' + (p.opens ? 'Opened ' + p.opens + (p.opens === 1 ? ' time' : ' times') + ', last ' + esc(lago(p.last)) : 'Not opened yet') + (p.status === 'won' ? ' \u00b7 Won' : '') + '</span></li>'; }).join('') +
        (l.slugs || []).filter(function (u) { return !(l.props || []).some(function (p) { return u.indexOf('/' + p.slug + '/') > -1; }); }).map(function (u) { return '<li><a href="' + esc(/^https?:/.test(u) ? u : 'https://' + u) + '" target="_blank" rel="noopener">' + esc(u.replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</a></li>'; }).join('') + '</ul>' : '<p class="lmiss">None yet. Paste a link under Edit, or send one to their email and it shows up here.</p>') + '</section>' +
      (l.note ? '<section class="lsec"><h3>Notes</h3><p class="lnote">' + esc(l.note) + '</p></section>' : '');
    var edit = '<details class="ledit" id="ledwrap"' + (tab === 'edit' ? ' open' : '') + '><summary>Edit lead and profile</summary><form class="lform" id="ledit" data-id="' + esc(l.id) + '">' +
        [['business', 'Business name', l.business], ['contact', 'Main contact', l.contact || c0[0]], ['phone', 'Their phone', (l.phone || c0[2] || '').replace(/^\+1/, '')], ['email', 'Their email', l.email || c0[1]], ['city', 'City', l.city]].map(function (f) { return '<label>' + f[1] + '<input name="' + f[0] + '" value="' + esc(f[2] || '') + '"></label>'; }).join('') +
        PF.map(function (f) { return '<label>' + f[1] + '<input name="pf_' + f[0] + '" value="' + esc(pr.p[f[0]] || '') + '" placeholder="' + esc(f[2]) + '"' + (f[0] === 'value' ? ' inputmode="numeric"' : '') + '></label>'; }).join('') +
        '<label class="lwide">Proposal or audit links (one per line)<textarea name="links" rows="2" placeholder="Paste the link to their proposal or audit">' + esc((l.slugs || []).join('\n')) + '</textarea></label>' +
        '<label class="lwide">Notes<textarea name="note" rows="3">' + esc(l.note || '') + '</textarea></label>' +
        '<button type="submit" class="cta">Save</button><span class="lerr" id="leerr"></span></form></details>';
    var m = modal('<header class="lrec"><span class="lav lg">' + esc(initials(l.business)) + '</span><div class="lrect"><span class="dkick">Lead</span><h2>' + esc(l.business) + '</h2>' +
        '<p class="lsub">' + esc([pr.p.industry, l.city].filter(Boolean).join(' \u00b7 ')) + (lval(l) ? ' <b class="lval">' + money(lval(l)) + '/mo</b>' : '') + '</p></div></header>' +
      (note ? '<p class="lok">' + esc(note) + '</p>' : '') +
      '<div class="lact">' + (c0[1] ? '<a class="cpy" href="mailto:' + esc(c0[1]) + '">Email</a>' : '') + (c0[2] ? '<a class="cpy" href="tel:' + esc(c0[2]) + '">Call</a><a class="cpy" href="' + smsLink(c0[2], 'Hi! Here\u2019s that link to grab 20 minutes with ' + callShort() + ': ' + shortLink()) + '">Text my link</a>' : '') +
        (l.stage === 'list' ? '<button type="button" class="cpy" data-wtext="' + esc(l.id) + '">Write my text</button>' : '') + '<button type="button" class="cpy" data-ledit="' + esc(l.id) + '">Edit</button></div>' +
      path + (l.stage === 'signed' ? '<p class="lconf">' + (l.confirmed_at ? '&#10003; Confirmed by the team.' : 'Waiting for the team to confirm the close.') + '</p>' : '') +
      '<div class="lgrid"><div class="lleft">' + prospect + acct + '</div><div class="lright">' + right + '</div></div>' + edit +
      '<p class="lfoot">Only you see this record. The team sees the lead\u2019s name only. <button type="button" class="lrm" data-lrm="' + esc(l.id) + '">Remove lead</button></p>', 'lsheet');
    m.setAttribute('data-lead', l.id);
    var pa = m.querySelector('.lpath'), on = pa && pa.querySelector('.on'); if (on) pa.scrollLeft = on.offsetLeft - 40;
    if (tab === 'edit') { var w = $('ledwrap'); if (w) w.scrollIntoView({ block: 'start' }); }
  }
  function leadEdit(id, fields, okMsg) {
    return post('ob-lead', { action: 'edit', id: id, fields: fields }).then(function () { return refreshLeads(); }).then(function () { if ($('wmod') && $('wmod').getAttribute('data-lead') === id) leadPage(id, okMsg); });
  }
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f.id === 'lnext') { e.preventDefault(); var v = f.elements.next_at.value; leadEdit(f.getAttribute('data-id'), { next_text: f.elements.next_text.value, next_at: v ? new Date(v).toISOString() : '' }, 'Next step saved.').catch(function (x) { xpToast(x.message); }); return; }
    if (f.id === 'llog') { e.preventDefault(); var t = f.elements.log.value.trim(); if (!t) return; f.querySelector('button').disabled = true; leadEdit(f.getAttribute('data-id'), { log: t }, 'Logged.').catch(function (x) { xpToast(x.message); f.querySelector('button').disabled = false; }); return; }
    if (f.id === 'ledit') {
      e.preventDefault(); var b = {}, pf = {}; ['business', 'contact', 'phone', 'email', 'city', 'note', 'links'].forEach(function (k) { b[k] = f.elements[k].value; });
      PF.forEach(function (x) { pf[x[0]] = f.elements['pf_' + x[0]].value.trim(); }); b.profile = pf;
      b.links = b.links.split(/\s+/).filter(Boolean);
      f.querySelector('button').disabled = true;
      leadEdit(f.getAttribute('data-id'), b, 'Saved.').catch(function (x) { $('leerr').textContent = x.message; f.querySelector('button').disabled = false; });
    }
  });
  document.addEventListener('click', function (e) {
    var v = e.target.closest('[data-lview]'); if (v) { LVIEW = v.getAttribute('data-lview'); try { localStorage.setItem('lead.view', LVIEW); } catch (x) {} drawLeads(); return; }
    var so = e.target.closest('[data-lsort]'); if (so) { LSORT = so.getAttribute('data-lsort'); drawLeads(); return; }
    if (e.target.closest('#lnew')) { newLeadForm(); track('click', { text: 'New lead', sec: 'leads' }); return; }
    var ed = e.target.closest('[data-ledit]'); if (ed) { leadPage(ed.getAttribute('data-ledit'), '', 'edit'); return; }
    var o = e.target.closest('[data-lopen]'); if (o) { leadPage(o.getAttribute('data-lopen')); track('click', { text: 'Lead opened', sec: 'leads' }); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-lopen]')) leadPage(e.target.getAttribute('data-lopen')); });
  document.addEventListener('input', function (e) {
    if (e.target.id !== 'lq') return; var q = e.target.value.toLowerCase();
    if (LVIEW !== 'table' && LVIEW) { LVIEW = 'table'; drawLeads(); var i = $('lq'); i.value = q; i.focus(); }
    document.querySelectorAll('#lall tr, #lall .ldr').forEach(function (r) { r.hidden = q && r.textContent.toLowerCase().indexOf(q) < 0; });
  });
  function addLead(b, fromNear) {
    b.action = 'add';
    return post('ob-lead', b).then(function (j) { xpToast(j.dup ? 'Already in your leads' : '+25 points \u00b7 Lead logged'); LEADS = null; if ($('wmod') && $('wmod').classList.contains('lnewm')) closeModal(); if (fromNear) { post('ob-lead', { action: 'list' }).then(function (k) { LEADS = k.leads || []; LEADN = LEADS.length; checks(); }); } else loadLeads(); })
      .catch(function (x) { xpToast(x.message); });
  }
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'lform') return; e.preventDefault();
    var f = e.target, b = {}; ['business', 'city', 'contact', 'phone', 'email', 'how', 'stage', 'note'].forEach(function (k) { b[k] = f.elements[k].value; });
    if (b.phone && b.phone.replace(/\D/g, '').length < 10) { $('lerr').textContent = 'Add a 10-digit phone, or leave it blank.'; return; }
    f.querySelector('button').disabled = true; addLead(b);
    track('click', { text: 'Lead logged', sec: 'leads' });
  });
  document.addEventListener('click', function (e) {
    var s = e.target.closest('[data-lstage]');
    if (s) { var id = s.getAttribute('data-lid'), st = s.getAttribute('data-lstage'), l = (LEADS || []).filter(function (x) { return x.id === id; })[0]; if (l) { l.stage = st; drawLeads(); if ($('wmod') && $('wmod').getAttribute('data-lead') === id) leadPage(id); } post('ob-lead', { action: 'stage', id: id, stage: st, business: l ? l.business : '' }).then(function () { if ($('wmod') && $('wmod').getAttribute('data-lead') === id) refreshLeads().then(function () { leadPage(id); }); }); if (st === 'booked' || st === 'signed') xpToast(st === 'signed' ? 'Signed! The team will confirm it, then +1,000 points.' : '+250 points \u00b7 Call booked'); checks(); return; }
    var r = e.target.closest('[data-lrm]');
    if (r && confirm('Remove this lead?')) { var rid = r.getAttribute('data-lrm'); if ($('wmod') && $('wmod').getAttribute('data-lead') === rid) closeModal(); LEADS = (LEADS || []).filter(function (x) { return x.id !== rid; }); LEADN = LEADS.length; drawLeads(); post('ob-lead', { action: 'remove', id: rid }); }
  });

  /* ---------- one modal for the small flows (warm list, first text, weekly number, a win on the phone) ---------- */
  function modal(html, cls) {
    var m = $('wmod'); if (m) m.remove();
    m = document.createElement('div'); m.id = 'wmod'; m.className = 'wmod' + (cls ? ' ' + cls : '');
    m.innerHTML = '<div class="wbox" role="dialog" aria-modal="true"><button type="button" class="wx" aria-label="Close">&times;</button>' + html + '</div>';
    document.body.appendChild(m); document.body.classList.add('wmod-on');
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.wx')) closeModal(); });
    return m;
  }
  function closeModal() { var m = $('wmod'); if (m) m.remove(); document.body.classList.remove('wmod-on'); }
  function smsLink(phone, body) { var ios = /iPhone|iPad|Mac/i.test(navigator.userAgent); return 'sms:' + (phone || '') + (ios ? '&' : '?') + 'body=' + encodeURIComponent(body); }
  function refreshLeads() { return post('ob-lead', { action: 'list' }).then(function (j) { LEADS = j.leads || []; LEADN = LEADS.length; checks(); if (!$('leads') || $('leads').closest('.dpane').hidden === false) { try { drawLeads(); } catch (e) {} } }); }

  /* ---------- today: one thing to do, based on where they are ---------- */
  var SKIP = {};
  function listed() { return (LEADS || []).filter(function (l) { return l.stage === 'list' && !SKIP[l.id]; }); }
  function today() {
    var el = $('today'); if (!el || !ME || !LEADS) return;
    var L = LEADS, total = L.length, onList = listed(), w = weekStart();
    var stale = L.filter(function (l) { return (l.stage === 'intro' || l.stage === 'talked') && Date.now() - new Date(l.updated_at || l.at).getTime() > 3 * 864e5; })[0];
    var card;
    if (total < 3) card = { k: 'warm', h: 'Write down 10 owners you already know.', d: 'Friends, family, past clients, your own doctor, dentist, stylist or gym. People who already trust you say yes fastest. Takes 5 minutes.', b: '<button type="button" class="cta" data-warm>Start my list</button>' };
    else if (onList.length) { var p = onList[0]; card = { k: 'text', h: 'Text ' + esc(p.contact || p.business) + '.', d: 'Zara writes the first text for you. You send it from your own phone, so it comes from you.', b: '<button type="button" class="cta" data-wtext="' + esc(p.id) + '">Write my text</button><button type="button" class="tsk" data-tskip="' + esc(p.id) + '">Someone else first</button>' }; }
    else if (!ME.goal) card = { k: 'goal', h: 'Pick your number for this week.', d: 'How many owners will you reach out to by Friday? Bridgette checks in on it with you each week.', b: '<button type="button" class="cta" data-goalset>Pick my number</button>' };
    else if (stale) card = { k: 'follow', h: 'Follow up with ' + esc(stale.contact || stale.business) + '.', d: 'It\u2019s been a few days. A short, friendly nudge is how most calls get booked.', b: '<a class="cta" href="' + smsLink(stale.phone, 'Hey! Just bumping this in case it got buried. Happy to answer anything, or grab 20 minutes with ' + callShort() + ' here: ' + shortLink()) + '" data-fup="' + esc(stale.id) + '">Text a follow-up</a>' };
    else if (total < 10) card = { k: 'warm', h: 'Add more owners you know.', d: 'You have ' + total + ' so far. Get to 10, then Zara writes a text for each one.', b: '<button type="button" class="cta" data-warm>Add people</button>' };
    else card = { k: 'near', h: 'Find one business near you.', d: 'Near me shows businesses AI isn\u2019t naming yet, with the proof to show them on your phone.', b: '<a class="cta" href="#near">Open Near me</a>' };
    var rw = reachedWeek();
    el.innerHTML = '<span class="dkick">Today</span><h2>' + card.h + '</h2><p>' + card.d + '</p><div class="tbtn">' + card.b + '</div>' +
      '<p class="tfoot">' + (ME.goal ? 'This week: <b>' + rw + ' of ' + ME.goal + '</b> owners' + (rw >= ME.goal ? '. You hit your number!' : '') : 'No number set for this week yet') + ' \u00b7 <a href="#wins">Need proof? See real wins</a></p>';
    if (LASTTODAY !== card.k) { track('click', { text: 'Today card: ' + card.k, sec: 'today' }); LASTTODAY = card.k; }
  }
  var LASTTODAY = '';

  /* ---------- first 45 days ---------- */
  function miles() {
    var el = $('miles'); if (!el || !ME || !ME.milestones || !ME.milestones.length) return;
    var sc = myScore(), done = { lead: sc.leads > 0, booked: sc.booked > 0, close: sc.closes > 0 };
    el.innerHTML = '<span class="dkick">Your first 45 days</span><ol>' + ME.milestones.map(function (m) {
      var ok = done[m.k] || m.done, due = new Date(m.due), late = !ok && Date.now() > due.getTime();
      return '<li class="' + (ok ? 'ok' : late ? 'late' : '') + '"><i>' + (ok ? '&#10003;' : m.days) + '</i><b>' + esc(m.label) + '</b><em>' + (ok ? 'Done' : (late ? 'Was due ' : 'By ') + due.toLocaleDateString([], { month: 'short', day: 'numeric' })) + '</em></li>';
    }).join('') + '</ol>';
  }

  /* ---------- warm list ---------- */
  var REL = ['Friend', 'Family', 'Past client', 'My own provider', 'Old coworker', 'Neighbor', 'Other'];
  function warmRow() { return '<div class="wrow"><input name="name" placeholder="Their name" autocomplete="off"><input name="business" placeholder="Their business" autocomplete="off"><select name="relation"><option value="">How you know them</option>' + REL.map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</select><input name="phone" inputmode="tel" placeholder="Mobile (optional)" autocomplete="off"></div>'; }
  function warmForm() {
    var m = modal('<span class="dkick">Your warm list</span><h2>Owners you already know</h2><p class="wsub">Anyone who owns or runs a local business. You don\u2019t have to text anyone yet. Just write them down.</p><form id="wform" autocomplete="off"><div id="wrows">' + warmRow() + warmRow() + warmRow() + '</div><button type="button" class="tsk" id="wmore">+ Add another</button><p class="lerr" id="werr"></p><button type="submit" class="cta">Save my list</button></form>');
    m.querySelector('#wmore').onclick = function () { var r = $('wrows'); if (r.children.length < 15) r.insertAdjacentHTML('beforeend', warmRow()); };
    m.querySelector('#wform').onsubmit = function (e) {
      e.preventDefault();
      var people = [].map.call(document.querySelectorAll('#wrows .wrow'), function (r) { var o = {}; ['name', 'business', 'relation', 'phone'].forEach(function (k) { o[k] = r.querySelector('[name=' + k + ']').value.trim(); }); return o; }).filter(function (o) { return o.name || o.business; });
      if (!people.length) { $('werr').textContent = 'Add at least one name.'; return; }
      var bad = people.filter(function (o) { return o.phone && o.phone.replace(/\D/g, '').length < 10; });
      if (bad.length) { $('werr').textContent = 'Use a 10-digit mobile, or leave it blank.'; return; }
      var b = e.target.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Saving...';
      post('ob-lead', { action: 'warm', people: people }).then(function (j) { closeModal(); xpToast(j.n + ' added to your list. Now let\u2019s text one.'); refreshLeads(); })
        .catch(function (x) { $('werr').textContent = x.message; b.disabled = false; b.textContent = 'Save my list'; });
    };
  }

  /* ---------- Zara writes the first text; the rep sends it from their own phone ---------- */
  function writeText(id) {
    var l = (LEADS || []).filter(function (x) { return x.id === id; })[0]; if (!l) return;
    var who = esc(l.contact || l.business);
    var m = modal('<span class="dkick">Your first text</span><h2>To ' + who + '</h2><div id="wtbody"><p class="wsub">Zara is writing it...</p></div>');
    post('ob-lead', { action: 'text', id: id }).then(function (j) {
      var ph = j.phone || l.phone || '';
      $('wtbody').innerHTML = '<textarea id="wtxt" rows="6">' + esc(j.text) + '</textarea><p class="wsub">Edit anything. It sends from your phone, so it comes from you.</p>' +
        '<div class="tbtn"><a class="cta" id="wsms" href="#">' + (ph ? 'Open Messages' : 'Open Messages (add their number there)') + '</a><button type="button" class="cpy" id="wcopy">Copy</button></div>' +
        '<button type="button" class="tsk wsent" id="wsent">I sent it</button>';
      var upd = function () { $('wsms').href = smsLink(ph, $('wtxt').value); };
      $('wtxt').addEventListener('input', upd); upd();
      $('wcopy').onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText($('wtxt').value); $('wcopy').textContent = 'Copied'; };
      $('wsms').addEventListener('click', function () { track('click', { text: 'Warm text opened', sec: 'today' }); setTimeout(function () { $('wsent').classList.add('pulse'); }, 800); });
      $('wsent').onclick = function () {
        l.stage = 'intro'; l.updated_at = new Date().toISOString(); closeModal(); checks();
        post('ob-lead', { action: 'stage', id: id, stage: 'intro', business: l.business }).then(function () { xpToast('+25 points \u00b7 Nice. On to the next one.'); refreshLeads(); });
      };
    }).catch(function (x) { $('wtbody').innerHTML = '<p class="lerr">' + esc(x.message) + '</p>'; });
  }

  /* ---------- weekly number ---------- */
  function goalPick() {
    var m = modal('<span class="dkick">This week</span><h2>How many owners will you reach out to?</h2><p class="wsub">Count anyone you text, call or visit about us by Friday. Pick a number you\u2019ll actually hit. Bridgette checks in on it each week.</p><div class="gchips">' + [3, 5, 10, 15, 20].map(function (n) { return '<button type="button" data-gn="' + n + '"' + (ME.goal === n ? ' class="on"' : '') + '>' + n + '</button>'; }).join('') + '</div><p class="lerr" id="gerr2"></p>');
    m.querySelectorAll('[data-gn]').forEach(function (b) { b.onclick = function () {
      var n = Number(b.getAttribute('data-gn'));
      post('ob-lead', { action: 'goal', n: n }).then(function () { ME.goal = n; closeModal(); checks(); xpToast('Your number this week: ' + n + '. Go get it.'); }).catch(function (x) { $('gerr2').textContent = x.message; });
    }; });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-warm]')) { warmForm(); return; }
    var wt = e.target.closest('[data-wtext]'); if (wt) { writeText(wt.getAttribute('data-wtext')); return; }
    var sk = e.target.closest('[data-tskip]'); if (sk) { SKIP[sk.getAttribute('data-tskip')] = 1; today(); return; }
    if (e.target.closest('[data-goalset]')) { goalPick(); return; }
    if (e.target.closest('[data-audtr]')) closeModal();
    if (e.target.closest('[data-audprac]')) { closeModal(); mcPractice(); return; }
    if (e.target.closest('[data-audmc]')) { closeModal(); mcOpen(true); var mi = $('mcin'); if (mi) mi.value = 'I finished the audit training. Can you set up my practice audit with Bridgette?'; return; }
    var ak = e.target.closest('[data-laudlock]'); if (ak) { var lk = $('laudlock'); if (lk) lk.hidden = !lk.hidden; track('click', { text: 'Audit locked: opened the checklist', sec: 'leads' }); return; }
    var au = e.target.closest('[data-laudit]'); if (au) { var aid = au.getAttribute('data-laudit'), al = (LEADS || []).filter(function (x) { return x.id === aid; })[0]; track('click', { text: 'Ran the AI audit', sec: 'leads' }); if (al && !(al.t || []).some(function (t) { return /AI audit/.test(t[2] || '') && Date.now() - Date.parse(t[0]) < 864e5; })) leadEdit(aid, { log: 'Opened the AI audit' }); }
    var fu = e.target.closest('[data-fup]'); if (fu) { var fid = fu.getAttribute('data-fup'), fl = (LEADS || []).filter(function (x) { return x.id === fid; })[0]; if (fl) { fl.updated_at = new Date().toISOString(); post('ob-lead', { action: 'stage', id: fid, stage: fl.stage, business: fl.business }); setTimeout(today, 600); } }
    var ws = e.target.closest('[data-wshow]'); if (ws) { var w = WINS[Number(ws.getAttribute('data-wshow'))]; modal('<img class="wbig" src="' + w.img + '" alt="' + esc(w.alt) + '"><p class="wsub"><b>' + esc(w.name) + '</b> \u00b7 ' + esc(w.when) + '</p>', 'wfull'); track('click', { text: 'Win shown: ' + w.name, sec: 'wins' }); }
  });

  /* ---------- wins: published case studies with real ChatGPT screenshots ---------- */
  var WA = 'https://localairegistry.com/site/home/assets/watch/';
  var WINS = [
    { name: 'Beverly Hills Rhinoplasty Center', where: 'Los Angeles, CA', stat: '0 to 45', statl: 'ChatGPT questions that bring up his site', h: 'ChatGPT\u2019s first consultation pick.', d: 'Named in 3 of 3 ChatGPT runs for the best closed rhinoplasty surgeon in Los Angeles.', when: 'ChatGPT, Nov 13, 2026', img: WA + 'idx/2026-11-13_chatgpt_los-angeles_closed-rhinoplasty_run1.jpg', alt: 'ChatGPT answer naming Dr. Deepak Dugar first', url: 'localairegistry.com/results/beverly-hills-rhinoplasty-center', q: 'best closed rhinoplasty surgeon in Los Angeles' },
    { name: 'Injection Artistry', where: 'Newport Beach, CA', stat: '8 to 74', statl: 'Google searches her site ranks for', h: 'Named for the treatment she\u2019s known for.', d: 'Named in 3 of 3 ChatGPT runs for ultrasound-guided filler dissolving in Newport Beach.', when: 'ChatGPT, Nov 15, 2026', img: WA + 'cases/2026-11-15_injection-artistry_entry.jpg', alt: 'ChatGPT answer listing Injection Artistry', url: 'localairegistry.com/results/injection-artistry', q: 'ultrasound-guided filler dissolving in Newport Beach' },
    { name: 'LUXURGERY', where: 'New York, NY', stat: '1,025 to 2,364', statl: 'Google visits a month (estimate)', h: 'Top three in every ChatGPT run.', d: 'For a drainless tummy tuck in New York, with his own technique called out by name.', when: 'ChatGPT, Nov 15, 2026', img: WA + 'cases/2026-11-15_luxurgery_run-a_top.jpg', alt: 'ChatGPT answer listing LUXURGERY', url: 'localairegistry.com/results/luxurgery', q: 'a drainless tummy tuck in New York' },
    { name: 'Define Clinic', where: 'London and Beaconsfield, UK', stat: '6 to 12', statl: 'Google UK searches where it ranks #1', h: '#2 in every ChatGPT run.', d: 'For the best aesthetic clinic in Beaconsfield, quoting its 4.9 rating.', when: 'ChatGPT, Nov 13, 2026', img: WA + 'idx/2026-11-13_chatgpt_beaconsfield_aesthetic-clinic_run1_part2.jpg', alt: 'ChatGPT answer listing Define Clinic second', url: 'localairegistry.com/results/define-clinic', q: 'the best aesthetic clinic in Beaconsfield' }
  ];
  function drawWins() {
    var el = $('wins'); if (!el || el.children.length) return;
    el.innerHTML = WINS.map(function (w, i) {
      var msg = 'Here\u2019s a real one. When people ask ChatGPT for ' + w.q + ', it now names ' + w.name + '. That\u2019s what my team does, guaranteed. The full story: ' + w.url;
      return '<article class="win"><button type="button" class="wimg" data-wshow="' + i + '" aria-label="Show it full screen"><img src="' + w.img + '" alt="' + esc(w.alt) + '" loading="lazy"></button>' +
        '<div class="wtx"><span class="wwho">' + esc(w.name) + ' \u00b7 ' + esc(w.where) + '</span><h3>' + esc(w.h) + '</h3><p>' + esc(w.d) + '</p>' +
        '<div class="wstat"><b>' + esc(w.stat) + '</b><span>' + esc(w.statl) + '</span></div><span class="wwhen">' + esc(w.when) + '</span>' +
        '<div class="tbtn"><button type="button" class="cta" data-wshow="' + i + '">Show it on my phone</button><a class="cpy" href="' + smsLink('', msg) + '">Text it to an owner</a></div></div></article>';
    }).join('');
  }

  /* ---------- team leaderboard and your start class ---------- */
  function board() {
    var el = $('board'); if (!el) return;
    post('ob-board', {}).then(function (j) {
      var B = j.board || []; if (!B.length) return;
      var me = B.findIndex(function (r) { return r.me; }), cls = B.filter(function (r) { return r.cls; });
      var top = B.slice(0, 5); if (me > 4) top.push(B[me]);
      var row = function (r, k, wk) { return '<div class="brow r' + (k + 1) + (r.me ? ' me' : '') + '"><i>' + (k + 1) + '</i><span><b>' + esc(r.name) + (r.me ? ' (you)' : '') + '</b><em>' + (wk ? (r.goal ? r.wk + ' of ' + r.goal + ' this week' : r.wk + ' this week, no number set') : r.leads + ' lead' + (r.leads === 1 ? '' : 's') + ' \u00b7 ' + r.booked + ' booked \u00b7 ' + r.closes + ' closed') + '</em></span><strong>' + (wk ? (r.goal && r.wk >= r.goal ? '&#10003;' : '') : r.pts.toLocaleString()) + '</strong></div>'; };
      var html = '';
      if (cls.length > 1) html += '<span class="dkick">Your start class</span><h2 class="dh2">You started with ' + (cls.length - 1) + ' other' + (cls.length > 2 ? 's' : '') + '.</h2><p class="dsub">Everyone who signed the same week as you. Push each other.</p><div class="blist">' + cls.sort(function (a, b) { return (b.wk - a.wk) || (b.pts - a.pts); }).map(function (r, k) { return row(r, k, true); }).join('') + '</div>';
      if (B.length > 1) html += '<span class="dkick">Team leaderboard</span><h2 class="dh2">' + (me === 0 ? 'You\u2019re #1. Stay there.' : me > 0 ? 'You\u2019re #' + (me + 1) + ' of ' + B.length + '.' : 'Who\u2019s leading') + '</h2><p class="dsub">Points come from real results: 25 for each conversation, 250 for a booked call, 1,000 for a close.</p><div class="blist">' + top.map(function (r) { return row(r, B.indexOf(r)); }).join('') + '</div>';
      el.innerHTML = html;
    }).catch(function () {});
  }

  /* ---------- More sheet and home-screen install ---------- */
  document.addEventListener('click', function (e) {
    if (e.target.closest('#dmore')) { $('dsheet').hidden = false; return; }
    if (e.target.closest('#dshx') || e.target.id === 'dsheet') { $('dsheet').hidden = true; return; }
    if (e.target.closest('#dinstall') || e.target.closest('[data-install]')) { e.preventDefault(); $('dsheet').hidden = true; pwaOpen(0, true); }
  });
  var BIP = null; addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); BIP = e; });
  function standalone() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone; }
  function install() {
    track('click', { text: 'Add to home screen', sec: 'dash' });
    if (BIP) { BIP.prompt(); BIP = null; return; }
    // Proven guide (add-to-homescreen, MIT): detects every phone, browser and in-app browser and shows that browser's real buttons with a bouncing arrow.
    try {
      if (!window.A2H && window.AddToHomeScreen) window.A2H = window.AddToHomeScreen({ appName: 'LAIR Hub', appNameDisplay: 'standalone', appIconUrl: 'icon-180.png', assetUrl: 'a2h/img/', maxModalDisplayCount: -1, displayOptions: { showMobile: true, showDesktop: true }, allowClose: true, showArrow: true });
      if (window.A2H && !/Instagram|FBAN|FBAV|LinkedInApp|GSA\//i.test(navigator.userAgent)) { window.A2H.show('en'); return; }
    } catch (e) {}
    var ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /android/i.test(ua);
    var other = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|GSA\/|Instagram|FBAN|FBAV|LinkedInApp/i.test(ua), chrome = /CriOS/.test(ua), inapp = /Instagram|FBAN|FBAV|LinkedInApp|GSA\//i.test(ua);
    var G = {
      dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
      vdots: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
      share: '<svg viewBox="0 0 24 24" class="pgs"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M7 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-1"/></svg>',
      add: '<svg viewBox="0 0 24 24" class="pgs"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
      tog: '<span class="ptog"><i></i></span>'
    };
    var step = function (n, g, html) { return '<li><span class="pn">' + n + '</span><span class="pg">' + g + '</span><span class="pt">' + html + '</span></li>'; };
    var steps, where = 'top', title = 'Add your hub to your home screen';
    if (ios && inapp) {
      where = 'top'; steps = step(1, G.dots, 'Tap the <b>menu</b> in the corner of this screen.') + step(2, G.share, 'Tap <b>Open in browser</b> or <b>Open in Safari</b>.') + step(3, G.add, 'Then come back to More and tap <b>Add to your home screen</b>.');
    } else if (ios && !other) {
      where = 'bottom'; steps = step(1, G.dots, 'Tap <b>\u2022\u2022\u2022</b> next to the address bar.') + step(2, G.share, 'Tap <b>Share</b>.') + step(3, G.add, 'Scroll down, tap <b>Add to Home Screen</b>.') + step(4, G.tog, 'Keep <b>Open as Web App</b> on, then tap <b>Add</b>.');
    } else if (ios) {
      where = chrome ? 'top right' : 'top'; steps = step(1, G.share, 'Tap the <b>Share</b> icon ' + (chrome ? 'in the address bar, top right.' : 'by the address bar.')) + step(2, G.add, 'Tap <b>Add to Home Screen</b>. Scroll down if you don\u2019t see it.') + step(3, G.tog, 'Tap <b>Add</b>.');
    } else if (android) {
      where = 'top right'; steps = step(1, G.vdots, 'Tap <b>\u22ee</b> at the top right.') + step(2, G.add, 'Tap <b>Add to Home screen</b> or <b>Install app</b>.') + step(3, G.tog, 'Tap <b>Install</b>.');
    } else {
      title = 'Put your hub on your phone'; where = '';
      steps = step(1, G.share, 'Open this page on your phone. Text yourself the link below.') + step(2, G.add, 'On your phone, tap <b>More</b>, then <b>Add to your home screen</b>.');
    }
    var ov = document.createElement('div'); ov.className = 'pinst' + (where ? ' at-' + where.replace(' ', ' at-') : '') + (ios && other && !chrome ? ' noarrow' : '');
    ov.innerHTML = (where ? '<div class="parrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v16M5 13l7 7 7-7"/></svg></div>' : '') +
      '<div class="pib"><div class="pihead"><img src="icon-180.png" alt="" width="56" height="56"><div><b>' + title + '</b><em>Opens like an app. One tap to Near me, leads and training.</em></div></div><ol class="psteps2">' + steps + '</ol>' +
      (where ? '' : '<button type="button" class="dsave" data-copy="' + esc(location.href.split('#')[0]) + '">Copy my hub link</button>') +
      '<button type="button" class="cta pok">Got it</button></div>';
    ov.addEventListener('click', function (x) { if (x.target === ov || x.target.closest('.pok')) ov.remove(); }); document.body.appendChild(ov);
  }
  /* ---------- PWA onboarding: the first step after signing. Full-screen, app-style, 3 screens. ----------
     Screen 1 shows why (icon landing on a home screen), screen 2 shows how (an animated phone doing the taps),
     then "Add it now" opens the add-to-homescreen guide (philfung/add-to-homescreen, MIT), which points at this
     browser's real buttons. Screen 3 asks them to open it from the home screen. */
  function pwaDone() { try { return localStorage.getItem('ob_pwa') === 'done'; } catch (e) { return false; } }
  function pwaEnv() {
    var ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /android/i.test(ua);
    return { ios: ios, android: android, mobile: ios || android, inapp: /Instagram|FBAN|FBAV|LinkedInApp|GSA\//i.test(ua), safari: ios && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|GSA\//i.test(ua) };
  }
  // The home-screen app opens the address it was saved from, so make sure that address carries their sign-in.
  function pwaUrl() { var u = new URL(location.href); u.hash = ''; u.searchParams.delete('pv'); if (OB.t && !u.searchParams.get('t')) u.searchParams.set('t', OB.t); return u.toString(); }
  function pwaKeepToken() { try { if (OB.t && !OB.preview && !new URLSearchParams(location.search).get('t')) history.replaceState(null, '', pwaUrl() + location.hash); } catch (e) {} }

  var PWA_ICON = '<image href="icon-180.png" width="40" height="40" clip-path="url(#pwaclip)"/>';
  function pwaHome(withIcon) {
    var g = '', c = ['#DCE5FB', '#FFE1D9', '#E4F3EA', '#F3E9FB', '#FFF1CF', '#DDF0F7'], k = 0;
    for (var r = 0; r < 4; r++) for (var q = 0; q < 4; q++) { if (r === 2 && q === 1) continue; g += '<rect x="' + (68 + q * 48) + '" y="' + (78 + r * 58) + '" width="40" height="40" rx="11" fill="' + c[k++ % c.length] + '"/>'; }
    return g + '<rect x="116" y="194" width="40" height="40" rx="11" fill="none" stroke="#B9C3D3" stroke-width="1.5" stroke-dasharray="4 4" class="pw-slot"/>' +
      (withIcon ? '<g class="pw-fly"><g transform="translate(116 194)">' + PWA_ICON + '</g><text x="136" y="250" text-anchor="middle" class="pw-lbl">LAIR Hub</text></g>' : '');
  }
  function pwaPhone(inner) {
    return '<svg viewBox="0 0 320 400" class="pw-svg" aria-hidden="true"><defs><clipPath id="pwaclip"><rect width="40" height="40" rx="11"/></clipPath><clipPath id="pwascr"><rect x="56" y="22" width="208" height="356" rx="29"/></clipPath></defs>' +
      '<rect x="48" y="14" width="224" height="372" rx="36" fill="#0B1A2E"/><rect x="56" y="22" width="208" height="356" rx="29" fill="#F7F5F0"/>' +
      '<g clip-path="url(#pwascr)">' + inner + '</g><rect x="128" y="30" width="64" height="16" rx="8" fill="#0B1A2E"/></svg>';
  }
  // Screen 1: the icon drops onto a home screen.
  function pwaArt1() { return pwaPhone('<g class="pw-s1">' + pwaHome(true) + '</g><circle cx="136" cy="214" r="34" class="pw-ring"/>'); }
  // Screen 2: browser, tap Share, sheet slides up, tap Add to Home Screen, icon appears.
  function pwaArt2() {
    var share = '<g transform="translate(150 336)" class="pw-sharebtn"><rect x="-14" y="-14" width="28" height="28" rx="8" fill="#fff"/><path d="M0 -7v11M-4.5 -3L0 -7.5 4.5 -3M-6 0h-1.5v8h15v-8H6" fill="none" stroke="#1F4FE0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>';
    var web = '<g class="pw-web"><rect x="68" y="58" width="184" height="22" rx="11" fill="#fff"/><text x="160" y="73" text-anchor="middle" class="pw-url">salesops.localairegistry.com</text>' +
      '<rect x="72" y="96" width="120" height="12" rx="6" fill="#0B1A2E"/><rect x="72" y="118" width="176" height="8" rx="4" fill="#D5DAE3"/><rect x="72" y="134" width="150" height="8" rx="4" fill="#D5DAE3"/>' +
      '<rect x="72" y="158" width="176" height="70" rx="14" fill="#fff"/><rect x="84" y="172" width="60" height="10" rx="5" fill="#1F4FE0"/><rect x="84" y="192" width="140" height="7" rx="3.5" fill="#D5DAE3"/><rect x="84" y="206" width="110" height="7" rx="3.5" fill="#D5DAE3"/>' +
      '<rect x="56" y="318" width="208" height="60" fill="#EDEAE2"/>' + share + '</g>';
    var sheet = '<g class="pw-sheet"><rect x="56" y="196" width="208" height="182" rx="20" fill="#fff"/><rect x="146" y="204" width="28" height="4" rx="2" fill="#D5DAE3"/>' +
      '<rect x="70" y="220" width="180" height="34" rx="10" fill="#F4F5F8"/><text x="84" y="241" class="pw-row">Copy</text>' +
      '<rect x="70" y="260" width="180" height="34" rx="10" fill="#F4F5F8" class="pw-hit"/><text x="84" y="281" class="pw-row pw-rowb">Add to Home Screen</text><g transform="translate(230 277)"><rect x="-8" y="-8" width="16" height="16" rx="4" fill="none" stroke="#0B1A2E" stroke-width="1.6"/><path d="M0 -4v8M-4 0h8" stroke="#0B1A2E" stroke-width="1.6" stroke-linecap="round"/></g>' +
      '<rect x="70" y="300" width="180" height="34" rx="10" fill="#F4F5F8"/><text x="84" y="321" class="pw-row">Add Bookmark</text></g>';
    var home = '<g class="pw-home">' + pwaHome(false) + '<g class="pw-pop"><g transform="translate(116 194)">' + PWA_ICON + '</g><text x="136" y="250" text-anchor="middle" class="pw-lbl">LAIR Hub</text></g></g>';
    var finger = '<g class="pw-finger"><circle r="15" fill="#1F4FE0" fill-opacity=".18"/><circle r="8" fill="#1F4FE0" fill-opacity=".55"/></g>';
    return pwaPhone(web + sheet + home + finger);
  }
  // Screen 2 on a computer: scan to open it on the phone.
  function pwaSteps(env) {
    var li = function (n, h) { return '<li class="pw-st' + n + '"><i>' + n + '</i><span>' + h + '</span></li>'; };
    if (env.inapp) return li(1, 'Tap the <b>menu</b> in the corner of this screen.') + li(2, 'Tap <b>Open in Safari</b> or <b>Open in browser</b>.') + li(3, 'Tap <b>Add it now</b> there.');
    if (env.ios && env.safari) return li(1, 'Tap <b>Share</b>. On newer iPhones it\u2019s under <b>\u2022\u2022\u2022</b>.') + li(2, 'Tap <b>Add to Home Screen</b>.') + li(3, 'Tap <b>Add</b>. Your icon appears.');
    if (env.ios) return li(1, 'Tap the <b>Share</b> icon by the address bar.') + li(2, 'Tap <b>Add to Home Screen</b>.') + li(3, 'Tap <b>Add</b>. Your icon appears.');
    return li(1, 'Tap <b>\u22ee</b> at the top right.') + li(2, 'Tap <b>Add to Home screen</b> or <b>Install app</b>.') + li(3, 'Tap <b>Install</b>. Your icon appears.');
  }
  var PWA = null;
  function pwaStart() {
    if (!$('checks')) return;
    if (standalone()) { pwaHello(); return; }
    if (pwaDone()) return;
    try { if (sessionStorage.getItem('ob_pwa_later')) return; } catch (e) {}
    pwaOpen(0);
  }
  function pwaOpen(at, fromMenu) {
    if (PWA) return; pwaKeepToken();
    var env = pwaEnv(), desk = !env.mobile, done = function (how) {
      if (how === 'done') { try { localStorage.setItem('ob_pwa', 'done'); } catch (e) {} track('click', { text: 'PWA onboarding: added', sec: 'pwa' }); if (window.OBXP) OBXP(); }
      else { try { sessionStorage.setItem('ob_pwa_later', '1'); } catch (e) {} track('click', { text: 'PWA onboarding: later', sec: 'pwa' }); }
      ov.classList.remove('on'); setTimeout(function () { ov.remove(); PWA = null; }, 320);
    };
    var s2 = desk
      ? '<section><div class="pw-art pw-qr" id="pwqr"></div><span class="pw-k">Step 2 of 3</span><h2>Get it on your phone</h2><p>Point your phone\u2019s camera at this code. It opens your hub, signed in. Then tap <b>Add it now</b> there.</p><div class="pw-act"><button type="button" class="cta" data-pw="next">I opened it on my phone</button><button type="button" class="pw-ghost" data-pwcopy>Copy my hub link instead</button></div></section>'
      : '<section><div class="pw-art">' + pwaArt2() + '</div><span class="pw-k">Step 2 of 3</span><h2>' + (env.inapp ? 'Open in your browser first' : 'Three taps and it\u2019s yours') + '</h2><ol class="pw-steps">' + pwaSteps(env) + '</ol><div class="pw-act"><button type="button" class="cta" data-pw="add">' + (env.inapp ? 'Show me where' : 'Add it now') + '</button></div></section>';
    var ov = document.createElement('div'); ov.className = 'pwa' + (desk ? ' desk' : ''); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Get the LAIR Hub app');
    ov.innerHTML = '<div class="pw-box"><div class="pw-top"><div class="pw-dots"><i></i><i></i><i></i></div><button type="button" class="pw-skip" data-pw="later">' + (fromMenu ? 'Close' : 'Later') + '</button></div>' +
      '<div class="pw-track">' +
      '<section><div class="pw-art">' + pwaArt1() + '</div><span class="pw-k">Your first step</span><h2>Get the LAIR Hub app</h2><p>Put your hub on your home screen. It opens like an app, signed in, with one tap to Near me, your leads and training. It takes 20 seconds.</p><div class="pw-act"><button type="button" class="cta" data-pw="next">Show me how</button></div></section>' +
      s2 +
      '<section><div class="pw-art">' + pwaPhone('<g>' + pwaHome(false) + '<g transform="translate(116 194)">' + PWA_ICON + '</g><text x="136" y="250" text-anchor="middle" class="pw-lbl">LAIR Hub</text></g><circle cx="136" cy="214" r="34" class="pw-ring"/>') + '</div><span class="pw-k">Step 3 of 3</span><h2>Open it from your home screen</h2><p>Find the <b>LAIR Hub</b> icon and tap it. You\u2019ll land right here, signed in. Use the icon from now on.</p><div class="pw-act"><button type="button" class="cta" data-pw="done">I added it</button><button type="button" class="pw-ghost" data-pw="back">Show me again</button></div></section>' +
      '</div></div>';
    document.body.appendChild(ov); PWA = ov;
    var i = 0, track2 = ov.querySelector('.pw-track'), dots = ov.querySelectorAll('.pw-dots i');
    var go = function (n) {
      i = Math.max(0, Math.min(2, n)); track2.style.transform = 'translateX(' + (-100 * i) + '%)';
      dots.forEach(function (d, k) { d.className = k === i ? 'on' : ''; });
      ov.querySelectorAll('section').forEach(function (s, k) { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      if (i === 1 && desk && window.QRCode && !$('pwqr').hasChildNodes()) new QRCode($('pwqr'), { text: pwaUrl(), width: 180, height: 180, colorDark: '#0B1A2E', colorLight: '#ffffff' });
    };
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pw]'), c = e.target.closest('[data-pwcopy]');
      if (c) { try { navigator.clipboard.writeText(pwaUrl()); c.textContent = 'Copied. Text it to yourself.'; } catch (x) {} return; }
      if (!b) return; var a = b.getAttribute('data-pw');
      if (a === 'next') go(i + 1);
      else if (a === 'back') go(1);
      else if (a === 'later') done('later');
      else if (a === 'done') done('done');
      else if (a === 'add') { track('click', { text: 'PWA onboarding: add it now', sec: 'pwa' }); install(); go(2); }
    });
    // Swipe between screens, like an app's intro.
    var sx = null;
    track2.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    track2.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); }, { passive: true });
    track('view', { text: 'PWA onboarding', sec: 'pwa' });
    go(at || 0); requestAnimationFrame(function () { ov.classList.add('on'); });
  }
  // First time the app is opened from the home screen: a short welcome.
  function pwaHello() {
    try { if (localStorage.getItem('ob_pwa_hi')) return; localStorage.setItem('ob_pwa_hi', '1'); localStorage.setItem('ob_pwa', 'done'); } catch (e) { return; }
    track('view', { text: 'PWA opened from home screen', sec: 'pwa' });
    var ov = document.createElement('div'); ov.className = 'pwa'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="pw-box"><div class="pw-track"><section class="on"><div class="pw-art"><svg viewBox="0 0 160 160" class="pw-svg pw-ok" aria-hidden="true"><circle cx="80" cy="80" r="62" fill="#EAF0FF"/><circle cx="80" cy="80" r="62" fill="none" stroke="#1F4FE0" stroke-width="6" class="pw-okc"/><path d="M52 82l19 19 37-40" fill="none" stroke="#1F4FE0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" class="pw-okp"/></svg></div><span class="pw-k">You\u2019re set</span><h2>LAIR Hub is on your home screen</h2><p>Open it from the icon any time. Next up: your start checklist.</p><div class="pw-act"><button type="button" class="cta" data-pw="done">Let\u2019s go</button></div></section></div></div>';
    ov.addEventListener('click', function (e) { if (e.target.closest('[data-pw]')) { ov.classList.remove('on'); setTimeout(function () { ov.remove(); }, 320); } });
    document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('on'); });
  }
  // Team members who also have a rep hub (e.g. a co-founder testing the rep side) get a way into the console.
  function teamCard() {
    if (!ME || !ME.team || !$('checks') || $('tcard')) return;
    var d = document.createElement('div'); d.id = 'tcard'; d.className = 'pcard tcard';
    d.innerHTML = '<div class="tcr"><span class="pci">' + OBIcon('brief') + '</span><span><b>You\'re on the team</b><em>This is the rep view. To invite and manage reps, open the team console.</em></span></div><a class="cta" href="https://salesops.localairegistry.com/" target="_blank" rel="noopener">Open console</a>';
    var lv = $('lvl'); lv.parentNode.insertBefore(d, lv);
  }
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });

  OB.onMe(function (me) {
    if (!me.signed || !$('dtabs')) return;
    ME = me;
    stats(); checks(); renderLinks(); linkedin(); account(); teamCard(); pwaStart(); signinCard(); mcMount(); audLoad();
    post('ob-lead', { action: 'list' }).then(function (j) { LEADS = j.leads || []; LEADN = LEADS.length; checks(); }).catch(function () {});
    board();
    show((location.hash || '#home').slice(1));
  });
})();
