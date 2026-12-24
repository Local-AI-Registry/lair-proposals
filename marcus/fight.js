/* The arcade fight: plays right after the jump. Drag to move, tap the sword to swing.
   The pay button is an island in the middle: everyone runs around it. About 10 seconds of fair fight, then the crowd wins.
   Skip and Pay are on screen the whole time.
    The rivals are characters. A real visitor is tagged LIVE (only when live.js is connected). */
window.Fight = (() => {
  const FAIR = 10; // seconds before the crowd pours in
  // Little people, drawn as pixels. Letters are colors.
  const MAN = ['...hhhh...', '..hhhhhh..', '..hssssh..', '..sesses..', '..ssssss..', '...rrrr...', '..bbrrbb..', '.bbbbbbbb.', '.sbbbbbbs.', '.s.bbbb.s.', '...kkkk...', '..kk..kk..', '..oo..oo..'];
  const FOE = ['..HHHHHH..', '.HHHHHHHH.', '..ssssss..', '..xesexs..', '..ssssss..', '...AAAA...', '..AAwwAA..', '.sAwwwwAs.', '.s.wwww.s.', '...wwww...', '...kkkk...', '..kk..kk..', '..oo..oo..'];
  const DOG = ['.d.....d..', '.dd...dd..', '.ddddddd..', '.gwggwgd..', '.ddddddd.d', '..rrrrrddd', '..dwwddddd', '..dd..dd..'];
  const GLY = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '111101101101111', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010' };
  // Made-up rivals, the kind every local owner knows. Never real people or visitors.
  const NAMES = ['BIG BOB', 'CHAIN CHAD', 'COPY CAL', 'CHEAP CHET', 'SLY SAL', 'LOUD LOU', 'PUSHY PAT', 'FAST FAYE', 'NEW GUS', 'NOSY NED'];
  const C = { h: '#4a2c1a', s: '#f0b48a', e: '#0b1a2e', r: '#ff5a3c', b: '#3f7bff', k: '#c9a86a', o: '#6b4226', w: '#fff', d: '#6f7e99', g: '#dff6ff', x: '#0b1a2e' };
  const COATS = [['#ffd23f', '#e0457b'], ['#7cf0a8', '#1f8a5c'], ['#ff9f43', '#7a3cff'], ['#ff7ab8', '#c2255c'], ['#9be7ff', '#0b7285'], ['#f4f1ea', '#c92a2a']];
  const paint = (rows, map) => { const c = document.createElement('canvas'); c.width = 10; c.height = rows.length; const x = c.getContext('2d'); rows.forEach((r, j) => [...r].forEach((k, i) => { if (k !== '.') { x.fillStyle = map[k] || C[k]; x.fillRect(i, j, 1, 1); } })); return c; };
  let art;
  const make = () => art ||= { man: paint(MAN, {}), dog: paint(DOG, {}), foes: COATS.map(([H, A]) => paint(FOE, { H, A })), live: paint(MAN, { b: '#19b6c9', r: '#ffd23f', h: '#0b1a2e' }), hurt: paint(MAN, Object.fromEntries('hsrbko'.split('').map(k => [k, '#fff']))) };
  const word = (x, t, px, py, c) => { x.fillStyle = 'rgba(5,14,30,.8)'; x.fillRect(px - 1, py - 1, t.length * 4 + 1, 7); x.fillStyle = c; [...t].forEach((ch, n) => [...(GLY[ch] || '')].forEach((b, i) => { if (b === '1') x.fillRect(px + n * 4 + i % 3, py + (i / 3 | 0), 1, 1); })); };

  const SWORD = `<svg viewBox="0 0 420 116" aria-hidden="true"><defs><linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".47" stop-color="#cfe4f7"/><stop offset=".5" stop-color="#7f9dbd"/><stop offset="1" stop-color="#e8f4ff"/></linearGradient><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe89a"/><stop offset=".5" stop-color="#f2a81d"/><stop offset="1" stop-color="#a85f06"/></linearGradient></defs>
<g stroke="#0B1A2E" stroke-width="4" stroke-linejoin="round"><path d="M112 31L352 37 412 58 352 79 112 85Z" fill="url(#st)"/><path d="M120 51H330l22 7-22 7H120Z" fill="#19B6C9" stroke-width="2.500"/><path d="M34 47H98V69H34Z" fill="#8a3b1c"/><path d="M46 47l8 22M62 47l8 22M78 47l8 22" stroke-width="3.500" fill="none"/><circle cx="24" cy="58" r="16" fill="url(#gd)"/><circle cx="24" cy="58" r="6.500" fill="#FF5A3C" stroke-width="3"/><path d="M92 20q14-14 28-12l3 100q-16 2-31-12 9-38 0-76Z" fill="url(#gd)"/><circle cx="108" cy="58" r="9" fill="#FF5A3C" stroke-width="3"/></g><path d="M130 39L350 44" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/><path class="gl" d="M190 8l5 11 11 5-11 5-5 11-5-11-11-5 11-5zM318 84l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#fff"/></svg>`;

  function play(root, { price, terms, audio, skip, wallet }) {
    return new Promise(fin => {
      make(); const el = document.createElement('div'); el.className = 'fight';
      el.innerHTML = `<div class="ring0"><canvas aria-hidden="true"></canvas><div class="hud"><b class="hp" role="img" aria-label="Your health"><i></i></b><span class="kd">0 down</span></div><p class="ban" aria-live="polite" hidden></p><b class="tag" hidden></b>
<div class="card"><h2>Fight for your spot!</h2><p class="who"></p><label class="nm">Your name<input maxlength="10" autocomplete="given-name" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Type it here"></label><ul><li><b>Move</b><span class="mv"></span></li><li><b>Swing</b><span class="sg"></span></li></ul><button class="start">Start fighting</button></div></div>
<i class="rays" aria-hidden="true"></i><div class="deck"><button class="sword" aria-label="Swing your sword">${SWORD}</button><p class="save">Tap here to win!</p><div class="slot"><button class="win">Pay ${price} to win</button><div class="gw" hidden></div></div><p class="tm">${terms}</p><p class="more2 off"><button class="again">Fight again</button><button class="out">Back to checkout</button></p></div>`;
      const $ = s => el.querySelector(s), cv = $('canvas'), x = cv.getContext('2d'), ring = $('.ring0'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
      $('.mv').textContent = fine ? 'Mouse or arrow keys' : 'Drag your thumb'; $('.sg').textContent = fine ? 'Click or press space' : 'Tap anywhere';
      root.append(el);
      const live = window.Live?.on ? Live : null, who = () => { const n = live?.count() || 0; $('.who').textContent = n ? `${n} real ${n === 1 ? 'person is' : 'people are'} at checkout right now.` : 'In real life, your rivals want this spot too.'; }; who();
      let W, H, k, stars = [], raf, prev = 0, mode = 'card', t = 0, hp, kills, foes, bits, me, pup, cool, arc, safe, next, beam = 0, shake = 0, said = 0, sent = 0, over = false, tapped = 0, named = 0, isle = null, tag = 'YOU';
      const size = () => { const r = ring.getBoundingClientRect(); k = Math.max(2, Math.min(6, Math.round(Math.min(r.width, r.height * 1.1) / 118 * 2) / 2)); const w = Math.max(60, Math.round(r.width / k)), h = Math.max(60, Math.round(r.height / k)); if (me) { me.x *= w / W; me.y *= h / H; me.tx = me.x; me.ty = me.y; } W = cv.width = w; H = cv.height = h; stars = Array.from({ length: 46 }, (_, i) => [Math.random() * W, Math.random() * H, i % 3]); };
      const reset = () => { t = kills = said = cool = arc = safe = 0; hp = 100; next = .3; foes = []; bits = []; me = { x: W / 2, y: H * .84, f: 1 }; me.tx = me.x; me.ty = me.y; pup = { x: me.x - 14, y: me.y + 6, c: 0 }; for (let i = 0; i < 5; i++) spawn(); $('.kd').textContent = '0 down'; $('.hp i').style.width = '100%'; };
      const beep = (f, d, type = 'square', to = f) => { if (audio?.ctx.state !== 'running') return; const c = audio.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, c.currentTime); o.frequency.exponentialRampToValueAtTime(to, c.currentTime + d); g.gain.setValueAtTime(.07, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + d); o.connect(g).connect(audio.out); o.start(); o.stop(c.currentTime + d); };
      let bt; const ban = (s, ms = 1300) => { const b = $('.ban'); b.textContent = s; b.hidden = false; b.style.animation = 'none'; b.offsetWidth; b.style.animation = ''; clearTimeout(bt); if (ms) bt = setTimeout(() => { b.hidden = true; }, ms); };
      const boom = (a, b, c, n = 9) => { for (let i = 0; i < n; i++) { const q = Math.random() * 6.3, v = 25 + Math.random() * 60; bits.push({ x: a, y: b, vx: Math.cos(q) * v, vy: Math.sin(q) * v, l: .5, c }); } if (bits.length > 260) bits.splice(0, bits.length - 260); };
      const kill = f => { f.dead = 1; kills++; boom(f.x, f.y, COATS[f.i][f.x % 2 | 0]); $('.kd').textContent = kills + ' down'; };
      const spawn = () => { const s = Math.random() * 2 * (W + H), m = 8; foes.push({ x: s < W ? s : s < 2 * W ? s - W : s < 2 * W + H ? -m : W + m, y: s < W ? -m : s < 2 * W ? H + m : (s - 2 * W) % H, i: Math.random() * COATS.length | 0, n: NAMES[named++ % NAMES.length], v: 30 + Math.random() * 14, w: Math.random() * 6 }); };
      // Where the island is, in game pixels, with room for a body.
      const land = () => { const a = cv.getBoundingClientRect(), b = $('.deck').getBoundingClientRect(), f = W / a.width, g = H / a.height; isle = mode === 'card' ? null : { l: (b.left - a.left) * f - 5, r: (b.right - a.left) * f + 5, t: (b.top - a.top) * g - 7, b: (b.bottom - a.top) * g + 7 }; };
      const inside = (a, b, p = 0) => isle && a > isle.l - p && a < isle.r + p && b > isle.t - p && b < isle.b + p;
      const out = o => { if (!inside(o.x, o.y)) return o; const q = [[o.x - isle.l, 'x', isle.l], [isle.r - o.x, 'x', isle.r], [o.y - isle.t, 'y', isle.t], [isle.b - o.y, 'y', isle.b]].sort((a, b) => a[0] - b[0])[0]; o[q[1]] = q[2]; return o; };
      const blocked = (a, b, c, d) => { if (!isle) return false; let lo = 0, hi = 1; for (const [p, q, m, n] of [[a, c - a, isle.l + .6, isle.r - .6], [b, d - b, isle.t + .6, isle.b - .6]]) { if (Math.abs(q) < 1e-6) { if (p <= m || p >= n) return false; continue; } const u = (m - p) / q, v = (n - p) / q; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); } return lo < hi; };
      // Next point to walk to: straight there, or the best corner of the island first.
      const via = (a, b, c, d) => { if (!blocked(a, b, c, d)) return [c, d]; let best = [c, d], m = 1e9; for (const p of [isle.l - 1, isle.r + 1]) for (const q of [isle.t - 1, isle.b + 1]) { if (blocked(a, b, p, q) || Math.hypot(p - a, q - b) < 1.5) continue; const n = Math.hypot(p - a, q - b) + Math.hypot(c - p, d - q) + (blocked(p, q, c, d) ? 40 : 0); if (n < m) { m = n; best = [p, q]; } } return best; };
      const walk = (o, c, d, v) => { const [p, q] = via(o.x, o.y, c, d), a = p - o.x, b = q - o.y, n = Math.hypot(a, b); if (n > .5) { const m = Math.min(v, n); o.x += a / n * m; o.y += b / n * m; if (Math.abs(a) > .6) o.f = Math.sign(a); } return out(o); };
      const swing = () => {
        if (mode === 'card') return begin(); if (mode !== 'go' || cool > 0) return; cool = .24; arc = .2; tapped = performance.now(); beep(700, .12, 'sawtooth', 180); navigator.vibrate?.(8);
        const s = $('.sword'); s.classList.remove('sw'); s.offsetWidth; s.classList.add('sw');
        const near = foes.filter(f => Math.hypot(f.x - me.x, f.y - me.y) < 31).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, t < FAIR ? 99 : 4); near.forEach(kill); if (near.length) { shake = .12; beep(220, .1, 'square', 90); }
      };
      const begin = () => { if (mode === 'go') return; const nm = $('.nm input'); tag = nm.value.normalize('NFD').toUpperCase().replace(/[^A-Z ]/g, '').trim().slice(0, 10) || 'YOU'; try { localStorage.setItem('lair-fighter', nm.value.trim()); } catch (e) {} nm.blur(); el.classList.add('on'); $('.tag').textContent = tag; reset(); el.classList.remove('lost', 'save-me'); $('.card').hidden = true; $('.more2').classList.add('off'); mode = 'go'; ban('Fight!', 900); beep(330, .3, 'square', 880); ring.focus?.(); };
      const lose = () => { mode = 'lost'; el.classList.add('lost'); ban('Too many to fight!', 0); $('.more2').classList.remove('off'); tapped = performance.now() + 350; beep(300, .8, 'sawtooth', 50); navigator.vibrate?.([40, 40, 80]); if (!$('.win').hidden) $('.win').focus({ preventScroll: true }); };
      const step = dt => {
        t += dt; cool -= dt; arc -= dt; safe -= dt; shake -= dt; const flood = Math.max(0, t - FAIR); land();
        if (t >= FAIR && !said) { said = 1; el.classList.add('save-me'); ban('More are coming!'); beep(140, .5, 'sawtooth', 90); } if (t >= FAIR + 3 && said === 1) { said = 2; ban("They won't stop!"); }
        next -= dt; while (next < 0) { if (foes.length < 95) spawn(); next += flood ? Math.max(.035, .2 - flood * .05) : .42 - Math.min(.16, t * .016); }
        // keys, then drag or mouse
        const kx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ky = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0); if (kx || ky) { me.tx = me.x + kx * 9; me.ty = me.y + ky * 9; }
        const aim = out({ x: me.tx, y: me.ty }); walk(me, aim.x, aim.y, Math.max(38, 100 - flood * 11) * dt);
        if (flood > 1) { me.x -= flood * 7 * dt; me.y += flood * 8 * dt; } // the crowd shoves you into the corner
        me.x = Math.max(9, Math.min(W - 9, me.x)); me.y = Math.max(20, Math.min(H - 10, me.y)); out(me);
        for (const f of foes) { const a = me.x - f.x, b = me.y - f.y, q = Math.hypot(a, b) || 1, sp = (f.v + Math.min(38, flood * 8)) * dt; f.w += dt * 9; if (q > 9) walk(f, me.x, me.y, sp); else if (safe < 0) { hp -= flood ? 11 : 5; safe = flood ? .32 : .6; shake = .15; beep(110, .15, 'square', 60); navigator.vibrate?.(20); } }
        for (let i = 0; i < foes.length; i++) for (let j = i + 1; j < foes.length; j++) { const a = foes[i], b = foes[j], ex = b.x - a.x, ey = b.y - a.y; if (Math.abs(ex) < 8 && Math.abs(ey) < 9) { const p = (ex >= 0 ? 1 : -1) * 9 * dt, r = (ey >= 0 ? 1 : -1) * 9 * dt; a.x -= p; b.x += p; a.y -= r; b.y += r; out(a); out(b); } }
        // the pup helps
        pup.c -= dt; const prey = pup.c < 0 && foes.reduce((m, f) => { const q = Math.hypot(f.x - me.x, f.y - me.y); return q < 46 && (!m || q < m.q) ? { f, q } : m; }, null), g = prey ? prey.f : { x: me.x - 13 * me.f, y: me.y + 5 }, pd = Math.hypot(g.x - pup.x, g.y - pup.y); if (pd > 2) walk(pup, g.x, g.y, 110 * dt); if (prey && pd < 7) { kill(prey.f); pup.c = 1; beep(500, .08, 'square', 300); }
        if (live) { if ((sent -= dt) < 0) { sent = live.gap(); live.send({ x: +(me.x / W).toFixed(3), y: +(me.y / H).toFixed(3), s: arc > 0 ? 1 : 0, f: me.f }); } live.players().forEach(p => { if (p.s && safe < 0 && Math.hypot(p.x * W - me.x, p.y * H - me.y) < 26) { p.s = 0; hp -= 6; safe = .5; shake = .15; } }); }
        if (flood > 5) hp -= flood * 2.2 * dt; foes = foes.filter(f => !f.dead); $('.hp i').style.width = Math.max(0, hp) + '%'; $('.hp').classList.toggle('low', hp < 40); if (hp <= 0) lose();
      };
      const blade = (a, b, f, c) => { a = Math.round(a + f * 6); b = Math.round(b); x.fillStyle = c; x.fillRect(a, b - 8, 1, 9); x.fillStyle = '#ffd23f'; x.fillRect(a - 1, b + 1, 3, 1); };
      const put = (img, a, b, f = 1) => { a = Math.round(a); b = Math.round(b); x.save(); x.translate(a, b); if (f < 0) x.scale(-1, 1); x.drawImage(img, -5, -Math.ceil(img.height / 2)); x.restore(); };
      const show = () => {
        x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0b1a4a'; x.fillRect(0, 0, W, H); if (shake > 0) x.translate(Math.random() * 3 - 1.5 | 0, Math.random() * 3 - 1.5 | 0);
        x.fillStyle = '#16308a'; for (let i = 14; i < W; i += 22) for (let j = 14; j < H; j += 22) x.fillRect(i, j, 2, 2); stars.forEach(([a, b, z]) => { x.fillStyle = z ? '#3f63d8' : '#a9cbff'; x.fillRect(a | 0, (b + prev / 1e3 * (6 + z * 7)) % H | 0, 1, 1); });
        x.strokeStyle = '#4f86ff'; x.lineWidth = 1; x.strokeRect(1.5, 1.5, W - 3, H - 3); x.strokeStyle = '#1f4fe0'; x.strokeRect(4.5, 4.5, W - 9, H - 9);
        if (me) {
          const all = foes.map(f => ({ y: f.y, d: () => { const z = me.x < f.x ? -1 : 1, b = f.y + Math.sin(f.w) * .8; put(art.foes[f.i], f.x, b, z); blade(f.x, b, z, '#ff8f7a'); } })); all.push({ y: me.y, d: () => { put(safe > 0 && (safe * 20 | 0) % 2 ? art.hurt : art.man, me.x, me.y, me.f); if (arc <= 0) blade(me.x, me.y, me.f, '#e8f4ff'); } }, { y: pup.y, d: () => put(art.dog, pup.x, pup.y, -(pup.f || 1)) });
          live?.players().forEach(p => all.push({ y: p.y * H, d: () => { put(art.live, p.x * W, p.y * H, p.f); word(x, 'LIVE', p.x * W - 8 | 0, p.y * H - 15 | 0, '#7cf0a8'); if (p.s) { x.strokeStyle = '#7cf0a8'; x.beginPath(); x.arc(p.x * W, p.y * H, 22, 0, 7); x.stroke(); } } }));
          all.sort((a, b) => a.y - b.y).forEach(o => o.d()); 
          // A name over every head. Yours always shows; where two would overlap, the closer rival keeps his.
          if (mode !== 'won') { const tags = [], put2 = (n, a, b, c) => { const w = n.length * 4; a = Math.max(3, Math.min(W - w - 3, a - w / 2)) | 0; b = Math.max(2, b - 15) | 0; if (tags.some(q => Math.abs(q[1] - b) < 8 && a < q[0] + q[2] + 2 && q[0] < a + w + 2)) return; tags.push([a, b, w]); word(x, n, a, b, c); };
            foes.filter(f => f.x > 0 && f.x < W && f.y > 0 && f.y < H).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 40).forEach(f => put2(f.n, f.x, f.y, '#ffd9cf')); }
          if (arc > 0) { const p = 1 - arc / .2; [['#19b6c9', 5], ['#d9fbff', 2.5]].forEach(([c, w]) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(me.x, me.y, 25, p * 6.3 - 2.6, p * 6.3); x.stroke(); }); }
        }
        const T = $('.tag'); T.hidden = !me || mode === 'card'; if (me && !T.hidden) { const hw = T.offsetWidth / 2 + 4, r = W * k; T.style.transform = `translate(${Math.max(hw, Math.min(r - hw, me.x * k)) - hw + 4}px,${(me.y - 9) * k - 24}px)`; }
        bits.forEach(b => { x.fillStyle = b.c; x.fillRect(b.x | 0, b.y | 0, 2, 2); });
        if (beam) { const p = Math.min(1, beam / .7); x.fillStyle = 'rgba(217,251,255,.95)'; x.fillRect(0, H * (1 - p) - 6, W, 8); x.fillStyle = 'rgba(25,182,201,.4)'; x.fillRect(0, H * (1 - p), W, H); foes = foes.filter(f => { if (f.y > H * (1 - p)) { boom(f.x, f.y, '#fff', 5); return false; } return true; }); }
      };
      const loop = n => { const dt = Math.min(.05, (n - prev) / 1e3 || 0); prev = n; if (mode === 'go') step(dt); if (mode === 'lost') foes.forEach(f => { const a = me.x - f.x, b = me.y - f.y, q = Math.hypot(a, b) || 1; f.w += dt * 9; if (q > 17 + (f.v % 4) * 9) walk(f, me.x, me.y, 20 * dt); }); if (beam) beam += dt; bits = (bits || []).filter(b => (b.l -= dt) > 0); bits.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; }); show(); raf = requestAnimationFrame(loop); };
      const close = r => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(bt); clearInterval(poll); ro.disconnect(); removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); removeEventListener('blur', drop); live?.send(null); el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished.catch(() => {}).then(() => { el.remove(); fin(r); }); };
      const win = () => { if (mode === 'won' || performance.now() - tapped < 350) return; if (!me) reset(); mode = 'won'; $('.card').hidden = true; $('.more2').classList.add('off'); el.classList.remove('lost'); el.classList.add('won'); ban('You win!', 0); beam = .01; beep(440, .6, 'square', 1760); setTimeout(() => close('pay'), 950); };
      const keys = {}, drop = () => { for (const q in keys) delete keys[q]; }, norm = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const kd = e => { const q = norm(e); if (q === 'Escape') { e.preventDefault(); return close('back'); } if (mode !== 'go') return; if (q === ' ' && !e.target.closest('.win,.skip,.snd')) { e.preventDefault(); if (!e.repeat) swing(); } else if (/^Arrow|^[wasd]$/.test(q) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); keys[q] = 1; } }, ku = e => { delete keys[norm(e)]; };
      addEventListener('keydown', kd, true); addEventListener('keyup', ku, true); addEventListener('blur', drop);
      // A thumb drags the fighter by how far it moves, so it never covers him. A mouse leads him around.
      let last = null, far = 0; const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
      const own = e => e.target.closest('.win,.gw,.more2,.card,.ctl');
      el.onpointerdown = e => { if (mode !== 'go' || own(e)) return; const s = e.target.closest('.sword'); if (s) e.preventDefault(); if (e.pointerType === 'mouse') return swing(); last = at(e); far = 0; if (s) { swing(); far = 9; } try { el.setPointerCapture(e.pointerId); } catch (_) {} };
      el.onpointermove = e => { if (mode !== 'go') return; const p = at(e); if (e.pointerType === 'mouse') { [me.tx, me.ty] = p; return; } if (!last) return; const g = 1.7; me.tx = Math.max(9, Math.min(W - 9, me.tx + (p[0] - last[0]) * g)); me.ty = Math.max(20, Math.min(H - 10, me.ty + (p[1] - last[1]) * g)); far += Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]); last = p; };
      el.onpointerup = el.onpointercancel = e => { if (last && far < 4 && e.type === 'pointerup') swing(); last = null; };
      $('.sword').onclick = e => { if (!e.detail) swing(); }; $('.start').onclick = $('.again').onclick = begin; $('.win').onclick = win; $('.out').onclick = () => close('back'); skip.onclick = () => close('back');
      const ro = new ResizeObserver(size); ro.observe(ring); size(); const poll = setInterval(() => mode === 'card' && who(), 700); raf = requestAnimationFrame(loop); try { $('.nm input').value = localStorage.getItem('lair-fighter') || ''; } catch (e) {} $('.nm input').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); begin(); } }; if (fine) $('.nm input').focus({ preventScroll: true });
      // The real Apple Pay or Google Pay button takes the pay button's place when it's ready.
      wallet?.($('.gw'), { show: ok => { if (over) return; $('.gw').hidden = !ok; $('.win').hidden = ok; }, paid: () => close('paid'), fail: m => ban(m ? 'Card declined. Not charged.' : 'Not charged. Try again.', 4000) });
      el.dbg = () => ({ tag, isle, W, H, px: me?.x, py: me?.y, stuck: foes?.filter(f => inside(f.x, f.y, -1)).length, mode, t, hp, kills, foes: foes?.length, x: me?.x / W, y: me?.y / H });
    });
  }
  return { play };
})();
