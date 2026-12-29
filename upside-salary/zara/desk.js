/* Her desktop, small, always on. The mouse, the typing and the clicks are drawn here, but every word comes from her own log:
   what she texted, emailed, searched or wrote down. "Live" is what she's on this minute. Anything else says it's a replay, and when. */
window.ZaraDesk = (el, P) => {
  const W = 480, H = 300, esc = P.esc, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  el.innerHTML = `<div class="dk-b"><span class="dk-s"></span></div><div class="dk-v"><div class="dk"><div class="dk-w"></div><div class="dk-d">${['text', 'email', 'search', 'note'].map(k => `<i data-k="${k}">${P.I(P.ic[k])}</i>`).join('')}</div><svg class="dk-m" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 11.500-6.700 1L9 21z"/></svg></div></div>`;
  const q = s => el.querySelector(s), st = q('.dk'), win = q('.dk-w'), ms = q('.dk-m'), cap = q('.dk-s'); let L = [], key = '', run = 0, i = 0;
  const fit = () => { st.style.transform = `scale(${q('.dk-v').clientWidth / W})`; }; new ResizeObserver(fit).observe(q('.dk-v')); fit();
  const on = () => el.isConnected && el.offsetWidth && !document.hidden;
  const wait = async (t, r) => { for (let e = Date.now() + t; ;) { if (r !== run) throw 0; if (Date.now() >= e && on()) return; await new Promise(y => setTimeout(y, Math.min(on() ? 60 : 500, Math.max(16, e - Date.now()) || 500))); } };
  const at = (n, x = .5, y = .5) => { const b = n.getBoundingClientRect(), s = st.getBoundingClientRect(), k = s.width / W; return [(b.left - s.left + b.width * x) / k, (b.top - s.top + b.height * y) / k]; };
  // People don't move in straight lines or at 1 speed, so she drifts a little and takes longer to go further.
  let mx = 240, my = 150; const move = async (n, r, x, y) => { const p = Array.isArray(n) ? n : at(n, x, y), d = Math.hypot(p[0] - mx, p[1] - my), t = 260 + d * 1.5; ms.style.transition = `transform ${t}ms cubic-bezier(.3,.05,.2,1)`; mx = p[0]; my = p[1]; ms.style.transform = `translate(${mx}px,${my}px)`; await wait(t + 90, r); };
  const tap = async (n, r) => { await move(n, r); ms.classList.add('dn'); n.classList.add('dk-t'); await wait(130, r); ms.classList.remove('dn'); n.classList.remove('dk-t'); await wait(120, r); };
  const type = async (n, t, r) => { n.classList.add('dk-c'); for (let k = 0; k < t.length;) { const c = 1 + (Math.random() * 2.4 | 0); k += c; n.textContent = t.slice(0, k); n.scrollTop = n.scrollHeight; await wait(/[.!?,]/.test(t[k - 1]) ? 190 : 34 + Math.random() * 46, r); } n.classList.remove('dk-c'); };
  const cut = (t, n) => { t = String(t || '').replace(/https?:\/\/\S+/g, 'link').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).replace(/\s\S*$/, '') + '...' : t; };
  const open = async (k, name, body, r) => { const d = q(`.dk-d [data-k=${k}]`); if (r !== undefined) { win.classList.remove('up'); await wait(180, r); await tap(d, r); } el.querySelectorAll('.dk-d i').forEach(x => x.classList.toggle('on', x === d)); win.innerHTML = `<b class="dk-h"><u></u><u></u><u></u>${esc(name)}</b>${body}`; win.dataset.k = k; void win.offsetWidth; win.classList.add('up'); if (r !== undefined) await wait(300, r); };
  // Live, but the words aren't in her log until she sends it. So she's reading and thinking, not typing made up words.
  const mull = async r => { for (let k = 0; k < 3; k++) { await move([90 + Math.random() * 300, 70 + Math.random() * 130], r); await wait(500 + Math.random() * 600, r); } };
  const PLAY = {
    async text(x, r) { await open('text', x.to, `<div class="dk-l">${x.was.map(m => `<p class="${m.me ? 'me' : ''}">${esc(cut(m.t, 90))}</p>`).join('')}</div><div class="dk-f"><span></span><i>${P.I('M12 19V5M6 11l6-6 6 6')}</i></div>`, r);
      const f = win.querySelector('.dk-f span'), l = win.querySelector('.dk-l'); await tap(f, r); if (x.live) { f.textContent = ''; f.classList.add('dk-c'); return await mull(r); }
      const t = cut(x.t, 170); await type(f, t, r); await tap(win.querySelector('.dk-f i'), r); f.textContent = ''; l.insertAdjacentHTML('beforeend', `<p class="me new">${esc(t)}</p>`); l.scrollTop = 1e4; },
    async email(x, r) { await open('email', 'New message', `<div class="dk-e"><p>To <b>${esc(x.to)}</b></p><p class="sj"></p><div class="bd"></div><i class="go">Send</i></div>`, r);
      await tap(win.querySelector('.sj'), r); if (x.live) return await mull(r); await type(win.querySelector('.sj'), cut(x.sub || 'Quick note', 48), r); await tap(win.querySelector('.bd'), r); await type(win.querySelector('.bd'), cut(x.t, 210), r); const g = win.querySelector('.go'); await tap(g, r); g.textContent = 'Sent'; g.classList.add('ok'); },
    async search(x, r) { await open('search', 'Search', `<div class="dk-q"><span></span></div><div class="dk-r"></div>`, r); const f = win.querySelector('.dk-q span'), o = win.querySelector('.dk-r'); await tap(f, r); await type(f, cut(x.q, 60), r); await wait(400, r); if (x.live) { o.innerHTML = '<em></em><em></em><em></em>'; return await mull(r); }
      o.innerHTML = x.src.map(s => `<p>${esc(cut(s, 52))}</p>`).join('') + `<div>${esc(cut(x.t, 150))}</div>`; for (const n of [...o.children].slice(0, 3)) { await move(n, r, .3 + Math.random() * .3, .5); await wait(450, r); } },
    async note(x, r) { await open('note', x.app, `<div class="dk-n"><b></b><p></p></div>`, r); const b = win.querySelector('.dk-n b'), p = win.querySelector('.dk-n p'); await tap(b, r); await type(b, cut(x.h, 60), r); if (x.t) { await move(p, r, .4, .3); await type(p, cut(x.t, 190), r); } if (x.live) await mull(r); } };
  const full = x => { const s = PLAY[x.k], f = { text: () => open('text', x.to, `<div class="dk-l">${x.was.map(m => `<p class="${m.me ? 'me' : ''}">${esc(cut(m.t, 90))}</p>`).join('')}${x.live ? '' : `<p class="me">${esc(cut(x.t, 170))}</p>`}</div>`), email: () => open('email', 'New message', `<div class="dk-e"><p>To <b>${esc(x.to)}</b></p><p class="sj">${esc(cut(x.sub, 48))}</p><div class="bd">${esc(cut(x.t, 210))}</div></div>`), search: () => open('search', 'Search', `<div class="dk-q"><span>${esc(cut(x.q, 60))}</span></div><div class="dk-r"><div>${esc(cut(x.t, 150))}</div></div>`), note: () => open('note', x.app, `<div class="dk-n"><b>${esc(cut(x.h, 60))}</b><p>${esc(cut(x.t, 190))}</p></div>`) }; void s; f[x.k](); };
  const label = x => { cap.textContent = x.live ? 'Live' : `Replay, ${x.when}`; cap.classList.toggle('lv', !!x.live); };
  async function go() {
    const r = ++run; if (!L.length) { win.classList.remove('up'); cap.textContent = 'Nothing yet today'; return; }
    if (still) { label(L[0]); full(L[0]); return; }
    try { for (i = 0; ; i = (i + 1) % L.length) { label(L[i]); await PLAY[L[i].k](L[i], r); await wait(2600, r); await move([120 + Math.random() * 240, 90 + Math.random() * 110], r); await wait(900, r); } } catch (e) { if (e) console.log('desk', e); }
  }
  // New work starts over from the top. The same work keeps playing.
  return { set(list) { const k = JSON.stringify(list.map(x => [x.id, x.live])); if (k === key) return; key = k; L = list; go(); } };
};
