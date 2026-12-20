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
    $('scripts').innerHTML = scripts().map(function (x, i) { return '<div class="scr"><div class="scrh"><b>' + x.h + '</b>' + copyBtn(x.b) + '</div><p>' + esc(x.b).replace(/\n/g, '<br>') + '</p></div>'; }).join('');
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
    if (!ME || drawn) return; drawn = true;
    var cap = captions();
    $('creatives').innerHTML = CREATIVES.map(function (x) { return '<div class="cre"><div class="cimg"><canvas id="cv_' + x.k + '"></canvas></div><div class="cmeta"><b>' + x.kind + '</b><span>' + x.w + ' &times; ' + x.h + '</span></div><div class="cbtns"><button type="button" class="cta" data-dl="' + x.k + '">Download</button>' + copyBtn(cap[x.k], 'Copy caption') + '</div><p class="ccap">' + esc(cap[x.k]) + '</p></div>'; }).join('');
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      logoImg(function (logo) { CREATIVES.forEach(function (x) { paint($('cv_' + x.k), x, logo); }); });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dl]'); if (!b) return;
    var k = b.getAttribute('data-dl'), c = $('cv_' + k);
    c.toBlob(function (blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'Local AI Registry ' + k + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }, 'image/png');
    var d = JSON.parse(localStorage.getItem('ob_checks') || '{}'); d.post = 1; localStorage.setItem('ob_checks', JSON.stringify(d));
    track('click', { text: 'Download ' + k, sec: 'kit' });
  });

  /* ---------- near me ---------- */
  var nearLoaded = false;
  function loadNear() {
    if (!ME || nearLoaded) return; nearLoaded = true;
    var box = $('nearbox');
    post('ob-places', { action: 'near' }).then(function (j) {
      NEAR = j.list || [];
      if (!NEAR.length) { box.innerHTML = '<p class="dsub">We didn\'t find practices near your address yet. Check your address in Account.</p>'; return; }
      box.innerHTML = '<div class="nmap" id="nmap"></div><p class="dsub">' + NEAR.length + ' practices, best rated first.</p><div class="nlist">' + NEAR.map(function (p, i) {
        var intro = 'Hi! I came across ' + p.name + ' and love your reviews. Quick question: when people ask ChatGPT or Google AI for the best ' + (/(surg|derm)/i.test(p.type) ? 'practice' : 'injector') + ' nearby, does ' + p.name + ' come up? My team gets practices named by AI. Guaranteed. Here\'s a quick call with our founders if you\'re curious: ' + shortLink();
        return '<div class="nrow" id="np' + i + '"><div class="nn"><i>' + (i + 1) + '</i><div><b>' + esc(p.name) + '</b><span>' + esc(p.type || 'Practice') + ' &middot; ' + p.mi + ' mi</span><span class="nst">&#9733; ' + (p.rating || 0).toFixed(1) + ' (' + p.reviews + ' reviews)</span></div></div>' +
          '<div class="nbtns">' + (p.phone ? '<a class="cpy" href="tel:' + esc(p.phone.replace(/[^\d+]/g, '')) + '">Call</a>' : '') + (p.web ? '<a class="cpy" href="' + esc(p.web) + '" target="_blank" rel="noopener">Website</a>' : '') + (p.maps ? '<a class="cpy" href="' + esc(p.maps) + '" target="_blank" rel="noopener">Map</a>' : '') + copyBtn(intro, 'Copy intro') + '</div></div>';
      }).join('') + '</div>';
      mapIt();
    }).catch(function (e) {
      nearLoaded = false;
      box.innerHTML = '<div class="nempty"><b>' + esc(e.message) + '</b>' + (e.j && e.j.need_address ? '<a class="cta" href="#account">Add your address</a>' : '') + '</div>';
    });
  }
  function mapIt() {
    var go = function () {
      var a = ME.profile.address, m = L.map('nmap', { scrollWheelZoom: false }).setView([a.lat, a.lng], 12);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { attribution: '&copy; OpenStreetMap &copy; CARTO', maxZoom: 18 }).addTo(m);
      L.circleMarker([a.lat, a.lng], { radius: 9, color: '#FF5A3C', fillColor: '#FF5A3C', fillOpacity: 1, weight: 3 }).addTo(m).bindTooltip('You');
      var pts = [[a.lat, a.lng]];
      NEAR.forEach(function (p, i) { if (!p.lat) return; pts.push([p.lat, p.lng]); L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'npin', html: '<span>' + (i + 1) + '</span>', iconSize: [26, 26] }) }).addTo(m).bindPopup('<b>' + esc(p.name) + '</b><br>&#9733; ' + (p.rating || 0).toFixed(1) + ' &middot; ' + p.mi + ' mi').on('click', function () { var r = $('np' + i); if (r) { r.scrollIntoView({ behavior: 'smooth', block: 'center' }); r.classList.add('hl'); setTimeout(function () { r.classList.remove('hl'); }, 1500); } }); });
      m.fitBounds(pts, { padding: [24, 24] });
    };
    if (window.L) return go();
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
    var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; s.onload = go; document.head.appendChild(s);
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
