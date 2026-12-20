/* Rep dashboard (after signing): tabs, get-started checklist, personal link and stats,
   copy-and-paste scripts, LinkedIn copy, downloadable posts and stories, people near me, account. */
(function () {
  if (!window.OB) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ME = null, NEAR = null;
  function post(path, body) {
    if (OB.preview && path === 'ob-profile') return Promise.reject(new Error('Preview only. Changes aren\'t saved here.'));
    return fetch(OB.api + path, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(Object.assign({ t: OB.t }, body)) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.error) { var e = new Error(j.error || 'Something went wrong.'); e.j = j; throw e; } return j; }); });
  }
  function fmtPhone(p) { var d = String(p || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : ''; }
  function first() { return (ME.profile && ME.profile.preferred ? ME.profile.preferred : ME.name || '').split(' ')[0]; }
  function fullName() { return (ME.profile && ME.profile.preferred) || ME.name || ''; }
  function copyBtn(text, label) { return '<button type="button" class="cpy" data-copy="' + esc(text) + '">' + (label || 'Copy') + '</button>'; }
  function track(t, d) { try { OB.track(t, d || {}); } catch (e) {} }

  /* ---------- tabs ---------- */
  var TABS = ['home', 'training', 'links', 'kit', 'near', 'account'];
  function show(tab) {
    if (TABS.indexOf(tab) < 0) tab = 'home';
    document.querySelectorAll('.dpane').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== tab; });
    document.querySelectorAll('#dtabs [data-tab]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-tab') === tab); a.setAttribute('aria-current', a.getAttribute('data-tab') === tab ? 'page' : 'false'); });
    if (tab === 'near') loadNear();
    if (tab === 'kit') drawCreatives();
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
  function checks() {
    var s = ME.stats || {}, pr = ME.profile || {}, seen = OB.seen || {};
    var done = JSON.parse(localStorage.getItem('ob_checks') || '{}');
    var items = [
      { k: 'card', t: 'Save Marcus to your contacts', d: 'So his texts never land in spam.', a: '<a class="cpy" href="' + 'https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-vcard" data-mark="card">Save contact</a>' },
      { k: 'training', t: 'Go through Sales Training 101', d: 'About 20 minutes. Everything for your first intro.', a: '<a class="cpy" href="playbook/">Open</a>', auto: !!(seen.training || (ME.opened && ME.opened.training)) },
      { k: 'linkedin', t: 'Update your LinkedIn', d: 'Headline and About, ready to paste.', a: '<a class="cpy" href="#kit" data-mark="linkedin">Open kit</a>' },
      { k: 'post', t: 'Share your first post', d: 'Your number is already on it.', a: '<a class="cpy" href="#kit" data-mark="post">Get posts</a>' },
      { k: 'send', t: 'Send your link to 3 people', d: 'Bookings from it are credited to you.', a: '<a class="cpy" href="#links">My link</a>', auto: (s.clicks || 0) >= 3 },
      { k: 'address', t: 'Add your address', d: 'Unlocks practices near you.', a: '<a class="cpy" href="#account">Add</a>', auto: !!(pr.address && pr.address.lat) }
    ];
    var n = 0;
    $('checks').innerHTML = items.map(function (x) { var on = x.auto || done[x.k]; if (on) n++; return '<li class="' + (on ? 'on' : '') + '"><i>' + (on ? '&#10003;' : '') + '</i><span><b>' + x.t + '</b><em>' + x.d + '</em></span>' + (on ? '' : x.a) + '</li>'; }).join('');
    $('st-done').textContent = n + ' of ' + items.length;
  }
  document.addEventListener('click', function (e) { var m = e.target.closest('[data-mark]'); if (!m) return; var d = JSON.parse(localStorage.getItem('ob_checks') || '{}'); d[m.getAttribute('data-mark')] = 1; localStorage.setItem('ob_checks', JSON.stringify(d)); setTimeout(checks, 300); });
  function stats() {
    var s = ME.stats || {};
    ['st-clicks', 'st-clicks2'].forEach(function (id) { if ($(id)) $(id).textContent = s.clicks || 0; });
    ['st-booked', 'st-booked2'].forEach(function (id) { if ($(id)) $(id).textContent = (s.bookings || []).length; });
    if ($('st-week')) $('st-week').textContent = s.clicks_week || 0;
  }

  /* ---------- my link + scripts ---------- */
  function link() { return ME.rep_link || ME.book_link || ''; }
  function shortLink() { return link().replace(/^https?:\/\//, ''); }
  function scripts() {
    var L = shortLink(), f = first(), ph = fmtPhone(ME.phone);
    return [
      { g: 'In person and on the phone' },
      { h: 'Call ahead (to the front desk)', b: 'Hi, this is ' + f + ' with Local AI Registry. Quick one for the owner or office manager: I searched "best med spa near" your area on Google today and your practice wasn\'t in the top 10, even with your reviews. I\'d love to drop off the list in person this week. Is there a good time they\'re usually in?' },
      { h: 'If they ask "Is this a sales call?"', b: 'Honestly, yes, but a short one. I\'m bringing a free printout of who Google and AI recommend near you, and your practice isn\'t on it yet. Five minutes, and you keep the printout either way.' },
      { h: 'Walk-in opener', b: 'Hi! I\'m ' + f + ' with Local AI Registry. I\'m not here to sell you ads. I looked up who Google and ChatGPT recommend near here, and you\'re not on the list. Here\'s the printout. Who\'s the best person to leave it with?' },
      { h: 'Voicemail', b: 'Hi, it\'s ' + f + ' with Local AI Registry. I checked who Google recommends for your type of practice nearby, and you\'re not in the top 10 yet. I\'ll text over the list so you can see it. ' + (ph ? 'My number is ' + ph + '.' : '') + ' Talk soon.' },
      { h: 'Text after a drop-in', b: 'Great meeting you today! Here\'s the link to grab 20 minutes with our founders, Aneesh and Steve. They\'ll walk you through exactly how we get you on that list: ' + L },
      { g: 'Texts, DMs and email' },
      { h: 'Text to a practice owner you know', b: 'Hey! Random question. Have you checked if ChatGPT recommends your practice when someone asks for the best ' + 'injector near them? I just joined a team that gets practices named by AI. Guaranteed. Worth a quick look: ' + L },
      { h: 'Text after you mention it in person', b: 'Great seeing you! Here\'s the link I mentioned to grab time with Aneesh and Steve. They\'ll show you exactly where you show up in AI today: ' + L },
      { h: 'Instagram or Facebook DM', b: 'Love what you\'re doing with the practice! Quick one: when people ask ChatGPT or Google AI for the best med spa nearby, does yours come up? My team gets practices named by AI. Guaranteed. Here\'s a 20-minute call if you\'re curious: ' + L },
      { h: 'LinkedIn message', b: 'Hi! I work with Local AI Registry. We help practices get named when patients ask AI tools like ChatGPT and Google for a recommendation. Guaranteed. If that\'s on your radar this year, here\'s a quick call with our founders: ' + L },
      { h: 'Email', b: 'Subject: Is AI recommending your practice?\n\nHi,\n\nMore patients are asking ChatGPT and Google AI who to see instead of scrolling search results. I recently joined Local AI Registry, and we get practices named in those answers. Guaranteed.\n\nIf you\'d like to see where you stand today, you can grab 20 minutes with our founders here:\n' + L + '\n\nBest,\n' + fullName() + (ph ? '\n' + ph : '') },
      { h: 'Follow-up a few days later', b: 'Hey, just bumping this in case it got buried. Happy to answer anything first, or you can book a quick call here: ' + L }
    ];
  }
  function renderLinks() {
    $('replink').textContent = shortLink() || 'Your link is being set up';
    $('lcopy').onclick = function () { var b = $('lcopy'); if (navigator.clipboard) navigator.clipboard.writeText(link()); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy link'; }, 1600); track('copy', { text: 'rep link', sec: 'links' }); };
    $('lshare').onclick = function () { if (navigator.share) navigator.share({ title: 'Book a call with Local AI Registry', text: 'Get your practice named by AI. Guaranteed.', url: link() }).catch(function () {}); else $('lcopy').click(); };
    if (window.QRCode && link() && !$('qr').hasChildNodes()) new QRCode($('qr'), { text: link(), width: 132, height: 132, colorDark: '#0B1A2E', colorLight: '#ffffff' });
    var bk = (ME.stats && ME.stats.bookings) || [];
    $('bookings').innerHTML = bk.length ? bk.map(function (b) { return '<div class="brow"><b>' + esc(b.name || 'Someone') + '</b><span>' + (b.start ? 'Call on ' + new Date(b.start).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Booked ' + new Date(b.at).toLocaleDateString()) + '</span></div>'; }).join('') : '<p class="dsub">No bookings yet. Send your link to a few people you know and they\'ll show up here. Marcus will text you the moment someone books.</p>';
    $('scripts').innerHTML = scripts().map(function (x, i) { if (x.g) return '<h3 class="dh3">' + x.g + '</h3>'; return '<div class="scr"><div class="scrh"><b>' + x.h + '</b>' + copyBtn(x.b) + '</div><p>' + esc(x.b).replace(/\n/g, '<br>') + '</p></div>'; }).join('');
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
    { k: 'post2', w: 1080, h: 1350, kind: 'Feed post (tall)', lead: 'Patients stopped Googling.', head: 'They ask AI.', sub: 'Let\u2019s make sure it names you. Guaranteed.' },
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
  }

  /* ---------- near me: who's NOT in Google's top 10 = who to visit ---------- */
  var nearLoaded = false, NNICHE = 'med spa', MARKET = {}, MAP = null;
  var NN = [['med spa', 'Med spas and injectors'], ['plastic surgeon', 'Plastic surgeons'], ['dermatologist', 'Dermatologists']];
  function loadNear() {
    if (!ME || nearLoaded) return; nearLoaded = true;
    var box = $('nearbox'); box.innerHTML = '<p class="dsub">Finding practices near you...</p>';
    post('ob-places', { action: 'near' }).then(function (j) { NEAR = j.list || []; renderNear(); })
      .catch(function (e) { nearLoaded = false; box.innerHTML = '<div class="nempty"><b>' + esc(e.message) + '</b>' + (e.j && e.j.need_address ? '<a class="cta" href="#account">Add your address</a>' : '') + '</div>'; });
  }
  function market(niche) {
    if (MARKET[niche]) return Promise.resolve(MARKET[niche]);
    return post('ob-places', { action: 'market', niche: niche }).then(function (j) { MARKET[niche] = j; return j; });
  }
  function norm(n) { return String(n || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function renderNear() {
    var box = $('nearbox');
    box.innerHTML = '<div class="kniche nn">' + NN.map(function (n) { return '<button type="button" data-nn="' + n[0] + '" class="' + (n[0] === NNICHE ? 'on' : '') + '">' + n[1] + '</button>'; }).join('') + '</div>' +
      '<div class="mkt" id="mkt"><p class="dsub">Checking Google\'s top 10...</p></div><div class="nmap" id="nmap"></div><div id="nlist"></div>';
    market(NNICHE).then(function (m) {
      var ids = {}, names = {}; (m.top || []).forEach(function (p) { ids[p.id] = p.rank; names[norm(p.name)] = p.rank; });
      var list = NEAR.filter(function (p) { return (p.src || 'med spa') === NNICHE; }).map(function (p) { return Object.assign({ rank: ids[p.id] || names[norm(p.name)] || 0 }, p); });
      var prospects = list.filter(function (p) { return !p.rank; }), top = list.filter(function (p) { return p.rank; });
      var when = new Date(m.at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
      $('mkt').innerHTML = '<div class="mkth"><div><span class="dkick">Google\'s top 10 today</span><b>&ldquo;' + esc(m.query) + '&rdquo;</b><em>Checked ' + when + '. Practices on this list already show up, so skip them for now.</em></div><button type="button" class="cpy" id="mktimg">Share this list</button></div>' +
        '<ol class="mktl">' + (m.top || []).map(function (p) { return '<li><i>' + p.rank + '</i><span>' + esc(p.name) + '</span><em>&#9733; ' + (p.rating || 0).toFixed(1) + '</em></li>'; }).join('') + '</ol>';
      $('mktimg').onclick = function () { proof(m, null); };
      var row = function (p, i, good) {
        var intro = 'Hi! I looked up "' + m.query + '" on Google today and ' + p.name + ' wasn\'t in the top 10, even with ' + (p.reviews ? p.reviews + ' great reviews' : 'great reviews') + '. My team gets practices like yours named by Google and AI tools like ChatGPT. Guaranteed. Can I show you the list? ' + shortLink();
        return '<div class="nrow' + (good ? '' : ' skip') + '" id="np' + p.id + '"><div class="nn"><i>' + (i + 1) + '</i><div><b>' + esc(p.name) + '</b><span>' + esc(p.type || 'Practice') + ' &middot; ' + p.mi + ' mi &middot; &#9733; ' + (p.rating || 0).toFixed(1) + ' (' + p.reviews + ')</span>' +
          (good ? '<span class="ntag good">Not in Google\'s top 10. Great prospect.</span>' : '<span class="ntag">Already #' + p.rank + ' on Google. Skip for now.</span>') + '</div></div>' +
          '<div class="nbtns">' + (good ? '<button type="button" class="cpy" data-proof="' + esc(p.id) + '">Proof image</button>' + copyBtn(intro, 'Copy intro') : '') + (p.phone ? '<a class="cpy" href="tel:' + esc(p.phone.replace(/[^\d+]/g, '')) + '">Call</a>' : '') + (p.web ? '<a class="cpy" href="' + esc(p.web) + '" target="_blank" rel="noopener">Website</a>' : '') + (p.maps ? '<a class="cpy" href="' + esc(p.maps) + '" target="_blank" rel="noopener">Directions</a>' : '') + '</div></div>';
      };
      $('nlist').innerHTML = '<h3 class="dh3">Best prospects: great reviews, but not showing up (' + prospects.length + ')</h3>' + (prospects.length ? prospects.map(function (p, i) { return row(p, i, true); }).join('') : '<p class="dsub">Everyone nearby is already in the top 10. Try another type above.</p>') +
        (top.length ? '<details class="nskip"><summary>Already in Google\'s top 10 (' + top.length + ')</summary>' + top.map(function (p, i) { return row(p, i, false); }).join('') + '</details>' : '');
      $('nlist').querySelectorAll('[data-proof]').forEach(function (b) { b.onclick = function () { var p = list.filter(function (x) { return x.id === b.getAttribute('data-proof'); })[0]; proof(m, p); }; });
      mapIt(prospects, top);
    }).catch(function (e) { $('mkt').innerHTML = '<p class="dsub">' + esc(e.message) + '</p>'; });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-nn]'); if (!b) return; NNICHE = b.getAttribute('data-nn'); renderNear(); });
  /* Proof image: Google's real top 10 for the search, with the practice called out as missing. */
  function proof(m, p) {
    var W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d'), F = "'Hanken Grotesk', Arial, sans-serif", BF = "'Bricolage Grotesque', Arial, sans-serif";
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#FF5A3C'; c.beginPath(); c.arc(99, 129, 9, 0, 7); c.fill(); c.fillStyle = '#1F4FE0'; c.font = '700 28px ' + BF; c.fillText('GOOGLE\'S TOP 10 TODAY', 122, 140);
    c.fillStyle = '#0B1A2E'; c.font = '400 54px ' + F; var q = '\u201c' + m.query + '\u201d'; c.fillText(q.length > 34 ? q.slice(0, 33) + '\u2026\u201d' : q, 90, 225);
    c.fillStyle = '#8C94A3'; c.font = '400 28px ' + F; c.fillText('Checked ' + new Date(m.at).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }), 90, 275);
    (m.top || []).slice(0, 10).forEach(function (t, i) { var y = 340 + i * 72; c.fillStyle = i % 2 ? '#fff' : '#F6F7F9'; c.fillRect(70, y - 46, W - 140, 66); c.fillStyle = '#1F4FE0'; c.font = '700 30px ' + F; c.fillText(String(t.rank), 96, y); c.fillStyle = '#0B1A2E'; c.font = '400 32px ' + F; var nm = t.name.length > 40 ? t.name.slice(0, 39) + '\u2026' : t.name; c.fillText(nm, 150, y); });
    var by = 340 + 10 * 72 + 20;
    if (p) { c.fillStyle = '#FDEDEA'; c.fillRect(70, by - 10, W - 140, 120); c.fillStyle = '#B42318'; c.font = '700 30px ' + F; c.fillText('Not on the list:', 96, by + 38); c.fillStyle = '#0B1A2E'; c.font = '700 36px ' + F; c.fillText(p.name.length > 38 ? p.name.slice(0, 37) + '\u2026' : p.name, 96, by + 86); }
    c.fillStyle = '#0B1A2E'; c.font = '700 40px ' + BF; c.fillText(fmtPhone(ME.phone) ? 'Text ' + first() + ' ' + fmtPhone(ME.phone) : fullName(), 90, H - 110);
    c.fillStyle = '#46526A'; c.font = '400 28px ' + F; c.fillText('Local AI Registry \u00b7 We get practices named by Google and AI. Guaranteed.', 90, H - 64);
    cv.toBlob(function (blob) {
      var f = new File([blob], 'Google top 10 ' + (p ? p.name : m.niche) + '.png', { type: 'image/png' });
      var cap = p ? 'Here\'s Google\'s top 10 for "' + m.query + '" today. ' + p.name + ' isn\'t on it yet. Happy to show you how we fix that: ' + shortLink() : 'Google\'s top 10 for "' + m.query + '" today.';
      try { navigator.clipboard.writeText(cap); } catch (e) {}
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
      track('click', { text: 'Proof image ' + (p ? p.name : m.niche), sec: 'near' });
    }, 'image/png');
  }
  function mapIt(prospects, top) {
    var go = function () {
      var a = ME.profile.address; if (MAP) { MAP.remove(); MAP = null; }
      var m = MAP = L.map('nmap', { scrollWheelZoom: false }).setView([a.lat, a.lng], 12);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors', maxZoom: 19 }).addTo(m);
      L.circleMarker([a.lat, a.lng], { radius: 9, color: '#0B1A2E', fillColor: '#0B1A2E', fillOpacity: 1, weight: 3 }).addTo(m).bindTooltip('You');
      var pts = [[a.lat, a.lng]];
      var pin = function (p, i, good) { if (!p.lat) return; pts.push([p.lat, p.lng]); L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'npin' + (good ? ' good' : ' skip'), html: '<span>' + (good ? i + 1 : '') + '</span>', iconSize: [26, 26] }) }).addTo(m).bindPopup('<b>' + esc(p.name) + '</b><br>' + (good ? 'Not in Google\'s top 10' : 'Already #' + p.rank)).on('click', function () { var r = document.getElementById('np' + p.id); if (r) { r.scrollIntoView({ behavior: 'smooth', block: 'center' }); r.classList.add('hl'); setTimeout(function () { r.classList.remove('hl'); }, 1500); } }); };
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

  OB.onMe(function (me) {
    if (!me.signed || !$('dtabs')) return;
    ME = me;
    stats(); checks(); renderLinks(); linkedin(); account();
    show((location.hash || '#home').slice(1));
  });
})();
