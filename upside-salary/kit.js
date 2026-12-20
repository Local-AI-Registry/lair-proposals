/* Marketing kit, two lanes:
   1) Local AI Registry: one message, many ways. Guaranteed.
   2) Lumis Cognition: facts and research (the real 2026 Wrapped reel plus data cards from it).
   Everything carries the rep's name and number. Share straight to Instagram (phone) or download.
   Videos are recorded in the browser, then opened in a viewer with Share and Save buttons. */
(function () {
  var BLUE = '#1F4FE0', INK = '#0B1A2E', CORAL = '#FF5A3C', PAPER = '#F4F1EA', MUTE = '#8C94A3', BODY = '#46526A', GREEN = '#2F9E6E', LINE = '#E3E7EE';
  var H = "'Hanken Grotesk', Arial, sans-serif", B = "'Bricolage Grotesque', Arial, sans-serif";
  var STORE = 'https://wuizvwjkxszawqvutceu.supabase.co/storage/v1/object/public/kit/';
  var WRAP = { mp4: STORE + 'lumis-wrapped-2026.mp4', cover: STORE + 'lumis-wrapped-2026-cover.jpg', ig: 'https://www.instagram.com/lumiscognition/reel/DhGT8gqBYUI/', page: 'lumiscognition.com/research/2026-wrapped' };
  var D = {}, NICHE = 'med spa', LANE = 'lair';
  var NICHES = [['med spa', 'Med spa'], ['dentist', 'Dentist'], ['plastic surgeon', 'Plastic surgeon'], ['dermatologist', 'Dermatologist'], ['chiropractor', 'Chiropractor'], ['restaurant', 'Restaurant']];
  var SIZES = { post: [1080, 1350, 'Feed post'], square: [1080, 1080, 'Square post'], story: [1080, 1920, 'Story or Reel'] };

  /* ---------- drawing helpers ---------- */
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
  var seg = function (t, a, b) { return ease((t - a) / (b - a)); };
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  /* Wrap words to a width, and never leave one word alone on the last line. */
  function lines(c, s, maxW) {
    var out = [];
    String(s).split('\n').forEach(function (para) {
      var cur = '', ls = [];
      para.split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { ls.push(cur); cur = w; } else cur = t; });
      if (cur) ls.push(cur);
      var n = ls.length;
      if (n > 1 && ls[n - 1].indexOf(' ') < 0) { var p = ls[n - 2].split(' '); if (p.length > 2) { var mv = p.pop(); var cand = mv + ' ' + ls[n - 1]; if (c.measureText(cand).width <= maxW) { ls[n - 2] = p.join(' '); ls[n - 1] = cand; } } }
      out = out.concat(ls);
    });
    return out;
  }
  function text(c, s, x, y, o) {
    o = o || {}; c.font = (o.w || 400) + ' ' + o.size + 'px ' + (o.f || H); c.fillStyle = o.col || INK; c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic';
    if (o.ls) c.letterSpacing = o.ls + 'px';
    var ls = lines(c, s, o.max || 900), lh = o.size * (o.lh || 1.1);
    c.globalAlpha = o.a == null ? 1 : Math.max(0, o.a);
    ls.forEach(function (l, i) { c.fillText(l, x, y + i * lh); });
    c.globalAlpha = 1; if (o.ls) c.letterSpacing = '0px';
    return y + (ls.length - 1) * lh;
  }
  /* Two-tone headline: gray lead-in, ink finish (the house style). Returns the baseline of the last line. */
  function head2(c, lead, fin, x, y, size, max, a, dark) {
    var o = { size: size, max: max, lh: 1.06, a: a };
    var y2 = lead ? text(c, lead, x, y, Object.assign({ col: dark ? '#9FB0CC' : MUTE }, o)) + size * 1.06 : y;
    return text(c, fin, x, y2, Object.assign({ col: dark ? '#fff' : INK }, o));
  }
  function laiEmblem(c, x, y, s, white) {
    c.save(); c.translate(x, y); c.scale(s / 84, s / 84); c.translate(-8, -10);
    c.fillStyle = white ? '#FFFFFF' : BLUE; c.fill(new Path2D('M50 10 L92 86 L64 86 L50 58 L36 86 L8 86 Z'));
    c.fillStyle = CORAL; c.fill(new Path2D('M50 10 L61 30 L39 30 Z')); c.restore();
  }
  function lumisEmblem(c, x, y, s, white) {
    c.save(); c.translate(x, y); c.scale(s / 76, s / 76); c.translate(-14, -10);
    c.fillStyle = white ? '#FFFFFF' : BLUE; c.fill(new Path2D('M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z'));
    c.fillStyle = white ? '#FFD27A' : CORAL; c.fill(new Path2D('M14 86 L14 66 L34 86 Z')); c.restore();
  }
  function logo(c, x, y, white, size, brand) {
    size = size || 34;
    if (brand === 'lumis') { lumisEmblem(c, x, y - size * 0.92, size, white); text(c, 'Lumis Cognition', x + size * 1.3, y, { size: size * 0.95, w: 700, f: B, col: white ? '#fff' : INK }); }
    else { laiEmblem(c, x, y - size * 0.92, size, white); text(c, 'Local AI Registry', x + size * 1.25, y, { size: size * 0.95, w: 700, f: B, col: white ? '#fff' : INK }); }
  }
  function eyebrow(c, s, x, y, col, a) { c.globalAlpha = a == null ? 1 : a; c.fillStyle = CORAL; c.beginPath(); c.arc(x + 9, y - 10, 9, 0, 7); c.fill(); c.globalAlpha = 1; text(c, s.toUpperCase(), x + 32, y, { size: 27, w: 700, f: B, col: col || BLUE, ls: 2, a: a }); }
  function check(c, x, y, r, col) { c.fillStyle = col || GREEN; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = r * 0.28; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r * 0.42, y + r * 0.02); c.lineTo(x - r * 0.1, y + r * 0.34); c.lineTo(x + r * 0.45, y - r * 0.3); c.stroke(); }
  function pill(c, s, x, y, o) { o = o || {}; var sz = o.size || 34; c.font = '700 ' + sz + 'px ' + H; var w = c.measureText(s).width + sz * 1.9, h = sz * 2; c.globalAlpha = o.a == null ? 1 : o.a; rr(c, x, y, w, h, h / 2); c.fillStyle = o.bg || BLUE; c.fill(); c.globalAlpha = 1; text(c, s, x + sz * 0.95, y + h * 0.66, { size: sz, w: 700, col: o.col || '#fff', a: o.a }); return w; }
  /* Footer: rep name, number, logo. Same on every LAIR piece. */
  function foot(c, W, Hh, a, dark, brand) {
    var y = Hh - (Hh > 1500 ? 300 : Hh > 1100 ? 230 : 200);
    c.globalAlpha = a == null ? 1 : a; c.fillStyle = dark ? 'rgba(255,255,255,.18)' : LINE; c.fillRect(90, y - 70, W - 180, 2); c.globalAlpha = 1;
    text(c, D.phone ? 'Text me ' + D.phone : 'Message me', 90, y, { size: 48, w: 700, f: B, col: dark ? '#fff' : INK, a: a });
    text(c, D.name + (D.title ? ' \u00b7 ' + D.title : ''), 90, y + 50, { size: 30, col: dark ? '#C9D2E0' : BODY, max: W - 180, a: a });
    if (D.ig) text(c, D.ig, W - 90, Hh - (Hh > 1500 ? 110 : 80), { size: 30, w: 700, col: dark ? '#fff' : BLUE, align: 'right', a: a });
    c.globalAlpha = a == null ? 1 : a; logo(c, 90, Hh - (Hh > 1500 ? 110 : 80), dark, 32, brand); c.globalAlpha = 1;
  }
  function bg(c, W, Hh, col) { c.fillStyle = col || '#fff'; c.fillRect(0, 0, W, Hh); }
  function practice() { return NICHE === 'restaurant' ? 'Your restaurant' : NICHE === 'dentist' || NICHE === 'chiropractor' ? 'Your office' : 'Your practice'; }
  function chatWin(c, x, y, w, h, label) {
    c.save(); c.shadowColor = 'rgba(11,26,46,.12)'; c.shadowBlur = 40; c.shadowOffsetY = 14; rr(c, x, y, w, h, 30); c.fillStyle = '#fff'; c.fill(); c.restore();
    rr(c, x, y, w, h, 30); c.strokeStyle = LINE; c.lineWidth = 2; c.stroke();
    ['#FF5F57', '#FEBC2E', '#28C840'].forEach(function (col, i) { c.fillStyle = col; c.beginPath(); c.arc(x + 38 + i * 26, y + 38, 8, 0, 7); c.fill(); });
    text(c, label || 'ChatGPT', x + w / 2, y + 47, { size: 26, w: 600, col: MUTE, align: 'center' });
    c.fillStyle = LINE; c.fillRect(x, y + 76, w, 2);
  }

  /* Captions follow how Instagram works now: no links (they aren't clickable in captions), a hook first line,
     a comment-a-keyword call to action (the rep DMs the link), and 3 to 5 specific hashtags (Instagram caps it at 5). */
  var TAGS = { 'med spa': '#medspa #aesthetics', 'dentist': '#dentist #dentalpractice', 'plastic surgeon': '#plasticsurgery #plasticsurgeon', 'dermatologist': '#dermatology #dermatologist', 'chiropractor': '#chiropractor #chiropractic', 'restaurant': '#restaurantowner #restaurants' };
  function lairCta() { return '\n\nComment GUARANTEED and I\u2019ll DM you a free check of what AI says about your business.\n\n#AIvisibility #ChatGPT #smallbusiness ' + (TAGS[NICHE] || '#localbusiness'); }
  function lumisCta() { return '\n\nComment WRAPPED and I\u2019ll DM you the free report.\n\n#consumerinsights #searchdata #marketingstrategy'; }

  /* ---------- LAIR templates, built from the brand foundation (localairegistry.com/brand/foundation) ----------
     Registry Blue carries the layout, Cormorant speaks the statements, Bricolage labels, Hanken reads.
     Coral marks exactly one thing per design. No emoji. Every one lands on "Guaranteed." */
  var C = "'Cormorant', Georgia, serif", TINT = '#E7EDFC';
  var ENG = ['ChatGPT', 'Gemini', 'Google AI', 'Perplexity'];
  function sparkle(c, x, y, r, col) { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.12, -r * 0.12, r, 0); c.quadraticCurveTo(r * 0.12, r * 0.12, 0, r); c.quadraticCurveTo(-r * 0.12, r * 0.12, -r, 0); c.quadraticCurveTo(-r * 0.12, -r * 0.12, 0, -r); c.closePath(); if (col) c.fillStyle = col; else { var g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#8E7CF3'); g.addColorStop(1, '#4F7BF7'); c.fillStyle = g; } c.fill(); c.restore(); }
  /* The AI-engine chip from the homepage hero: white pill, soft shadow, sparkle, engine name. */
  function chip(c, x, y, name, size, a) {
    c.font = '400 ' + size + 'px ' + H; var w = c.measureText(name).width + size * 1.9, h = size * 1.5;
    c.save(); c.globalAlpha = a == null ? 1 : a; c.shadowColor = 'rgba(11,26,46,.12)'; c.shadowBlur = size * 0.5; c.shadowOffsetY = size * 0.12; rr(c, x, y - h * 0.78, w, h, size * 0.3); c.fillStyle = '#fff'; c.fill(); c.restore();
    c.save(); c.globalAlpha = a == null ? 1 : a; rr(c, x, y - h * 0.78, w, h, size * 0.3); c.strokeStyle = LINE; c.lineWidth = 2; c.stroke();
    sparkle(c, x + size * 0.62, y - h * 0.78 + h / 2, size * 0.32); c.fillStyle = INK; c.textAlign = 'left'; c.fillText(name, x + size * 1.15, y); c.restore();
    return w;
  }
  function bluePill(c, x, y, label, size, a, white) {
    c.font = '600 ' + size + 'px ' + H; var tw = c.measureText(label).width, h = size * 2.3, w = tw + size * 1.6 + h * 0.8;
    c.save(); c.globalAlpha = a == null ? 1 : a; rr(c, x, y, w, h, h / 2); c.fillStyle = white ? '#fff' : BLUE; c.fill();
    c.fillStyle = white ? BLUE : '#fff'; c.textAlign = 'left'; c.fillText(label, x + size * 0.9, y + h * 0.64);
    var cx = x + w - h * 0.5, cy = y + h / 2; c.beginPath(); c.arc(cx, cy, h * 0.32, 0, 7); c.fillStyle = white ? TINT : 'rgba(255,255,255,.22)'; c.fill();
    c.strokeStyle = white ? BLUE : '#fff'; c.lineWidth = size * 0.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - h * 0.05, cy - h * 0.1); c.lineTo(cx + h * 0.06, cy); c.lineTo(cx - h * 0.05, cy + h * 0.1); c.stroke(); c.restore();
    return w;
  }
  function ticks(c, x, y, items, size, a, white) {
    var px = x; c.save(); c.globalAlpha = a == null ? 1 : a;
    items.forEach(function (it) { c.strokeStyle = white ? '#fff' : BLUE; c.lineWidth = size * 0.14; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(px, y - size * 0.32); c.lineTo(px + size * 0.28, y - size * 0.06); c.lineTo(px + size * 0.75, y - size * 0.62); c.stroke();
      c.font = '400 ' + size + 'px ' + H; c.fillStyle = white ? 'rgba(255,255,255,.86)' : BODY; c.fillText(it, px + size * 1.05, y); px += size * 1.05 + c.measureText(it).width + size * 1.2; });
    c.restore();
  }
  function lockup(c, x, y, size, white) { laiEmblem(c, x, y - size * 0.92, size, white); text(c, 'Local AI Registry', x + size * 1.25, y, { size: size * 0.95, w: 700, f: B, col: white ? '#fff' : INK }); }
  /* Rep sign-off used on every LAIR piece: name, title, then the blue "Text me" pill. */
  function signoff(c, W, Hh, a, dark) {
    var st = Hh > 1500, y = Hh - (st ? 330 : 250);
    text(c, D.name, 90, y, { size: 40, w: 700, f: B, col: dark ? '#fff' : INK, a: a });
    text(c, (D.title || '') + ', Local AI Registry', 90, y + 46, { size: 28, col: dark ? 'rgba(255,255,255,.75)' : BODY, a: a, max: W - 180 });
    bluePill(c, 90, y + 78, D.phone ? 'Text me ' + D.phone : 'Message me', 30, a, dark);
    if (D.ig) text(c, D.ig, W - 90, y + 132, { size: 28, w: 600, col: dark ? 'rgba(255,255,255,.75)' : MUTE, align: 'right', a: a });
  }
  function engineAt(t) { return ENG[Math.min(ENG.length - 1, Math.floor(t * ENG.length * 1.05))]; }

  var LAIR = [
    { k: 'hero', name: 'Get named by AI', video: 8, sizes: ['post', 'square', 'story'],
      cap: function () { return 'When people nearby ask AI where to go, my team makes sure it names your business. Guaranteed.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, '#fff'); var st = Hh > 1500, sq = Hh <= 1080, cy = st ? 720 : sq ? 300 : 470, fs = sq ? 96 : 104;
        // badge
        var ba = seg(t, 0, 0.12); c.save(); c.globalAlpha = ba; c.font = '400 28px ' + H; var bt = 'For local businesses', bw = c.measureText(bt).width + 110; rr(c, (W - bw) / 2, cy - 200, bw, 60, 30); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = LINE; c.lineWidth = 2; c.stroke();
        c.beginPath(); c.arc((W - bw) / 2 + 36, cy - 170, 16, 0, 7); c.fillStyle = BLUE; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.beginPath(); c.moveTo((W - bw) / 2 + 29, cy - 170); c.lineTo((W - bw) / 2 + 34, cy - 165); c.lineTo((W - bw) / 2 + 43, cy - 176); c.stroke();
        c.fillStyle = BODY; c.textAlign = 'left'; c.fillText(bt, (W - bw) / 2 + 66, cy - 160); c.restore();
        // headline: Get named by [chip]
        var ha = seg(t, 0.06, 0.2); c.font = '400 ' + fs + 'px ' + H; var gw = c.measureText('Get named by ').width, eng = t >= 1 ? 'ChatGPT' : engineAt(t);
        c.font = '400 ' + (fs * 0.82) + 'px ' + H; var cw = c.measureText('Perplexity').width + fs * 0.82 * 1.9, total = gw + cw;
        if (total > W - 150) { var k = (W - 150) / total; fs *= k; gw *= k; cw *= k; total = gw + cw; }
        c.font = '400 ' + (fs * 0.82) + 'px ' + H; cw = c.measureText(eng).width + fs * 0.82 * 1.9; var x0 = (W - (gw + cw)) / 2;
        text(c, 'Get named by', x0, cy, { size: fs, col: INK, a: ha }); chip(c, x0 + gw, cy - fs * 0.04, eng, fs * 0.82, ha);
        text(c, 'Guaranteed.', W / 2, cy + fs * 1.18, { size: fs, col: BLUE, align: 'center', a: seg(t, 0.28, 0.42) });
        text(c, 'When people nearby ask AI where to go, my team makes sure it names your business.', W / 2, cy + fs * 1.18 + 100, { size: sq ? 32 : 36, col: BODY, align: 'center', max: W - 240, lh: 1.4, a: seg(t, 0.4, 0.55) });
        var pa = seg(t, 0.55, 0.7); c.font = '600 34px ' + H; var pl = D.phone ? 'Text me ' + D.phone : 'Message me', pw = c.measureText(pl).width + 34 * 1.6 + 34 * 2.3 * 0.8;
        bluePill(c, (W - pw) / 2, cy + fs * 1.18 + (sq ? 230 : 270), pl, 34, pa);
        var tz = sq ? 28 : 32; c.font = '400 ' + tz + 'px ' + H; var tk = ['HIPAA compliant', 'Exclusive to you'], tw = tk.reduce(function (s2, i) { return s2 + tz * 2.25 + c.measureText(i).width; }, 0) - tz * 1.2;
        ticks(c, (W - tw) / 2, cy + fs * 1.18 + (sq ? 350 : 420), tk, tz, seg(t, 0.65, 0.78));
        var fa = seg(t, 0.75, 0.9); c.globalAlpha = fa; lockup(c, 90, Hh - (st ? 120 : 80), 30); c.globalAlpha = 1;
        text(c, D.name + (D.ig ? '  ' + D.ig : ''), W - 90, Hh - (st ? 120 : 80), { size: 28, col: MUTE, align: 'right', a: fa });
      } },
    { k: 'statement', name: 'Be the name AI says', video: 6, sizes: ['square', 'post', 'story'],
      cap: function () { return 'Be the name AI says.\n\nWhen someone asks ChatGPT or Google AI who to see, there\u2019s one answer. My team makes sure it\u2019s you. Guaranteed.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, BLUE); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 260 : 150;
        c.globalAlpha = seg(t, 0, 0.12); laiEmblem(c, 90, top - 40, 64, true); c.globalAlpha = 1;
        var y = st ? 820 : sq ? 470 : 600, fs = sq ? 150 : 168, a = seg(t, 0.08, 0.32);
        text(c, 'Be the name', 86, y, { size: fs, f: C, w: 500, col: '#fff', a: a, lh: 0.98 });
        text(c, 'AI says', 86, y + fs * 0.98, { size: fs, f: C, w: 500, col: '#fff', a: seg(t, 0.18, 0.42), lh: 0.98 });
        c.font = '500 ' + fs + 'px ' + C; var dw = c.measureText('AI says').width; c.globalAlpha = seg(t, 0.4, 0.5); c.fillStyle = CORAL; c.beginPath(); c.arc(86 + dw + fs * 0.1, y + fs * 0.98 - fs * 0.07, fs * 0.075, 0, 7); c.fill(); c.globalAlpha = 1;
        text(c, 'Guaranteed.', 90, y + fs * 0.98 + (sq ? 110 : 140), { size: sq ? 52 : 60, col: '#fff', w: 400, a: seg(t, 0.5, 0.64) });
        signoff(c, W, Hh, seg(t, 0.68, 0.84), true);
      } },
    { k: 'answer', name: 'The answer card', video: 8, sizes: ['post', 'story', 'square'],
      cap: function () { return 'Ask AI for the best ' + NICHE + ' near you. It gives one name back. My team makes sure it\u2019s yours. Guaranteed.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, PAPER); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 250 : 150;
        eyebrow(c, 'The idea, in one exchange', 90, top, BLUE, seg(t, 0, 0.12));
        var q = '\u201cbest ' + NICHE + ' near me?\u201d', n = Math.round(q.length * seg(t, 0.06, 0.3)), qy = top + (sq ? 130 : 170);
        text(c, q.slice(0, n), 90, qy, { size: sq ? 66 : 76, f: C, w: 500, col: INK, max: W - 180 });
        var ca = seg(t, 0.36, 0.5), cyy = qy + (sq ? 70 : 100), ch = sq ? 300 : 360;
        c.save(); c.globalAlpha = ca; c.translate(0, (1 - ca) * 40); c.shadowColor = 'rgba(11,26,46,.10)'; c.shadowBlur = 40; c.shadowOffsetY = 14; rr(c, 90, cyy, W - 180, ch, 30); c.fillStyle = '#fff'; c.fill(); c.restore();
        c.save(); c.globalAlpha = ca; c.translate(0, (1 - ca) * 40);
        text(c, practice(), 140, cyy + 100, { size: 52, w: 700, f: B, col: INK });
        c.font = '700 24px ' + B; c.letterSpacing = '2px'; var rw2 = c.measureText('RECOMMENDED').width + 44; c.letterSpacing = '0px'; rr(c, W - 140 - rw2, cyy + 58, rw2, 52, 26); c.fillStyle = CORAL; c.fill();
        text(c, 'RECOMMENDED', W - 140 - rw2 + 22, cyy + 93, { size: 24, w: 700, f: B, col: '#fff', ls: 2 });
        var kx = 140; ['5-star reviews', 'open Saturdays', 'near you'].forEach(function (k2) { c.font = '500 28px ' + H; var kw = c.measureText(k2).width + 44; rr(c, kx, cyy + 150, kw, 56, 28); c.fillStyle = TINT; c.fill(); c.fillStyle = BLUE; c.fillText(k2, kx + 22, cyy + 188); kx += kw + 12; });
        if (!sq) { c.fillStyle = CORAL; c.beginPath(); c.arc(150, cyy + 290, 8, 0, 7); c.fill(); text(c, 'Named by ChatGPT, Gemini and Google AI', 172, cyy + 300, { size: 28, col: BODY }); }
        c.restore();
        var sTop = Hh - (st ? 330 : 250) - 40, gsz = sq ? 64 : 80, hy = Math.min(cyy + ch + (sq ? 100 : 150), sTop - gsz * 1.15 - 30);
        if (sq) { ch = Math.min(ch, hy - gsz - 40 - cyy); }
        text(c, 'Make it your name.', 90, hy, { size: gsz, f: C, w: 500, col: INK, a: seg(t, 0.55, 0.7) });
        text(c, 'Guaranteed.', 90, hy + gsz * 1.1, { size: gsz, col: BLUE, a: seg(t, 0.62, 0.76) });
        signoff(c, W, Hh, seg(t, 0.76, 0.9));
      } },
    { k: 'ink', name: 'Be the answer', video: 6, sizes: ['square', 'post', 'story'],
      cap: function () { return 'People don\u2019t scroll ten links anymore. They trust the one name AI gives back. If it isn\u2019t yours, you\u2019re invisible. My team makes it yours. Guaranteed.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, INK); var st = Hh > 1500, sq = Hh <= 1080, y = st ? 760 : sq ? 420 : 540, fs = sq ? 120 : 136;
        c.globalAlpha = seg(t, 0, 0.12); laiEmblem(c, 90, (st ? 260 : 150) - 40, 56, true); c.globalAlpha = 1;
        text(c, 'They trust', 90, y, { size: fs, w: 800, f: B, col: '#fff', a: seg(t, 0.06, 0.25), lh: 1, ls: -3 });
        text(c, 'the one name', 90, y + fs, { size: fs, w: 800, f: B, col: '#fff', a: seg(t, 0.14, 0.33), lh: 1, ls: -3 });
        c.font = '800 ' + fs + 'px ' + B; c.letterSpacing = '-3px'; var w1 = c.measureText('AI ').width; c.letterSpacing = '0px';
        text(c, 'AI', 90, y + fs * 2, { size: fs, w: 800, f: B, col: '#fff', a: seg(t, 0.22, 0.41), ls: -3 });
        text(c, 'says', 90 + w1, y + fs * 2, { size: fs, w: 800, f: B, col: '#8FA8F5', a: seg(t, 0.26, 0.45), ls: -3 });
        c.font = '800 ' + fs + 'px ' + B; c.letterSpacing = '-3px'; var w2 = c.measureText('says').width; c.letterSpacing = '0px';
        c.globalAlpha = seg(t, 0.44, 0.52); c.fillStyle = CORAL; c.beginPath(); c.arc(90 + w1 + w2 + fs * 0.12, y + fs * 2 - fs * 0.08, fs * 0.08, 0, 7); c.fill(); c.globalAlpha = 1;
        text(c, 'Make it yours. Guaranteed.', 90, y + fs * 2 + (sq ? 100 : 130), { size: sq ? 44 : 52, col: 'rgba(255,255,255,.85)', a: seg(t, 0.52, 0.66) });
        signoff(c, W, Hh, seg(t, 0.7, 0.86), true);
      } },
    { k: 'vs', name: 'Effort vs result', video: 7, sizes: ['post', 'story', 'square'],
      cap: function () { return 'Most agencies sell effort. Reports, hours, \u201cwe\u2019re working on it.\u201d We sell the result: AI names your business. Guaranteed.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, '#fff'); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 250 : 150;
        eyebrow(c, 'Know the difference', 90, top, BLUE, seg(t, 0, 0.1));
        text(c, 'Effort isn\u2019t a result.', 90, top + (sq ? 110 : 130), { size: sq ? 76 : 88, f: C, w: 500, col: INK, a: seg(t, 0.04, 0.2), max: W - 180 });
        var y = top + (sq ? 180 : 230), cw = (W - 180 - 24) / 2, bh = sq ? 380 : st ? 640 : 500;
        [['Other agencies', ['Hours logged', 'Monthly reports', '\u201cWe\u2019re working on it\u201d'], '#F4F5F7', MUTE], ['Local AI Registry', ['Named by ChatGPT', 'Named by Gemini', 'Guaranteed.'], TINT, BLUE]].forEach(function (r, ri) {
          var a = seg(t, ri ? 0.38 : 0.14, ri ? 0.52 : 0.28), x = 90 + ri * (cw + 24);
          c.globalAlpha = a; rr(c, x, y, cw, bh, 26); c.fillStyle = r[2]; c.fill(); c.globalAlpha = 1;
          text(c, r[0].toUpperCase(), x + 34, y + 64, { size: 24, w: 700, f: B, col: r[3], ls: 2, a: a, max: cw - 60 });
          r[1].forEach(function (it, i) {
            var ia = seg(t, (ri ? 0.48 : 0.22) + i * 0.06, (ri ? 0.58 : 0.32) + i * 0.06), iy = y + (sq ? 150 : st ? 220 : 180) + i * (sq ? 76 : st ? 140 : 104), last = ri && i === 2;
            if (ri) { c.globalAlpha = ia; c.strokeStyle = BLUE; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 36, iy - 14); c.lineTo(x + 46, iy - 4); c.lineTo(x + 64, iy - 26); c.stroke(); c.globalAlpha = 1; }
            else { c.globalAlpha = ia; c.strokeStyle = '#B9C0CB'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 38, iy - 26); c.lineTo(x + 60, iy - 4); c.moveTo(x + 60, iy - 26); c.lineTo(x + 38, iy - 4); c.stroke(); c.globalAlpha = 1; }
            text(c, it, x + 84, iy, { size: last ? (sq ? 40 : 46) : (sq ? 30 : 34), w: last ? 600 : 400, col: ri ? (last ? BLUE : INK) : MUTE, a: ia, max: cw - 110 });
          });
        });
        signoff(c, W, Hh, seg(t, 0.74, 0.88));
      } },
    { k: 'receipt', name: 'The record', video: 7, sizes: ['post', 'story', 'square'],
      cap: function () { return 'Every AI. One team. ChatGPT, Gemini, Google AI, Perplexity and Claude. You shouldn\u2019t need five agencies to show up in all of them. Guaranteed.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, PAPER); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 250 : 150;
        eyebrow(c, 'On the record', 90, top, BLUE, seg(t, 0, 0.1));
        text(c, 'Every AI. One team.', 90, top + (sq ? 110 : 130), { size: sq ? 76 : 88, f: C, w: 500, col: INK, a: seg(t, 0.04, 0.2), max: W - 180 });
        var items = ['ChatGPT', 'Gemini', 'Google AI', 'Perplexity', 'Claude'], ih = sq ? 64 : st ? 96 : 78, ry = top + (sq ? 180 : 230), rh = 90 + items.length * ih + 110, p = seg(t, 0.14, 0.3);
        c.save(); c.globalAlpha = p; c.translate(0, (1 - p) * 40); c.shadowColor = 'rgba(11,26,46,.10)'; c.shadowBlur = 40; c.shadowOffsetY = 14; rr(c, 90, ry, W - 180, rh, 26); c.fillStyle = '#fff'; c.fill(); c.restore();
        c.save(); c.translate(0, (1 - p) * 40);
        text(c, 'Your business', 130, ry + 70, { size: 34, w: 700, f: B, col: INK, a: p });
        items.forEach(function (it, i) {
          var a = seg(t, 0.3 + i * 0.07, 0.38 + i * 0.07), y = ry + 90 + i * ih;
          c.globalAlpha = a; c.setLineDash([8, 8]); c.strokeStyle = '#E4DCCB'; c.lineWidth = 2; c.beginPath(); c.moveTo(130, y); c.lineTo(W - 130, y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
          text(c, it, 130, y + ih * 0.62, { size: sq ? 32 : 36, col: INK, a: a });
          text(c, 'Named', W - 130, y + ih * 0.62, { size: sq ? 30 : 34, w: 600, col: BLUE, align: 'right', a: a });
        });
        var ty = ry + 90 + items.length * ih, ta = seg(t, 0.68, 0.8);
        c.globalAlpha = ta; rr(c, 90, ty, W - 180, rh - (ty - ry), 0); c.fillStyle = PAPER; c.fillRect(92, ty + 2, W - 184, rh - (ty - ry) - 4); c.globalAlpha = 1;
        text(c, 'Total', 130, ty + 70, { size: 36, col: INK, a: ta });
        text(c, 'Guaranteed.', W - 130, ty + 70, { size: 48, w: 600, col: BLUE, align: 'right', a: ta });
        c.restore();
        signoff(c, W, Hh, seg(t, 0.8, 0.92));
      } },
    { k: 'meet', name: 'Meet me', video: 6, sizes: ['square', 'post', 'story'],
      cap: function () { return 'Some news: I\u2019m now a ' + (D.title || 'Practice Growth Partner') + ' with @localairegistry. We get local businesses named when people ask AI who to see. Guaranteed. Know an owner who should hear this? Send them my way.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, BLUE); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 260 : 150;
        c.globalAlpha = seg(t, 0, 0.12); lockup(c, 90, top, 40, true); c.globalAlpha = 1;
        var y = st ? 760 : sq ? 400 : 520, fs = sq ? 130 : 150;
        text(c, 'Hi, I\u2019m ' + (D.first || 'your rep') + '.', 86, y, { size: fs, f: C, w: 500, col: '#fff', a: seg(t, 0.06, 0.28), max: W - 170 });
        text(c, 'I get local businesses named by AI.', 90, y + (sq ? 110 : 140), { size: sq ? 46 : 54, col: 'rgba(255,255,255,.85)', a: seg(t, 0.3, 0.46), max: W - 180 });
        text(c, 'Guaranteed.', 90, y + (sq ? 180 : 220), { size: sq ? 46 : 54, w: 600, col: '#fff', a: seg(t, 0.42, 0.56) });
        signoff(c, W, Hh, seg(t, 0.66, 0.82), true);
      } },
    { k: 'poll', name: 'Story poll', video: 5, sizes: ['story'],
      cap: function () { return 'Business owners: has ChatGPT ever recommended you? Vote in my story.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, PAPER);
        eyebrow(c, 'Quick poll', 90, 330, BLUE, seg(t, 0, 0.15));
        text(c, 'Has AI ever recommended your business?', 90, 480, { size: 104, f: C, w: 500, col: INK, max: W - 180, lh: 1.02, a: seg(t, 0.08, 0.3) });
        var p = seg(t, 0.4, 0.6); c.globalAlpha = p; rr(c, 140, 1060, W - 280, 220, 30); c.fillStyle = '#fff'; c.fill(); c.setLineDash([14, 12]); c.strokeStyle = '#C9C0AE'; c.lineWidth = 4; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        text(c, 'Add the Poll sticker here', W / 2, 1185, { size: 34, col: MUTE, align: 'center', a: p });
        signoff(c, W, Hh, seg(t, 0.6, 0.8));
      } }
  ];

  /* ---------- Lumis templates: facts from the 2026 Wrapped report ---------- */
  var FACTS = [
    { k: 'f-sweater', label: 'Ugly sweater week', num: '10.4\u00d7', lead: '\u201cUgly sweater\u201d searches', fin: 'in their big week.', note: 'Timing is the plan. Every search has a busy week, and it comes back every year.', bg: CORAL, dark: true },
    { k: 'f-cerulean', label: 'The cerulean week', num: '+58%', lead: '\u201cCerulean\u201d searches', fin: 'the week Prada 2 opened.', note: 'A 2006 movie speech still sells a color. Prada searches jumped 183% that week.', bg: BLUE, dark: true },
    { k: 'f-kbeauty', label: 'K-pop is K-beauty', num: '0.85', lead: 'K-pop states and K-beauty states:', fin: 'almost the same map.', note: '1.0 would be identical. Tested against luck, like a drug trial.', bg: PAPER, dark: false },
    { k: 'f-filler', label: 'Lip filler vs pillow face', num: '74,000', lead: 'Lip filler searches a month.', fin: '\u201cPillow face\u201d fell 90%.', note: 'Headlines chase scare words. People search for what they want.', bg: '#fff', dark: false },
    { k: 'f-ai', label: 'AI answers first', num: '3 of 4', lead: 'Local searches we checked', fin: 'showed AI before any link.', note: 'AI answers first now. Being the answer is the new page one.', bg: INK, dark: true }
  ];
  var LUMIS = FACTS.map(function (f) {
    return { k: f.k, name: f.label, video: 6, sizes: ['post', 'story', 'square'], brand: 'lumis',
      cap: function () { return f.num + ' ' + (f.lead + ' ' + f.fin).replace(/\s+/g, ' ') + '\n\n' + f.note + '\n\nFrom @lumiscognition\u2019s free 2026 Wrapped report.' + lumisCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, f.bg); var st = Hh > 1500, sq = Hh <= 1080, dk = f.dark, top = st ? 230 : 140;
        c.globalAlpha = seg(t, 0, 0.12); logo(c, 90, top, dk, 36, 'lumis'); c.globalAlpha = 1;
        text(c, 'LUMIS RESEARCH \u00b7 2026 WRAPPED', 90, top + 90, { size: 26, w: 700, f: B, col: dk ? (f.bg === CORAL ? '#fff' : '#FFD27A') : CORAL, ls: 2, a: seg(t, 0.05, 0.15) });
        var ny = top + (sq ? 330 : st ? 560 : 420), ns = sq ? 220 : st ? 300 : 260;
        c.save(); var pa = seg(t, 0.12, 0.35); c.globalAlpha = pa; c.translate(0, (1 - pa) * 40);
        c.font = '800 ' + ns + 'px ' + B; c.letterSpacing = '-6px'; c.fillStyle = dk ? '#fff' : (f.bg === '#fff' ? BLUE : INK); c.textAlign = 'left'; c.fillText(f.num, 80, ny); c.letterSpacing = '0px'; c.restore();
        var hy = head2(c, f.lead, f.fin, 90, ny + (sq ? 100 : 140), sq ? 56 : 68, W - 180, seg(t, 0.35, 0.55), dk);
        text(c, f.note, 90, hy + (sq ? 70 : 110), { size: sq ? 30 : 36, col: dk ? 'rgba(255,255,255,.82)' : BODY, max: W - 180, lh: 1.3, a: seg(t, 0.55, 0.7) });
        var by = Hh - (st ? 170 : 110), ba = seg(t, 0.72, 0.86);
        text(c, 'Free report: ' + WRAP.page, 90, by, { size: 30, w: 700, col: dk ? '#fff' : INK, a: ba, max: W - 180 });
        text(c, 'Shared by ' + D.name + (D.phone ? ' \u00b7 ' + D.phone : ''), 90, by + 46, { size: 28, col: dk ? 'rgba(255,255,255,.75)' : BODY, a: ba, max: W - 180 });
      } };
  });

  /* ---------- render, export ---------- */
  function all() { return LAIR.concat(LUMIS); }
  function paint(cv, tpl, size, t) { var s = SIZES[size]; cv.width = s[0]; cv.height = s[1]; tpl.draw(cv.getContext('2d'), s[0], s[1], t); }
  function fname(tpl, size, ext) { return (tpl.brand === 'lumis' ? 'Lumis ' : 'Local AI Registry ') + tpl.name.replace(/[^A-Za-z0-9 ]/g, '').trim() + ' ' + SIZES[size][2].replace(/[^A-Za-z ]/g, '') + '.' + ext; }
  function toFile(cv, name) { return new Promise(function (res) { cv.toBlob(function (b) { res(new File([b], name, { type: 'image/png' })); }, 'image/png'); }); }
  function copy(s) { try { navigator.clipboard.writeText(s); } catch (e) {} }
  function toast(msg) { var el = document.getElementById('ktoast'); if (!el) { el = document.createElement('div'); el.id = 'ktoast'; el.className = 'ktoast'; document.body.appendChild(el); } el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 3200); }
  function save(files) { files.forEach(function (f, i) { setTimeout(function () { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 8000); }, i * 400); }); }
  function share(files, cap) {
    copy(cap);
    if (navigator.canShare && navigator.canShare({ files: files })) return navigator.share({ files: files }).then(function () { toast('Caption copied. Paste it in your post.'); }).catch(function () {});
    save(files); toast('Saved to your Downloads. Caption copied, paste it in your post.');
  }
  function recordVideo(tpl, size, btn) {
    var s = SIZES[size], cv = document.createElement('canvas'); cv.width = s[0]; cv.height = s[1];
    var types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'], mime = '';
    for (var i = 0; i < types.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported(types[i])) { mime = types[i]; break; }
    if (!mime || !cv.captureStream) { toast('Videos need a newer browser. Try on your phone.'); return Promise.reject(); }
    var stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6e6 }), chunks = [];
    rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    var dur = tpl.video * 1000, hold = 1500, start = 0, label = btn.textContent;
    return new Promise(function (res, rej) {
      rec.onstop = function () { btn.textContent = label; btn.disabled = false; var ext = mime.indexOf('mp4') > -1 ? 'mp4' : 'webm'; if (!chunks.length) { toast('That didn\u2019t record. Try again, and keep this tab open while it runs.'); return rej(); } res({ file: new File(chunks, fname(tpl, size, ext), { type: mime.split(';')[0] }), ext: ext }); };
      rec.start(250); btn.disabled = true;
      (function loop(now) { if (!start) start = now; var el = now - start, t = Math.min(1, el / dur); tpl.draw(cv.getContext('2d'), s[0], s[1], t); btn.textContent = 'Making video ' + Math.round(Math.min(1, el / (dur + hold)) * 100) + '%'; if (el < dur + hold) requestAnimationFrame(loop); else rec.stop(); })(performance.now());
    });
  }
  /* A finished video opens in a viewer with big Share and Save buttons (a fresh tap is needed to share on phones). */
  function viewer(file, ext, cap, title, brand) {
    var url = URL.createObjectURL(file), m = document.createElement('div'); m.className = 'kmodal';
    m.innerHTML = '<div class="kmbox" role="dialog" aria-label="Your video"><button type="button" class="kmx" aria-label="Close">&times;</button><b>Your video is ready </b><span class="kmsub">' + esc(title) + '</span><video src="' + url + '" controls playsinline loop muted autoplay></video>' +
      '<div class="kbtns"><button type="button" class="cta" data-v="share">Share video</button><button type="button" class="dsave" data-v="save">Save video</button></div>' +
      '<p class="kmtip">On Instagram, pick <b>Reel</b> or <b>Story</b>, then paste the caption. We copied it for you.</p>' + (ext === 'webm' ? '<p class="kwarn">This browser made a .webm video, which Instagram may not take. Make it on your phone instead.</p>' : '') + '</div>';
    document.body.appendChild(m); document.body.classList.add('kmodal-on');
    var close = function () { m.remove(); document.body.classList.remove('kmodal-on'); setTimeout(function () { URL.revokeObjectURL(url); }, 2000); };
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.closest('.kmx')) return close();
      var b = e.target.closest('[data-v]'); if (!b) return;
      if (b.getAttribute('data-v') === 'share') share([file], cap);
      else { copy(cap); save([file]); toast('Saved. Caption copied too.'); }
      mark(brand);
    });
  }

  /* ---------- UI ---------- */
  var STATE = {};
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function wrapCap() { return 'America told its search bar everything. @lumiscognition kept the receipts.\n\n2026 Wrapped: a year of searches, tested like a drug trial. Which one surprised you?' + lumisCta(); }
  function feature() {
    return '<div class="kfeat"><div class="kfphone"><video src="' + WRAP.mp4 + '" poster="' + WRAP.cover + '" muted playsinline loop preload="metadata" controls></video></div>' +
      '<div class="kftext"><span class="eye">Repost this first</span><h3><span class="g">Lumis 2026</span> Wrapped.</h3>' +
      '<p class="kfsub">A year of America\u2019s searches, tested like a drug trial. It\u2019s the post people share most, and it shows you work with a real research team.</p>' +
      '<ol class="kfsteps"><li><span><b>Tap Share the reel.</b> Pick Instagram, then Reel or Story.</span></li><li><span><b>Paste the caption.</b> We already copied it for you.</span></li><li><span><b>Tag @lumiscognition</b> as a collaborator so it shows on our page too.</span></li></ol>' +
      '<div class="kfbtns"><button type="button" class="cta" data-act="wshare">' + OBIcon('share') + 'Share the reel</button><a class="dsave" href="' + WRAP.ig + '" target="_blank" rel="noopener">Open on Instagram</a><button type="button" class="klink" data-act="wcap">Copy caption</button></div></div></div>';
  }
  function card(tpl) {
    var size = STATE[tpl.k] || tpl.sizes[0];
    return '<div class="kc" data-k="' + tpl.k + '"><div class="kprev ' + size + '"><canvas></canvas></div>' +
      '<div class="kmeta"><b>' + esc(tpl.name) + '</b>' + (tpl.sizes.length > 1 ? '<div class="ksz" role="group" aria-label="Size">' + tpl.sizes.map(function (z) { return '<button type="button" data-size="' + z + '" class="' + (z === size ? 'on' : '') + '">' + { post: 'Post', square: 'Square', story: 'Story' }[z] + '</button>'; }).join('') + '</div>' : '<span class="kszone">Story</span>') + '</div>' +
      '<div class="kbtns"><button type="button" class="cta" data-act="share">' + OBIcon('share') + 'Share</button>' + (tpl.video ? '<button type="button" class="dsave" data-act="video">' + OBIcon('play') + 'Make it a video</button>' : '') + '</div>' +
      '<div class="kfoot"><button type="button" class="klink" data-act="cap">Copy caption</button><details class="kcapd"><summary>Read caption</summary><p class="kcap">' + esc(tpl.cap()).replace(/\n/g, '<br>') + '</p></details></div></div>';
  }
  function draw(el, tpl) { paint(el.querySelector('canvas'), tpl, STATE[tpl.k] || tpl.sizes[0], 1); }
  function render(root) {
    var lane = LANE === 'lumis' ? LUMIS : LAIR;
    var f = document.getElementById('kfeat'); if (f && !f._done) { f.innerHTML = feature(); f._done = 1; bindFeat(f); prefetchWrap(); }
    root.innerHTML =
      '<div class="kmini"><div><i>1</i><span><b>Pick a post</b><em>Your name and number are already on it.</em></span></div><div><i>2</i><span><b>Tap Share</b><em>Choose Instagram, LinkedIn or Facebook. The caption is copied for you.</em></span></div><div><i>3</i><span><b>Paste and post</b><em>Press and hold the caption box, then Paste.</em></span></div></div>' +
      '<p class="kpc">On a computer? Share saves the image to Downloads. Or <button type="button" class="klink" data-act="qr">open this on your phone</button>.</p><div class="kqr" id="kqr" hidden></div>' +
      '<div class="kbar"><div class="kseg" role="tablist"><button type="button" data-lane="lair" class="' + (LANE === 'lair' ? 'on' : '') + '">Local AI Registry</button><button type="button" data-lane="lumis" class="' + (LANE === 'lumis' ? 'on' : '') + '">Lumis Cognition</button></div>' +
      (LANE === 'lair' ? '<label class="knich">Posting for<select data-nsel>' + NICHES.map(function (n) { return '<option value="' + n[0] + '"' + (n[0] === NICHE ? ' selected' : '') + '>' + n[1] + '</option>'; }).join('') + '</select></label>' : '') + '</div>' +
      '<p class="klead">' + (LANE === 'lair' ? 'For business owners. One message, shown eight ways: Guaranteed.' : 'For brand and marketing leaders. Real numbers from the Lumis research team.') + '</p>' +
      '<div class="kgrid">' + lane.map(card).join('') + '</div>';
    lane.forEach(function (tpl) { draw(root.querySelector('[data-k="' + tpl.k + '"]'), tpl); });
  }
  function bindFeat(f) {
    f.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return; var act = b.getAttribute('data-act');
      if (act === 'wcap') { copy(wrapCap()); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy caption'; }, 1500); }
      if (act === 'wshare') { if (WRAPFILE) { share([WRAPFILE], wrapCap()); mark('lumis'); } else { toast('Getting the reel ready. Tap again in a few seconds.'); prefetchWrap(); } }
    });
  }
  var WRAPFILE = null;
  function prefetchWrap() { if (WRAPFILE) return; fetch(WRAP.mp4).then(function (r) { return r.blob(); }).then(function (b) { WRAPFILE = new File([b], 'Lumis 2026 Wrapped.mp4', { type: 'video/mp4' }); }).catch(function () {}); }
  function bind(root) {
    root.addEventListener('change', function (e) { if (e.target.hasAttribute('data-nsel')) { NICHE = e.target.value; render(root); } });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-lane')) { LANE = b.getAttribute('data-lane'); render(root); return; }
      if (b.hasAttribute('data-how')) { var w = b.getAttribute('data-how'); root.querySelectorAll('[data-how]').forEach(function (x) { x.classList.toggle('on', x === b); }); root.querySelectorAll('[data-howp]').forEach(function (p) { p.hidden = p.getAttribute('data-howp') !== w; }); return; }
      if (b.getAttribute('data-act') === 'qr') { var q = document.getElementById('kqr'); q.hidden = !q.hidden; if (!q.hasChildNodes() && window.QRCode) new QRCode(q, { text: location.href.split('#')[0] + '#kit', width: 132, height: 132, colorDark: INK, colorLight: '#ffffff' }); return; }
      var cardEl = b.closest('.kc'); if (!cardEl) return; var k = cardEl.getAttribute('data-k'), act = b.getAttribute('data-act');
      if (k === 'wrapped') {
        if (act === 'cap') { copy(wrapCap()); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy caption'; }, 1500); return; }
        if (act === 'wshare') { if (WRAPFILE) { share([WRAPFILE], wrapCap()); mark('lumis'); } else { toast('Getting the reel ready. Tap again in a few seconds.'); prefetchWrap(); } }
        return;
      }
      var tpl = all().filter(function (x) { return x.k === k; })[0]; if (!tpl) return;
      if (b.hasAttribute('data-size')) { STATE[tpl.k] = b.getAttribute('data-size'); var nc = document.createElement('div'); nc.innerHTML = card(tpl); cardEl.replaceWith(nc.firstChild); draw(root.querySelector('[data-k="' + tpl.k + '"]'), tpl); return; }
      var size = STATE[tpl.k] || tpl.sizes[0];
      if (act === 'cap') { copy(tpl.cap()); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy caption'; }, 1500); return; }
      if (act === 'share') { toFile(cardEl.querySelector('canvas'), fname(tpl, size, 'png')).then(function (f) { share([f], tpl.cap()); }); mark(tpl.brand || 'lair'); return; }
      if (act === 'video') { recordVideo(tpl, size, b).then(function (r) { viewer(r.file, r.ext, tpl.cap(), tpl.name + ' \u00b7 ' + SIZES[size][2], tpl.brand || 'lair'); }).catch(function () {}); }
    });
  }
  function mark(brand) { try { var d = JSON.parse(localStorage.getItem('ob_checks') || '{}'); d[brand === 'lumis' ? 'lumispost' : 'post'] = 1; localStorage.setItem('ob_checks', JSON.stringify(d)); } catch (e) {} if (window.OB) OB.track('click', { text: 'Marketing kit share (' + brand + ')', sec: 'kit' }); if (window.OBXP) OBXP(); }

  window.OBKit = function (root, me) {
    var ph = String(me.phone || '').replace(/\D/g, '').slice(-10), nm = (me.profile && me.profile.preferred) || me.name || '';
    D = { name: nm, first: nm.split(' ')[0], phone: ph.length === 10 ? '(' + ph.slice(0, 3) + ') ' + ph.slice(3, 6) + '-' + ph.slice(6) : '',
      link: String(me.rep_link || '').replace(/^https?:\/\//, ''), ig: me.profile && me.profile.instagram ? '@' + String(me.profile.instagram).replace(/^@/, '') : '', title: (window.OBTerms ? OBTerms.clean(me.terms || {}).title : '') || 'Practice Growth Partner' };
    (document.fonts ? Promise.all(["500 80px Cormorant", "400 80px 'Hanken Grotesk'", "600 80px 'Hanken Grotesk'", "700 80px 'Bricolage Grotesque'", "800 80px 'Bricolage Grotesque'"].map(function (f) { return document.fonts.load(f).catch(function () {}); })) : Promise.resolve()).then(function () { render(root); if (!root._b) { bind(root); root._b = 1; } });
  };
})();
