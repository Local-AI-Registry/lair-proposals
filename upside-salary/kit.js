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
  function lairCta() { return '\n\n\ud83d\udc47 Comment GUARANTEED and I\u2019ll DM you a free check of what AI says about your business.\n\n#AIvisibility #ChatGPT #smallbusiness ' + (TAGS[NICHE] || '#localbusiness'); }
  function lumisCta() { return '\n\n\ud83d\udc47 Comment WRAPPED and I\u2019ll DM you the free report.\n\n#consumerinsights #searchdata #marketingstrategy'; }

  /* ---------- LAIR templates: Guaranteed, many ways ---------- */
  var LAIR = [
    { k: 'answer', name: 'The AI answer', video: 7, sizes: ['post', 'story', 'square'],
      cap: function () { return 'Ask ChatGPT for the best ' + NICHE + ' near you. \ud83d\udc40\n\nDoes it name you, or the place down the street? I get businesses named by AI. Guaranteed.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, '#fff'); var sq = Hh <= 1080, st = Hh > 1500, top = st ? 230 : 140;
        eyebrow(c, 'Ask ChatGPT', 90, top, BLUE, seg(t, 0, 0.1));
        var wy = top + 50, wh = sq ? 430 : st ? 720 : 560; chatWin(c, 90, wy, W - 180, wh);
        var q = 'Best ' + NICHE + ' near me?', n = Math.round(q.length * seg(t, 0.05, 0.3));
        c.font = '400 40px ' + H; var qw = c.measureText(q).width + 64; rr(c, W - 130 - qw, wy + 110, qw, 76, 38); c.fillStyle = BLUE; c.fill();
        text(c, q.slice(0, n), W - 130 - qw + 32, wy + 160, { size: 40, col: '#fff' });
        var a = seg(t, 0.32, 0.44), ry = wy + 250;
        text(c, 'Here\u2019s who I\u2019d go to:', 130, ry, { size: 34, col: BODY, a: a });
        var rows = sq ? 2 : 3, gap = sq ? 78 : st ? 120 : 92;
        for (var i = 0; i < rows; i++) {
          var ra = seg(t, 0.4 + i * 0.06, 0.5 + i * 0.06), yy = ry + 50 + i * gap;
          if (i === 0) { c.globalAlpha = ra; rr(c, 120, yy, W - 240, gap - 16, 18); c.fillStyle = '#EEF3FF'; c.fill(); c.globalAlpha = 1; text(c, '1', 150, yy + gap * 0.52, { size: 34, w: 700, col: BLUE, a: ra }); text(c, practice(), 200, yy + gap * 0.52, { size: 38, w: 700, col: INK, a: ra }); if (ra > 0.9) check(c, W - 170, yy + gap * 0.38, 22); }
          else { c.globalAlpha = ra * 0.9; text(c, String(i + 1), 150, yy + gap * 0.52, { size: 34, w: 700, col: '#C9CED6', a: ra }); c.globalAlpha = ra; rr(c, 200, yy + gap * 0.3, (W - 420) * (i === 1 ? 0.7 : 0.55), 26, 13); c.fillStyle = '#E8EBF0'; c.fill(); c.globalAlpha = 1; }
        }
        var hy = wy + wh + (sq ? 100 : st ? 190 : 130);
        head2(c, 'Named by AI.', 'Guaranteed.', 90, hy, sq ? 84 : 100, W - 180, seg(t, 0.62, 0.76));
        foot(c, W, Hh, seg(t, 0.78, 0.9));
      } },
    { k: 'vs', name: 'Them vs us', video: 7, sizes: ['post', 'story', 'square'],
      cap: function () { return 'Other agencies sell effort. We guarantee the result. \u2705\n\nWhen people ask AI who to see, your business is the answer. Guaranteed.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, '#fff'); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 230 : 140;
        eyebrow(c, 'Know the difference', 90, top, BLUE, seg(t, 0, 0.1));
        var cw = W - 180, rows = [['Other agencies', ['Effort', 'Monthly reports', 'Fingers crossed'], '#F4F5F7', MUTE], ['Local AI Registry', ['Named by AI', 'One team, every AI', 'Guaranteed.'], '#EEF3FF', BLUE]];
        var y = top + 50, bh = sq ? 330 : st ? 560 : 430;
        rows.forEach(function (r, ri) {
          var a = seg(t, ri ? 0.4 : 0.08, ri ? 0.55 : 0.22), x = 90, yy = y + ri * (bh + 30);
          c.globalAlpha = a; rr(c, x, yy, cw, bh, 28); c.fillStyle = r[2]; c.fill(); c.globalAlpha = 1;
          text(c, r[0].toUpperCase(), x + 40, yy + 66, { size: 27, w: 700, f: B, col: r[3], ls: 2, a: a });
          r[1].forEach(function (it, i) {
            var ia = seg(t, (ri ? 0.5 : 0.18) + i * 0.06, (ri ? 0.6 : 0.28) + i * 0.06), iy = yy + (sq ? 140 : st ? 190 : 160) + i * (sq ? 66 : st ? 120 : 86), last = ri && i === 2;
            if (ri) { if (ia > 0.5) check(c, x + 62, iy - 14, 20, last ? CORAL : GREEN); }
            else { c.globalAlpha = ia; c.strokeStyle = '#B9C0CB'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 48, iy - 26); c.lineTo(x + 76, iy - 2); c.moveTo(x + 76, iy - 26); c.lineTo(x + 48, iy - 2); c.stroke(); c.globalAlpha = 1; }
            text(c, it, x + 106, iy, { size: last ? (sq ? 52 : 60) : (sq ? 40 : 46), w: last ? 700 : 400, col: ri ? (last ? CORAL : INK) : MUTE, a: ia });
          });
        });
        foot(c, W, Hh, seg(t, 0.78, 0.9));
      } },
    { k: 'wall', name: 'Guaranteed. Guaranteed.', video: 6, sizes: ['post', 'story', 'square'],
      cap: function () { return 'Guaranteed. Guaranteed. Guaranteed. \u2705\n\nMost agencies sell effort. We guarantee the result: when people ask ChatGPT, Gemini or Google AI who to see, it names you.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, PAPER); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 230 : 140;
        eyebrow(c, 'When people ask AI who to see', 90, top, BLUE, seg(t, 0, 0.12));
        var n = sq ? 5 : st ? 9 : 7, size = sq ? 104 : 116, lh = size * 1.02, y0 = top + 40 + size;
        for (var i = 0; i < n; i++) {
          var a = seg(t, 0.05 + i * 0.06, 0.14 + i * 0.06), last = i === n - 1;
          text(c, 'Guaranteed.', 90, y0 + i * lh, { size: size, col: last ? INK : ['#C3C8D1', '#B3B9C4', '#A3AAB7'][i % 3], a: a, lh: 1 });
          if (last && a > 0.5) { c.font = '400 ' + size + 'px ' + H; var w = c.measureText('Guaranteed.').width * seg(t, 0.6, 0.72); c.fillStyle = CORAL; c.fillRect(90, y0 + i * lh + 22, w, 10); }
        }
        foot(c, W, Hh, seg(t, 0.72, 0.86));
      } },
    { k: 'receipt', name: 'The receipt', video: 7, sizes: ['post', 'story', 'square'],
      cap: function () { return 'Every AI. One team. Guaranteed. \ud83e\uddfe\n\nChatGPT, Gemini, Google AI, Perplexity, Claude. You shouldn\u2019t need five agencies to show up in all of them.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, '#fff'); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 230 : 140;
        eyebrow(c, 'Your AI visibility receipt', 90, top, BLUE, seg(t, 0, 0.1));
        var hy = head2(c, 'Every AI.', 'One team.', 90, top + (sq ? 100 : 120), sq ? 76 : 92, W - 180, seg(t, 0.04, 0.18));
        var rw = sq ? 620 : 700, rx = (W - rw) / 2, ry = hy + (sq ? 50 : 80), items = ['ChatGPT', 'Gemini', 'Google AI', 'Perplexity', 'Claude'], ih = sq ? 54 : st ? 84 : 66, rh = 120 + items.length * ih + 150;
        var p = seg(t, 0.15, 0.3); c.save(); c.translate(0, (1 - p) * 60); c.globalAlpha = p;
        c.shadowColor = 'rgba(11,26,46,.12)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = '#FBFAF7'; c.beginPath(); c.moveTo(rx, ry);
        for (var z = 0; z <= 20; z++) c.lineTo(rx + rw * z / 20, ry + (z % 2 ? 14 : 0)); c.lineTo(rx + rw, ry + rh); for (z = 20; z >= 0; z--) c.lineTo(rx + rw * z / 20, ry + rh - (z % 2 ? 14 : 0)); c.closePath(); c.fill(); c.restore();
        c.globalAlpha = 1;
        text(c, 'LOCAL AI REGISTRY', W / 2, ry + 80, { size: 26, w: 700, f: B, col: INK, align: 'center', ls: 3, a: p });
        items.forEach(function (it, i) {
          var a = seg(t, 0.3 + i * 0.07, 0.38 + i * 0.07), y = ry + 140 + i * ih;
          text(c, it, rx + 50, y, { size: sq ? 32 : 36, col: INK, a: a });
          text(c, 'Named', rx + rw - 100, y, { size: sq ? 30 : 34, col: GREEN, w: 700, align: 'right', a: a });
          if (a > 0.6) check(c, rx + rw - 64, y - 11, 15);
        });
        var ty = ry + 140 + items.length * ih + 10, ta = seg(t, 0.7, 0.8);
        c.globalAlpha = ta; c.setLineDash([10, 10]); c.strokeStyle = '#C9CED6'; c.lineWidth = 2; c.beginPath(); c.moveTo(rx + 40, ty - 30); c.lineTo(rx + rw - 40, ty - 30); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        text(c, 'TOTAL', rx + 50, ty + 30, { size: 34, w: 700, f: B, col: INK, a: ta });
        text(c, 'Guaranteed.', rx + rw - 50, ty + 30, { size: 44, w: 700, col: CORAL, align: 'right', a: ta });
        foot(c, W, Hh, seg(t, 0.8, 0.92));
      } },
    { k: 'stamp', name: 'The stamp', video: 6, sizes: ['square', 'post', 'story'],
      cap: function () { return 'Your business, named by AI. Guaranteed. \u2705\n\nNo \u201cwe\u2019ll try.\u201d No vanity reports. Just the result.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, PAPER); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 330 : sq ? 160 : 200;
        eyebrow(c, 'Local AI Registry', 90, top, BLUE, seg(t, 0, 0.12));
        var hy = head2(c, practice() + ',', 'named by AI.', 90, top + 130, sq ? 96 : 112, W - 180, seg(t, 0.05, 0.25));
        var s = seg(t, 0.4, 0.52), sc = 1 + (1 - s) * 1.4, cy = hy + (sq ? 170 : 240);
        if (s > 0) {
          c.save(); c.globalAlpha = s; c.translate(W / 2, cy); c.rotate(-0.07); c.scale(sc, sc);
          var fs = sq ? 104 : 120; c.font = '700 ' + fs + 'px ' + B; var tw = c.measureText('GUARANTEED').width, bw = tw + 90, bh = fs * 1.6;
          rr(c, -bw / 2, -bh / 2, bw, bh, 24); c.strokeStyle = CORAL; c.lineWidth = 12; c.stroke(); rr(c, -bw / 2 + 18, -bh / 2 + 18, bw - 36, bh - 36, 14); c.lineWidth = 4; c.stroke();
          c.fillStyle = CORAL; c.textAlign = 'center'; c.fillText('GUARANTEED', 0, fs * 0.36); c.restore();
        }
        foot(c, W, Hh, seg(t, 0.7, 0.85));
      } },
    { k: 'before', name: 'Before and after', video: 8, sizes: ['post', 'story'],
      cap: function () { return 'Same question. Different answer. \ud83d\udc40\n\nBefore: AI doesn\u2019t mention you. After: you\u2019re the answer. Guaranteed.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, '#fff'); var st = Hh > 1500, top = st ? 230 : 140, q = 'Best ' + NICHE + ' near me?';
        eyebrow(c, 'Same question. Different answer.', 90, top, BLUE, seg(t, 0, 0.1));
        var cw = (W - 180 - 30) / 2, cy = top + 60, ch = st ? 820 : 640;
        [0, 1].forEach(function (side) {
          var x = 90 + side * (cw + 30), a = seg(t, side ? 0.4 : 0.08, side ? 0.55 : 0.22);
          c.globalAlpha = a; rr(c, x, cy, cw, ch, 28); c.fillStyle = side ? '#EEF3FF' : '#F4F5F7'; c.fill(); c.globalAlpha = 1;
          text(c, side ? 'AFTER' : 'BEFORE', x + 34, cy + 64, { size: 26, w: 700, f: B, col: side ? BLUE : MUTE, ls: 2, a: a });
          text(c, q, x + 34, cy + 130, { size: 32, col: INK, max: cw - 68, a: a });
          for (var i = 0; i < 3; i++) {
            var yy = cy + (st ? 300 : 260) + i * (st ? 130 : 100), ra = seg(t, (side ? 0.5 : 0.18) + i * 0.05, (side ? 0.6 : 0.28) + i * 0.05);
            if (side && i === 0) { text(c, '1. ' + practice(), x + 34, yy, { size: 32, w: 700, col: INK, a: ra, max: cw - 110 }); if (ra > 0.8) check(c, x + cw - 50, yy - 11, 18); }
            else { c.globalAlpha = ra; rr(c, x + 34, yy - 22, (cw - 120) * (0.8 - i * 0.12), 22, 11); c.fillStyle = side ? '#D6E0FA' : '#E2E5EA'; c.fill(); c.globalAlpha = 1; }
          }
          if (!side) text(c, 'You: not mentioned', x + 34, cy + ch - 50, { size: 28, w: 700, col: '#B42318', a: seg(t, 0.3, 0.4), max: cw - 68 });
          else text(c, 'You: the answer', x + 34, cy + ch - 50, { size: 28, w: 700, col: GREEN, a: seg(t, 0.62, 0.72), max: cw - 68 });
        });
        head2(c, null, 'Guaranteed.', 90, cy + ch + (st ? 170 : 120), st ? 110 : 96, W - 180, seg(t, 0.72, 0.84));
        foot(c, W, Hh, seg(t, 0.82, 0.92));
      } },
    { k: 'meet', name: 'Meet me', video: 6, sizes: ['square', 'post', 'story'],
      cap: function () { return 'Some news \ud83c\udf89 I\u2019m now a ' + (D.title || 'Practice Growth Partner') + ' with @localairegistry.\n\nWe get local businesses named when people ask AI who to see. Guaranteed. Know an owner who should hear this? Send them my way.' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, '#fff'); var st = Hh > 1500, sq = Hh <= 1080, top = st ? 300 : sq ? 150 : 200;
        eyebrow(c, 'Now with Local AI Registry', 90, top, BLUE, seg(t, 0, 0.12));
        var y = text(c, 'Hi, I\u2019m ' + (D.first || 'your rep') + '.', 90, top + 130, { size: sq ? 96 : 112, col: INK, a: seg(t, 0.05, 0.25), max: W - 180 });
        y = head2(c, 'I get businesses named by AI.', 'Guaranteed.', 90, y + (sq ? 120 : 170), sq ? 64 : 76, W - 180, seg(t, 0.3, 0.5));
        var px = 90; ['ChatGPT', 'Gemini', 'Google AI', 'Perplexity'].forEach(function (n, i) { var w = pill(c, n, px, y + 50, { size: 26, bg: '#EEF3FF', col: BLUE, a: seg(t, 0.5 + i * 0.05, 0.6 + i * 0.05) }); px += w + 14; });
        foot(c, W, Hh, seg(t, 0.72, 0.86));
      } },
    { k: 'poll', name: 'Story poll', video: 5, sizes: ['story'],
      cap: function () { return 'Business owners: has ChatGPT ever recommended you? Vote in my story \ud83d\udc46' + lairCta(); },
      draw: function (c, W, Hh, t) {
        bg(c, W, Hh, PAPER);
        eyebrow(c, 'Quick poll', 90, 330, BLUE, seg(t, 0, 0.15));
        head2(c, 'Has ChatGPT ever', 'recommended your business?', 90, 470, 96, W - 180, seg(t, 0.1, 0.35));
        var p = seg(t, 0.4, 0.6); c.globalAlpha = p; rr(c, 140, 1080, W - 280, 220, 30); c.fillStyle = '#fff'; c.fill(); c.setLineDash([14, 12]); c.strokeStyle = '#B9C2D0'; c.lineWidth = 4; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        text(c, 'Put the Poll sticker here', W / 2, 1205, { size: 36, col: MUTE, align: 'center', a: p });
        foot(c, W, Hh, seg(t, 0.6, 0.8));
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
      cap: function () { return f.num + ' ' + (f.lead + ' ' + f.fin).replace(/\s+/g, ' ') + ' \ud83e\udd2f\n\n' + f.note + '\n\nFrom @lumiscognition\u2019s free 2026 Wrapped report.' + lumisCta(); },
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
    m.innerHTML = '<div class="kmbox" role="dialog" aria-label="Your video"><button type="button" class="kmx" aria-label="Close">&times;</button><b>Your video is ready \ud83c\udf89</b><span class="kmsub">' + esc(title) + '</span><video src="' + url + '" controls playsinline loop muted autoplay></video>' +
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
  function card(tpl) {
    var size = STATE[tpl.k] || tpl.sizes[0];
    return '<div class="kc" data-k="' + tpl.k + '"><div class="kprev ' + size + '"><canvas></canvas>' + (tpl.video ? '<span class="kbadge">Can be a video</span>' : '') + '</div>' +
      '<div class="kmeta"><b>' + esc(tpl.name) + '</b><div class="ksz">' + tpl.sizes.map(function (z) { return '<button type="button" data-size="' + z + '" class="' + (z === size ? 'on' : '') + '">' + SIZES[z][2] + '</button>'; }).join('') + '</div></div>' +
      '<div class="kbtns"><button type="button" class="cta" data-act="share">Share image</button>' + (tpl.video ? '<button type="button" class="dsave" data-act="video">Make video</button>' : '') + '<button type="button" class="cpy" data-act="cap">Copy caption</button></div>' +
      '<details class="kcapd"><summary>See caption</summary><p class="kcap">' + esc(tpl.cap()).replace(/\n/g, '<br>') + '</p></details></div>';
  }
  function wrapCap() { return 'America told its search bar everything. @lumiscognition kept the receipts. \ud83e\uddfe\n\n2026 Wrapped: a year of searches, tested like a drug trial. Which one surprised you?' + lumisCta(); }
  function wrappedCard() {
    return '<div class="kc kwrap" data-k="wrapped"><div class="kprev story"><video src="' + WRAP.mp4 + '" poster="' + WRAP.cover + '" muted playsinline loop preload="none" controls></video><span class="kbadge lum">The real Lumis reel</span></div>' +
      '<div class="kmeta"><b>Lumis 2026 Wrapped</b><span class="kmsub">The one to repost. 44 seconds.</span></div>' +
      '<div class="kbtns"><button type="button" class="cta" data-act="wshare">Share reel</button><a class="dsave" href="' + WRAP.ig + '" target="_blank" rel="noopener">Open on Instagram</a><button type="button" class="cpy" data-act="cap">Copy caption</button></div>' +
      '<p class="kmtip">Easiest: tap <b>Open on Instagram</b>, tap the paper plane, then <b>Add to story</b>.</p>' +
      '<details class="kcapd"><summary>See caption</summary><p class="kcap">' + esc(wrapCap()).replace(/\n/g, '<br>') + '</p></details></div>';
  }
  function draw(el, tpl) { paint(el.querySelector('canvas'), tpl, STATE[tpl.k] || tpl.sizes[0], 1); }
  function render(root) {
    var lane = LANE === 'lumis' ? LUMIS : LAIR;
    root.innerHTML =
      '<div class="klanes" role="tablist"><button type="button" data-lane="lair" class="' + (LANE === 'lair' ? 'on' : '') + '"><span class="kli">\u2705</span><span><b>Local AI Registry</b><em>For business owners. Guaranteed, shown 8 ways.</em></span></button>' +
      '<button type="button" data-lane="lumis" class="' + (LANE === 'lumis' ? 'on' : '') + '"><span class="kli">\ud83d\udcca</span><span><b>Lumis Cognition</b><em>For brand and marketing leaders. Real research.</em></span></button></div>' +
      '<details class="khow"><summary><b>\ud83d\udcf2 How to post in 60 seconds</b><span>Never posted for work before? Start here.</span></summary><div class="ktabs" role="tablist"><button type="button" class="on" data-how="phone">On my phone</button><button type="button" data-how="pc">On a computer</button></div>' +
      '<ol data-howp="phone"><li><b>Pick one below</b> and tap <b>Share image</b>. Want motion? Tap <b>Make video</b>, wait about 10 seconds, then tap <b>Share video</b>.</li><li>Your phone opens its share menu. Tap <b>Instagram</b>, <b>Facebook</b> or <b>LinkedIn</b>. Don\u2019t see it? Tap <b>Save</b>, then post it from that app like any photo.</li><li>We already copied the caption. In the post screen, <b>press and hold</b> the caption box and tap <b>Paste</b>.</li><li>Tap <b>Share</b>. Done. Text Marcus a screenshot and he\u2019ll cheer you on.</li></ol>' +
      '<ol data-howp="pc" hidden><li>Easiest: <b>scan this with your phone camera</b> to open your kit there, then follow the phone steps.</li><li>Or click <b>Share image</b> here. It saves to your Downloads folder and copies the caption.</li><li>On LinkedIn or Facebook, start a post, click the photo icon, pick the file from Downloads, paste the caption (Ctrl+V or Cmd+V), and post.</li></ol><div class="kqr" data-howp="pc" hidden id="kqr"></div></details>' +
      (LANE === 'lair' ? '<div class="kniche"><span>Who are you posting for?</span>' + NICHES.map(function (n) { return '<button type="button" data-niche="' + n[0] + '" class="' + (n[0] === NICHE ? 'on' : '') + '">' + n[1] + '</button>'; }).join('') + '</div>' : '<p class="klead">Repost the Wrapped reel first. It\u2019s the one people share. Then post one fact a week.</p>') +
      '<div class="kgrid">' + (LANE === 'lumis' ? wrappedCard() : '') + lane.map(card).join('') + '</div>';
    lane.forEach(function (tpl) { draw(root.querySelector('[data-k="' + tpl.k + '"]'), tpl); });
    var q = document.getElementById('kqr'); if (q && window.QRCode) new QRCode(q, { text: location.href.split('#')[0] + '#kit', width: 120, height: 120, colorDark: INK, colorLight: '#ffffff' });
    if (LANE === 'lumis') prefetchWrap();
  }
  var WRAPFILE = null;
  function prefetchWrap() { if (WRAPFILE) return; fetch(WRAP.mp4).then(function (r) { return r.blob(); }).then(function (b) { WRAPFILE = new File([b], 'Lumis 2026 Wrapped.mp4', { type: 'video/mp4' }); }).catch(function () {}); }
  function bind(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-lane')) { LANE = b.getAttribute('data-lane'); render(root); return; }
      if (b.hasAttribute('data-how')) { var w = b.getAttribute('data-how'); root.querySelectorAll('[data-how]').forEach(function (x) { x.classList.toggle('on', x === b); }); root.querySelectorAll('[data-howp]').forEach(function (p) { p.hidden = p.getAttribute('data-howp') !== w; }); return; }
      if (b.hasAttribute('data-niche')) { NICHE = b.getAttribute('data-niche'); render(root); return; }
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
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { render(root); if (!root._b) { bind(root); root._b = 1; } });
  };
})();
