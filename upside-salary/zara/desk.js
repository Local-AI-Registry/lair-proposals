/* What's on her screen right now, small, in the corner of her film. It follows her hands: when she types, the mouse moves.
   When she picks up her phone, you see her phone. The mouse is always moving, because she's always at it. No replays.
   Every word is real: a text or email types out once when it has just gone out. Otherwise it's the app she's in, or her list. */
window.ZaraDesk = (el, P) => {
  const W = 320, H = 200, esc = P.esc, still = matchMedia('(prefers-reduced-motion:reduce)').matches, hands = () => still ? 'type' : P.hands();
  el.innerHTML = `<div class="dk-b"><span class="dk-s"></span></div><div class="dk-v"><div class="dk"><div class="dk-w"></div><svg class="dk-m" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 11.500-6.700 1L9 21z"/></svg><div class="dk-p"><div class="dk-pi"></div></div></div></div>`;
  const q = s => el.querySelector(s), st = q('.dk'), win = q('.dk-w'), ph = q('.dk-pi'), ms = q('.dk-m'), cap = q('.dk-s'); let S = null, key = '', run = 0, typed = '', cls = '';
  const fit = () => { st.style.transform = `scale(${q('.dk-v').clientWidth / W})`; }; new ResizeObserver(fit).observe(q('.dk-v')); fit();
  const cut = (t, n) => { t = String(t || '').replace(/https?:\/\/\S+/g, 'link').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).replace(/\s\S*$/, '') + '...' : t; };
  const on = () => el.isConnected && el.offsetWidth && !document.hidden;
  // Time only passes while her hands are doing this.
  const wait = async (t, r, ok = ['type']) => { for (let left = t, last = Date.now(); left > 0;) { if (r !== run) throw 0; await new Promise(y => setTimeout(y, Math.min(60, left))); const n = Date.now(); if (on() && (!ok || ok.includes(hands()))) left -= n - last; last = n; } };
  const at = (n, x, y) => { const b = n.getBoundingClientRect(), s = st.getBoundingClientRect(), k = s.width / W || 1; return [(b.left - s.left + b.width * x) / k, (b.top - s.top + b.height * y) / k]; };
  let mx = 200, my = 120; const move = async (p, r, any) => { const t = 280 + Math.hypot(p[0] - mx, p[1] - my) * 2; await wait(1, r, any ? null : undefined); ms.style.transition = `transform ${t}ms cubic-bezier(.3,.05,.2,1)`; [mx, my] = p; ms.style.transform = `translate(${mx}px,${my}px)`; await wait(t + 60, r, any ? null : undefined); };
  const chat = c => c?.was?.length ? c.was.map(m => `<p class="${m.me ? 'me' : ''}">${esc(cut(m.t, 74))}</p>`).join('') : '';
  const bar = t => `<b class="dk-h"><u></u><u></u><u></u><span>${esc(t)}</span></b>`, field = '<div class="dk-f"><span class="in"></span></div>';
  // On a call: who, for how long, and the line moving.
  const ring = x => `<div class="dk-c"><i>${esc(/^On the phone/.test(x.to || 'On the phone') ? 'Z' : x.to[0])}</i><b>${esc(cut(x.to, 26))}</b><time data-t0="${+x.t0 || Date.now()}"></time><span>${'<u></u>'.repeat(14)}</span></div>`;
  const phone = () => { if (S.k === 'call') { ph.innerHTML = ring(S); return; } const c = S.k === 'text' ? S : S.chat; ph.innerHTML = `<b>${esc(c?.to || 'Messages')}</b><div class="dk-l">${chat(c)}</div>${field}`; };
  const paint = () => { const x = S;
    win.innerHTML = x.k === 'call' ? bar('Phone') + ring(x) : x.k === 'meet' ? bar('Meeting') + `<div class="dk-z"><div><img src="art/think.webp" alt=""><b>Zara</b></div><div><p>${esc(cut(x.h, 40))}</p><time data-t0="${+x.t0 || Date.now()}"></time><span>${'<u></u>'.repeat(14)}</span></div></div>` : x.k === 'text' ? bar(x.to) + `<div class="dk-l">${chat(x)}</div>` + field : x.k === 'email' ? bar('New email') + `<div class="dk-e"><p>To ${esc(x.to)}</p><p class="sj">${esc(cut(x.sub, 34))}</p><div class="in"></div></div>`
      : x.k === 'search' ? bar('Search') + `<div class="dk-q">${esc(cut(x.q, 40))}</div><div class="dk-r">${x.live ? '<em></em><em></em><em></em>' : `<div>${esc(cut(x.t, 120))}</div>`}</div>`
        : x.k === 'sheet' ? bar(x.h) + `<table class="dk-x"><tr><th>Name</th><th>Works at</th><th>City</th><th>Next</th></tr>${x.rows.map(y => `<tr>${y.map((c, j) => `<td data-c="${esc(cut(c, 22))}">${j ? '' : esc(cut(c, 22))}</td>`).join('')}</tr>`).join('')}</table>` : x.k === 'pic' ? bar(x.h) + `<div class="dk-g"><img src="${esc(x.u)}" alt=""></div>` : x.k === 'note' ? bar(x.app) + `<div class="dk-n"><b>${esc(cut(x.h, 60))}</b><div class="in"></div></div>` : bar(x.h) + `<ul class="dk-t">${x.rows.map(y => `<li><i></i><div><b>${esc(cut(y.t, 34))}</b><small>${esc(cut(y.s, 38))}</small></div></li>`).join('') || '<li class="nn">All caught up</li>'}</ul>`;
    phone(); put(''); };
  const put = t => { typed = t; el.querySelectorAll('.in').forEach(n => { n.textContent = t; n.scrollTop = 1e4; }); };
  const write = async (t, r) => { const ok = S.k === 'text' ? ['type', 'phone'] : ['type']; for (let k = 0; k < t.length;) { k += 1 + (Math.random() * 2.4 | 0); put(t.slice(0, k)); await wait(/[.!?,]/.test(t[k - 1]) ? 190 : 34 + Math.random() * 46, r, ok); } await wait(500, r, ok); };
  async function go() {
    const r = ++run; paint(); cap.textContent = S.cap; cap.classList.toggle('lv', !!S.live || !!S.just); el.setAttribute('aria-label', `Her screen right now: ${S.say}. Tap to look over her shoulder.`); if (still) { if (S.just) put(cut(S.t, 120)); return; }
    try {
      if (S.just) { await write(cut(S.t, 170), r); if (S.k === 'text') { S.was = [...S.was, { me: 1, t: S.t }].slice(-3); paint(); el.querySelectorAll('.dk-l p:last-child').forEach(n => n.classList.add('new')); await wait(2500, r, ['type', 'phone', 'read', 'away']); } else await wait(1500, r); const d = S.done; S.just = 0; d && d(); return; }
      // Filling in her sheet, 1 cell at a time.
      if (S.k === 'sheet') for (const c of win.querySelectorAll('td:not(:first-child)')) { await move(at(c, .5, .6), r, 1); win.querySelector('td.on')?.classList.remove('on'); c.classList.add('on'); for (let k = 1; k <= c.dataset.c.length; k++) { c.textContent = c.dataset.c.slice(0, k); await wait(34, r, null); } }
      for (let i = 0; ; i++) { const L = [...win.querySelectorAll('.dk-t li:not(.nn)')], n = L[i % (L.length || 1)]; if (n) { await move(at(n, .25 + Math.random() * .5, .5), r, 1); L.forEach(x => x.classList.toggle('on', x === n)); await wait(500 + Math.random() * 900, r, null); } else { if (!i && S.note) { for (let k = 0; k < S.note.length;) { k += 2; put(S.note.slice(0, k)); await wait(38, r, null); } } const g = win.querySelector('.dk-g img'); if (g) g.style.transform = `translateY(${-(i % 4) * 11}%)`; await move([50 + Math.random() * 220, 50 + Math.random() * 120], r, 1); await wait(250 + Math.random() * 700, r, null); } }
    } catch (e) { if (e) console.log('desk', e); }
  }
  setInterval(() => { if (on()) el.querySelectorAll('[data-t0]').forEach(n => { const s = Math.max(0, Math.floor((Date.now() - n.dataset.t0) / 1000)); n.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }); }, 500);
  setInterval(() => { if (!on()) return; const h = hands(), c = h === 'phone' ? 'ph' : h === 'away' ? 'aw' : ''; if (c !== cls) { st.classList.remove('ph', 'aw'); if (c) st.classList.add(c); cls = c; } }, 120);
  return { set(x) { const k = JSON.stringify([x.id, x.k, x.live, x.just, x.rows, x.was, x.chat]); if (k === key) return; key = k; S = x; go(); } };
};
