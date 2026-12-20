/* Marketing kit: branded posts, carousels, stories and animated videos made in the browser
   with the rep's name, number and link. Share straight to Instagram (phone) or download. */
(function () {
  var BLUE = '#1F4FE0', INK = '#0B1A2E', CORAL = '#FF5A3C', PAPER = '#F4F1EA', MUTE = '#8C94A3', BODY = '#46526A';
  var H = "'Hanken Grotesk', Arial, sans-serif", B = "'Bricolage Grotesque', Arial, sans-serif";
  var D = {}, NICHE = 'med spa';
  var NICHES = [['med spa', 'Med spa'], ['dentist', 'Dentist'], ['plastic surgeon', 'Plastic surgeon'], ['dermatologist', 'Dermatologist'], ['chiropractor', 'Chiropractor'], ['restaurant', 'Restaurant']];
  var SIZES = { post: [1080, 1350, 'Feed post'], square: [1080, 1080, 'Square post'], story: [1080, 1920, 'Story or Reel'] };

  /* ---------- drawing helpers ---------- */
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
  var seg = function (t, a, b) { return ease((t - a) / (b - a)); };
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function lines(c, text, maxW) { var out = []; String(text).split('\n').forEach(function (para) { var cur = ''; para.split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }); out.push(cur); }); return out; }
  function text(c, s, x, y, o) {
    o = o || {}; c.font = (o.w || 400) + ' ' + o.size + 'px ' + (o.f || H); c.fillStyle = o.col || INK; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic';
    var ls = lines(c, s, o.max || 900), lh = o.size * (o.lh || 1.12);
    ls.forEach(function (l, i) { c.globalAlpha = o.a == null ? 1 : o.a; c.fillText(l, x, y + i * lh); }); c.globalAlpha = 1;
    return y + ls.length * lh;
  }
  function emblem(c, x, y, s, white) {
    c.save(); c.translate(x, y); c.scale(s / 84, s / 84); c.translate(-8, -10);
    c.fillStyle = white ? '#FFFFFF' : BLUE; c.fill(new Path2D('M50 10 L92 86 L64 86 L50 58 L36 86 L8 86 Z'));
    c.fillStyle = CORAL; c.fill(new Path2D('M50 10 L61 30 L39 30 Z')); c.restore();
  }
  function logo(c, x, y, white, size) { size = size || 34; emblem(c, x, y - size * 0.9, size, white); text(c, 'Local AI Registry', x + size * 1.25, y, { size: size * 0.95, w: 700, f: B, col: white ? '#fff' : INK }); }
  function eyebrow(c, s, x, y, col) { c.fillStyle = CORAL; c.beginPath(); c.arc(x + 9, y - 11, 9, 0, 7); c.fill(); text(c, s.toUpperCase(), x + 32, y, { size: 28, w: 700, f: B, col: col || BLUE }); }
  function cta(c, W, Hh, t, dark) {
    var a = t == null ? 1 : t, y = Hh - (Hh > 1500 ? 330 : 250);
    c.globalAlpha = a;
    text(c, D.phone ? 'Text me ' + D.phone : 'Message me', 90, y, { size: 56, w: 700, f: B, col: dark ? '#fff' : INK });
    text(c, D.name + (D.title ? ' · ' + D.title : ''), 90, y + 56, { size: 32, col: dark ? '#C9D2E0' : BODY, max: W - 180 });
    logo(c, 90, Hh - (Hh > 1500 ? 120 : 90), dark, 34);
    c.globalAlpha = 1;
  }
  function bg(c, W, Hh, kind) {
    if (kind === 'dark') { var g = c.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, '#0B1A2E'); g.addColorStop(1, '#16327F'); c.fillStyle = g; }
    else if (kind === 'blue') { var g2 = c.createLinearGradient(0, 0, W, Hh); g2.addColorStop(0, '#1F4FE0'); g2.addColorStop(1, '#0E2C8F'); c.fillStyle = g2; }
    else c.fillStyle = kind === 'paper' ? PAPER : '#FFFFFF';
    c.fillRect(0, 0, W, Hh);
  }
  function dots(c, W, Hh, t, seed) { // soft confetti, deterministic
    var cols = [CORAL, '#FFFFFF', '#9FB4F2', '#FFD27A'];
    for (var i = 0; i < 46; i++) { var r = Math.sin(i * 12.9898 + seed) * 43758.5453; r = r - Math.floor(r); var r2 = Math.sin(i * 78.233 + seed) * 12345.678; r2 = r2 - Math.floor(r2);
      var x = r * W, y = ((r2 * Hh) + t * Hh * 0.25 * (0.5 + r)) % Hh; c.globalAlpha = 0.5; c.fillStyle = cols[i % 4]; c.beginPath(); c.arc(x, y, 5 + r * 9, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }

  /* ---------- templates: draw(c, W, H, t) where t runs 0..1 (static = 1) ---------- */
  var T = [
    { k: 'chat', name: 'The AI question', video: 7, sizes: ['post', 'story', 'square'],
      cap: function () { return 'Ask ChatGPT for the best ' + NICHE + ' near you. Is it naming you, or the place down the street? I help practices get named by AI. Guaranteed. Text me' + (D.phone ? ' at ' + D.phone : '') + ' or book a quick call: ' + D.link; },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, 'white'); eyebrow(c, 'Try this today', 90, 150);
        var q = 'Who\u2019s the best ' + NICHE + ' near me?', n = Math.round(q.length * seg(t, 0.05, 0.35)), top = 230;
        // user bubble
        c.font = '400 44px ' + H; var qw = Math.min(W - 260, c.measureText(q).width + 70), ql = lines(c, q, W - 330);
        var bh = ql.length * 54 + 44; rr(c, W - 90 - qw, top, qw, bh, 34); c.fillStyle = BLUE; c.fill();
        text(c, q.slice(0, n), W - 90 - qw + 35, top + 62, { size: 44, col: '#fff', max: qw - 70, lh: 1.22 });
        // AI answer
        var a = seg(t, 0.38, 0.5), y2 = top + bh + 40;
        if (a > 0) {
          c.globalAlpha = a; rr(c, 90, y2, W - 260, 420, 34); c.fillStyle = '#F1F3F6'; c.fill();
          text(c, 'Here are the top picks near you:', 130, y2 + 70, { size: 38, col: INK, a: a });
          for (var i = 0; i < 3; i++) { var p = seg(t, 0.45 + i * 0.06, 0.55 + i * 0.06); c.globalAlpha = p; c.fillStyle = BLUE; c.beginPath(); c.arc(150, y2 + 140 + i * 90, 12, 0, 7); c.fill(); rr(c, 185, y2 + 122 + i * 90, (W - 520) * (0.9 - i * 0.18), 36, 18); c.fillStyle = '#D8DDE5'; c.fill(); }
          c.globalAlpha = 1;
        }
        var b = seg(t, 0.68, 0.8), y3 = y2 + 520;
        text(c, 'Is your practice', 90, y3, { size: 82, col: MUTE, a: b });
        text(c, 'on that list?', 90, y3 + 92, { size: 82, col: INK, a: b });
        cta(c, W, Hh, seg(t, 0.82, 0.94));
      } },
    { k: 'wrapped', name: '2026 Wrapped', video: 9, sizes: ['post', 'story'], slides: 3,
      cap: function () { return 'My 2026 Wrapped: the year people started asking AI who to see. Make 2027 the year it says your name. Text me' + (D.phone ? ' ' + D.phone : '') + ' 👋 ' + D.link; },
      draw: function (c, W, Hh, t, slide) {
        // As a video all three slides play in order; as images each slide is its own file (swipe carousel).
        var s = slide != null ? slide : Math.min(2, Math.floor(t * 3)), lt = slide != null ? 1 : (t * 3) - s;
        var k = s === 1 ? 'blue' : 'dark'; bg(c, W, Hh, k); dots(c, W, Hh, t, s + 1);
        var pop = slide != null ? 1 : seg(lt, 0, 0.35), big = Hh > 1500 ? 150 : 130, cy = Hh * 0.36;
        c.save(); c.translate(W / 2, cy); c.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop); c.translate(-W / 2, -cy);
        if (s === 0) {
          text(c, 'YOUR', 90, cy - 120, { size: 40, w: 700, f: B, col: CORAL, a: pop });
          text(c, '2026', 80, cy + 60, { size: big * 1.6, w: 800, f: B, col: '#fff', a: pop });
          text(c, 'Wrapped', 90, cy + 60 + big * 1.1, { size: big * 0.8, w: 400, col: '#C9D2E0', a: pop });
          text(c, 'AI edition', 90, cy + 60 + big * 1.1 + 90, { size: 44, w: 700, f: B, col: CORAL, a: pop });
        } else if (s === 1) {
          text(c, 'The year people', 90, cy - 40, { size: big * 0.62, col: '#C9D7FB', a: pop, max: W - 180 });
          text(c, 'asked AI who to see.', 90, cy + big * 0.72 - 40, { size: big * 0.62, w: 700, col: '#fff', a: pop, max: W - 180 });
          var chips = ['ChatGPT', 'Google AI', 'Perplexity', 'Gemini'];
          chips.forEach(function (ch, i) { var p = slide != null ? 1 : seg(lt, 0.3 + i * 0.1, 0.5 + i * 0.1); c.globalAlpha = p; c.font = '700 36px ' + H; var w = c.measureText(ch).width + 60; var x = 90 + (i % 2) * 380, y = cy + big * 1.6 + Math.floor(i / 2) * 100; rr(c, x, y, w, 72, 36); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); text(c, ch, x + 30, y + 48, { size: 36, w: 700, col: '#fff', a: p }); });
          c.globalAlpha = 1;
        } else {
          text(c, 'Make 2027 the year', 90, cy - 40, { size: big * 0.6, col: '#C9D2E0', a: pop, max: W - 180 });
          text(c, 'AI says your name.', 90, cy + big * 0.7 - 40, { size: big * 0.6, w: 700, col: '#fff', a: pop, max: W - 180 });
          var gp = slide != null ? 1 : seg(lt, 0.35, 0.6); c.globalAlpha = gp; c.font = '700 40px ' + H; rr(c, 90, cy + big * 1.4, c.measureText('Guaranteed.').width + 80, 84, 42); c.fillStyle = CORAL; c.fill(); text(c, 'Guaranteed.', 130, cy + big * 1.4 + 56, { size: 40, w: 700, col: '#fff' }); c.globalAlpha = 1;
        }
        c.restore();
        if (s === 2) cta(c, W, Hh, slide != null ? 1 : seg(lt, 0.5, 0.75), true); else logo(c, 90, Hh - (Hh > 1500 ? 120 : 90), true, 34);
        // slide dots
        for (var i = 0; i < 3; i++) { c.fillStyle = i === s ? '#fff' : 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(W - 150 + i * 30, Hh - (Hh > 1500 ? 132 : 102), 8, 0, 7); c.fill(); }
      } },
    { k: 'stamp', name: 'Guaranteed', video: 6, sizes: ['square', 'post', 'story'],
      cap: function () { return 'Your practice, named by AI. Guaranteed. Want to see where you stand today? Text me' + (D.phone ? ' ' + D.phone : '') + ' or grab a quick call: ' + D.link; },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, 'paper'); eyebrow(c, 'Local AI Registry', 90, 150);
        var y = Hh < 1100 ? 270 : Hh * 0.3; text(c, 'Your practice,', 90, y, { size: 84, col: MUTE, a: seg(t, 0, 0.2) }); text(c, 'named by AI.', 90, y + 96, { size: 84, col: INK, a: seg(t, 0.1, 0.3) });
        var s = seg(t, 0.35, 0.55), sc = 1.6 - 0.6 * s;
        c.save(); c.translate(W / 2, y + (Hh < 1100 ? 270 : 330)); c.rotate(-0.12); c.scale(sc, sc); c.globalAlpha = s;
        c.strokeStyle = CORAL; c.lineWidth = 10; rr(c, -380, -95, 760, 190, 30); c.stroke();
        text(c, 'GUARANTEED', 0, 38, { size: 108, w: 800, f: B, col: CORAL, align: 'center' }); c.restore(); c.globalAlpha = 1;
        cta(c, W, Hh, seg(t, 0.65, 0.85));
      } },
    { k: 'meet', name: 'Meet me', video: 6, sizes: ['square', 'post', 'story'],
      cap: function () { return 'Some news: I\u2019ve joined Local AI Registry as a ' + D.title + '. I help practices get named when people ask ChatGPT, Google AI and more who to see. Guaranteed. If you own a practice or know someone who does, text me' + (D.phone ? ' ' + D.phone : '') + '. ' + D.link; },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, 'blue'); dots(c, W, Hh, t, 7);
        var y = Hh < 1100 ? 230 : Hh * 0.26; text(c, 'Meet your local', 90, y, { size: 64, col: '#C9D7FB', a: seg(t, 0, 0.2) }); text(c, 'AI person.', 90, y + 76, { size: 64, w: 700, col: '#fff', a: seg(t, 0.08, 0.28) });
        var p = seg(t, 0.3, 0.5); text(c, D.first || D.name, 90, y + 260, { size: 150, w: 800, f: B, col: '#fff', a: p, max: W - 180 });
        text(c, D.title + ', Local AI Registry', 90, y + 330, { size: 36, col: '#C9D7FB', a: p, max: W - 180 });
        if (Hh >= 1100) text(c, 'I help practices get named by ChatGPT, Google AI and Perplexity. Guaranteed.', 90, y + 440, { size: 40, col: '#fff', a: seg(t, 0.5, 0.7), max: W - 180, lh: 1.3 });
        cta(c, W, Hh, seg(t, 0.7, 0.9), true);
      } },
    { k: 'myth', name: 'Myth vs truth', video: 7, sizes: ['post', 'square', 'story'],
      cap: function () { return 'Being on Google isn\u2019t the same as being in AI answers. I help practices show up in both. Guaranteed. Text me' + (D.phone ? ' ' + D.phone : '') + ' ' + D.link; },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, 'white');
        var y = Hh * 0.18, a = seg(t, 0, 0.2), b = seg(t, 0.35, 0.55);
        rr(c, 90, y, W - 180, 300, 30); c.fillStyle = '#FDEDEA'; c.globalAlpha = a; c.fill(); c.globalAlpha = 1;
        text(c, 'MYTH', 130, y + 70, { size: 32, w: 700, f: B, col: '#B42318', a: a });
        text(c, '\u201cIf I\u2019m on Google, I\u2019m on AI.\u201d', 130, y + 150, { size: 56, col: INK, a: a, max: W - 260 });
        if (a > 0.9) { c.strokeStyle = '#B42318'; c.lineWidth = 8; c.beginPath(); c.moveTo(130, y + 140); c.lineTo(130 + (W - 300) * seg(t, 0.2, 0.32), y + 140); c.stroke(); }
        var y2 = y + 360; rr(c, 90, y2, W - 180, 300, 30); c.fillStyle = '#EEF7F0'; c.globalAlpha = b; c.fill(); c.globalAlpha = 1;
        text(c, 'TRUTH', 130, y2 + 70, { size: 32, w: 700, f: B, col: '#17703A', a: b });
        text(c, 'AI answers are their own front door. Be in them.', 130, y2 + 150, { size: 52, col: INK, a: b, max: W - 260 });
        cta(c, W, Hh, seg(t, 0.65, 0.85));
      } },
    { k: 'poll', name: 'Story poll', video: 5, sizes: ['story'],
      cap: function () { return 'Add the Poll sticker in Instagram on top of this. Then text everyone who taps "Not yet" 😉'; },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, 'dark'); dots(c, W, Hh, t, 3);
        text(c, 'Quick poll', 90, 420, { size: 44, w: 700, f: B, col: CORAL, a: seg(t, 0, 0.2) });
        text(c, 'Have you ever asked ChatGPT to recommend a place to go?', 90, 560, { size: 92, w: 700, col: '#fff', a: seg(t, 0.1, 0.35), max: W - 180, lh: 1.08 });
        var p = seg(t, 0.4, 0.6); c.globalAlpha = p; rr(c, 140, 1120, W - 280, 220, 30); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); c.setLineDash([14, 12]); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.stroke(); c.setLineDash([]);
        text(c, 'Put the Poll sticker here', W / 2, 1245, { size: 38, col: '#C9D2E0', align: 'center' }); c.globalAlpha = 1;
        logo(c, 90, Hh - 120, true, 34);
      } }
  ];

  /* ---------- render, export ---------- */
  function paint(cv, tpl, size, t, slide) { var s = SIZES[size]; cv.width = s[0]; cv.height = s[1]; tpl.draw(cv.getContext('2d'), s[0], s[1], t, slide); }
  function fname(tpl, size, ext, slide) { return 'Local AI Registry ' + tpl.name + ' ' + SIZES[size][2] + (slide != null ? ' ' + (slide + 1) : '') + '.' + ext; }
  function toFile(cv, name) { return new Promise(function (res) { cv.toBlob(function (b) { res(new File([b], name, { type: 'image/png' })); }, 'image/png'); }); }
  function copy(s) { try { navigator.clipboard.writeText(s); } catch (e) {} }
  function toast(msg) { var el = document.getElementById('ktoast'); if (!el) { el = document.createElement('div'); el.id = 'ktoast'; el.className = 'ktoast'; document.body.appendChild(el); } el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 3200); }
  function save(files) { files.forEach(function (f, i) { setTimeout(function () { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }, i * 400); }); }
  function share(files, cap) {
    copy(cap);
    if (navigator.canShare && navigator.canShare({ files: files })) return navigator.share({ files: files }).then(function () { toast('Caption copied. Paste it in your post.'); }).catch(function () {});
    save(files); toast('Saved to your downloads. Caption copied, paste it in your post.');
  }
  function recordVideo(tpl, size, btn) {
    var s = SIZES[size], cv = document.createElement('canvas'); cv.width = s[0]; cv.height = s[1];
    var types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], mime = '';
    for (var i = 0; i < types.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported(types[i])) { mime = types[i]; break; }
    if (!mime || !cv.captureStream) { toast('Videos need a newer browser. Try on your phone.'); return Promise.reject(); }
    var stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6e6 }), chunks = [];
    rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    var dur = tpl.video * 1000, hold = 1200, start = 0, label = btn.textContent;
    return new Promise(function (res) {
      rec.onstop = function () { var ext = mime.indexOf('mp4') > -1 ? 'mp4' : 'webm'; res({ file: new File(chunks, fname(tpl, size, ext), { type: mime.split(';')[0] }), ext: ext }); btn.textContent = label; btn.disabled = false; };
      rec.start(250); btn.disabled = true;
      (function loop(now) { if (!start) start = now; var el = now - start, t = Math.min(1, el / dur); tpl.draw(cv.getContext('2d'), s[0], s[1], t); btn.textContent = 'Making video ' + Math.round(Math.min(1, el / (dur + hold)) * 100) + '%'; if (el < dur + hold) requestAnimationFrame(loop); else rec.stop(); })(performance.now());
    });
  }

  /* ---------- UI ---------- */
  var STATE = {};
  function card(tpl) {
    var size = STATE[tpl.k] || tpl.sizes[0];
    return '<div class="kc" data-k="' + tpl.k + '"><div class="kprev ' + size + '">' + (tpl.slides ? '<div class="kslides">' + [0, 1, 2].map(function (i) { return '<canvas data-slide="' + i + '"></canvas>'; }).join('') + '</div><span class="kswipe">Swipe: 3 slides</span>' : '<canvas></canvas>') + (tpl.video ? '<span class="kbadge">Can be a video</span>' : '') + '</div>' +
      '<div class="kmeta"><b>' + tpl.name + '</b><div class="ksz">' + tpl.sizes.map(function (z) { return '<button type="button" data-size="' + z + '" class="' + (z === size ? 'on' : '') + '">' + SIZES[z][2] + '</button>'; }).join('') + '</div></div>' +
      '<div class="kbtns"><button type="button" class="cta" data-act="share">' + (tpl.slides ? 'Share 3 slides' : 'Share image') + '</button>' + (tpl.video ? '<button type="button" class="dsave" data-act="video">Make video</button>' : '') + '<button type="button" class="cpy" data-act="cap">Copy caption</button></div>' +
      '<p class="kcap">' + tpl.cap().replace(/[&<>]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]; }) + '</p><div class="kvid" hidden></div></div>';
  }
  function draw(el, tpl) {
    var size = STATE[tpl.k] || tpl.sizes[0];
    if (tpl.slides) el.querySelectorAll('canvas[data-slide]').forEach(function (cv) { paint(cv, tpl, size, 1, +cv.getAttribute('data-slide')); });
    else paint(el.querySelector('canvas'), tpl, size, 1);
  }
  function render(root) {
    root.innerHTML =
      '<div class="khow"><b>How to post in 60 seconds</b><div class="ktabs" role="tablist"><button type="button" class="on" data-how="phone">On my phone</button><button type="button" data-how="pc">On a computer</button></div>' +
      '<ol data-howp="phone"><li><b>Pick one below</b> and tap <b>Share image</b> (or <b>Make video</b>, then <b>Share</b>).</li><li>Your phone opens its share menu. Tap <b>Instagram</b>, <b>Facebook</b> or <b>LinkedIn</b>. Don\u2019t see it? Tap <b>Save Image</b>, then post it from that app like any photo.</li><li>We already copied the caption for you. In the post screen, <b>press and hold</b> the caption box and tap <b>Paste</b>.</li><li>Tap <b>Share</b>. Done. Text Marcus a screenshot and he\u2019ll cheer you on.</li></ol>' +
      '<ol data-howp="pc" hidden><li>Easiest: <b>scan this with your phone camera</b> to open your kit there, then follow the phone steps.</li><li>Or click <b>Share image</b> here. It saves to your Downloads folder and copies the caption.</li><li>On LinkedIn or Facebook, start a post, click the photo icon, pick the file from Downloads, paste the caption (Ctrl+V or Cmd+V), and post.</li></ol><div class="kqr" data-howp="pc" hidden id="kqr"></div></div>' +
      '<div class="kniche"><span>Who are you posting for?</span>' + NICHES.map(function (n) { return '<button type="button" data-niche="' + n[0] + '" class="' + (n[0] === NICHE ? 'on' : '') + '">' + n[1] + '</button>'; }).join('') + '</div>' +
      '<div class="kgrid">' + T.map(card).join('') + '</div>';
    T.forEach(function (tpl) { draw(root.querySelector('[data-k="' + tpl.k + '"]'), tpl); });
    var q = document.getElementById('kqr'); if (q && window.QRCode) new QRCode(q, { text: location.href.split('#')[0] + '#kit', width: 120, height: 120, colorDark: INK, colorLight: '#ffffff' });
  }
  function bind(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-how')) { var w = b.getAttribute('data-how'); root.querySelectorAll('[data-how]').forEach(function (x) { x.classList.toggle('on', x === b); }); root.querySelectorAll('[data-howp]').forEach(function (p) { p.hidden = p.getAttribute('data-howp') !== w; }); return; }
      if (b.hasAttribute('data-niche')) { NICHE = b.getAttribute('data-niche'); render(root); return; }
      var cardEl = b.closest('.kc'); if (!cardEl) return; var tpl = T.filter(function (x) { return x.k === cardEl.getAttribute('data-k'); })[0];
      if (b.hasAttribute('data-size')) { STATE[tpl.k] = b.getAttribute('data-size'); var nc = document.createElement('div'); nc.innerHTML = card(tpl); cardEl.replaceWith(nc.firstChild); draw(root.querySelector('[data-k="' + tpl.k + '"]'), tpl); return; }
      var size = STATE[tpl.k] || tpl.sizes[0], act = b.getAttribute('data-act');
      if (act === 'cap') { copy(tpl.cap()); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy caption'; }, 1500); return; }
      if (act === 'share') {
        var cvs = tpl.slides ? [0, 1, 2].map(function (i) { var cv = document.createElement('canvas'); paint(cv, tpl, size, 1, i); return { cv: cv, i: i }; }) : [{ cv: cardEl.querySelector('canvas'), i: null }];
        Promise.all(cvs.map(function (x) { return toFile(x.cv, fname(tpl, size, 'png', x.i)); })).then(function (files) { share(files, tpl.cap()); });
        mark(); return;
      }
      if (act === 'video') {
        recordVideo(tpl, size, b).then(function (r) {
          var box = cardEl.querySelector('.kvid'); box.hidden = false;
          var url = URL.createObjectURL(r.file);
          box.innerHTML = '<video src="' + url + '" controls playsinline loop muted autoplay></video><div class="kbtns"><button type="button" class="cta" data-act="sharevid">Share video</button><button type="button" class="cpy" data-act="cap">Copy caption</button></div>' + (r.ext === 'webm' ? '<p class="kwarn">Heads up: this browser made a .webm video, which Instagram may not take. Make it on your phone instead (scan the code above).</p>' : '');
          box._file = r.file; mark();
        }).catch(function () {});
        return;
      }
      if (act === 'sharevid') { var f = cardEl.querySelector('.kvid')._file; if (f) share([f], tpl.cap()); }
    });
  }
  function mark() { try { var d = JSON.parse(localStorage.getItem('ob_checks') || '{}'); d.post = 1; localStorage.setItem('ob_checks', JSON.stringify(d)); } catch (e) {} if (window.OB) OB.track('click', { text: 'Marketing kit share', sec: 'kit' }); }

  window.OBKit = function (root, me) {
    var ph = String(me.phone || '').replace(/\D/g, '').slice(-10);
    D = { name: (me.profile && me.profile.preferred) || me.name || '', first: ((me.profile && me.profile.preferred) || me.name || '').split(' ')[0], phone: ph.length === 10 ? '(' + ph.slice(0, 3) + ') ' + ph.slice(3, 6) + '-' + ph.slice(6) : '',
      link: String(me.rep_link || '').replace(/^https?:\/\//, ''), title: (window.OBTerms ? OBTerms.clean(me.terms || {}).title : '') || 'Practice Growth Partner' };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { render(root); if (!root._b) { bind(root); root._b = 1; } });
  };
})();
