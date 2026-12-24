/* The checkout surprise: scroll the receipt, the page tears open, you jump, you land back at checkout.
   Runs once per visitor. Add ?jump to the link to go straight there. */
window.Trip = (() => {
  const SRC = 'img/jump.mp4', LINE = [6.8, 10.2, "Let's do this again. Together!"];
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let vid, buf, ctx, on = false, wait;
  // Footage loads in the background a few screens early. If it isn't ready, the receipt just scrolls.
  const load = () => wait ||= (async () => {
    if (still.matches || navigator.connection?.saveData) return;
    const b = await (await fetch(SRC)).blob(); if (b.size < 1e5) return;
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = URL.createObjectURL(b);
    await new Promise((ok, no) => { v.oncanplaythrough = ok; v.onerror = no; v.load(); });
    vid = v; const a = await b.arrayBuffer();
    ctx ||= new (window.AudioContext || window.webkitAudioContext)(); buf = await ctx.decodeAudioData(a).catch(() => null);
  })().catch(() => {});
  // Phones only allow sound after a tap, so wake it on any tap before checkout.
  addEventListener('pointerup', () => { if (ctx?.state === 'suspended') ctx.resume(); }, true);

  const jag = (n, amp, seed) => { let r = seed; const f = () => (r = (r * 16807) % 2147483647) / 2147483647; return Array.from({ length: n + 1 }, (_, i) => [i / n * 100, (f() - .5) * amp + (i % 2 ? amp * .3 : -amp * .3)]); };
  const slope = x => 50 + (x - 50) * -.13; // the rip runs at a slight angle
  const poly = (pts, top, off) => 'polygon(' + (top ? '-2% -2%,102% -2%,' : '-2% 102%,102% 102%,') + pts.slice().reverse().map(([x, y]) => `${x.toFixed(2)}% calc(${(slope(x) + y).toFixed(2)}% + ${off}px)`).join(',') + ')';

  function halves(app) {
    const A = jag(34, 2.1, 77), B = jag(46, 1.5, 913), scroll = document.querySelector('.rec')?.scrollTop || 0;
    const mk = top => {
      const h = document.createElement('div'); h.className = 'half ' + (top ? 'up' : 'dn'); h.inert = true; h.setAttribute('aria-hidden', 'true');
      const edge = document.createElement('div'); edge.className = 'edge'; edge.style.clipPath = poly(B, top, top ? 11 : -11);
      const face = document.createElement('div'); face.className = 'face'; face.style.clipPath = poly(A, top, 0);
      face.append(app.cloneNode(true)); h.append(edge, face); return h;
    };
    const u = mk(true), d = mk(false); return { u, d, sync: () => [u, d].forEach(h => { const r = h.querySelector('.rec'); if (r) r.scrollTop = scroll; }) };
  }
  const E = 'cubic-bezier(.7,0,.2,1)', done = a => a.finished.catch(() => {});

  async function go({ hold, end }) {
    if (on || !vid || still.matches) return false; on = true;
    const t0 = Date.now(), app = document.querySelector('#app'), root = document.createElement('div'); root.id = 'trip'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'A short jungle adventure');
    root.innerHTML = `<div class="world"><div class="glow"></div><p class="cap" hidden></p><i class="white"></i></div><div class="ctl"><button class="snd" aria-label="Turn sound off">Sound off</button><button class="skip">Skip</button></div>`;
    const world = root.querySelector('.world'), white = root.querySelector('.white'), cap = root.querySelector('.cap');
    vid.currentTime = 0; world.insertBefore(vid, cap);
    const { u, d, sync } = halves(app); root.append(u, d); document.body.append(root); sync(); app.inert = true; app.style.visibility = 'hidden';
    let src, gain; const skipB = root.querySelector('.skip'), snd = root.querySelector('.snd');
    if (ctx?.state !== 'running' || !buf) snd.hidden = true;
    navigator.vibrate?.([18, 40, 30]);
    // 1. a jolt and a rip that runs across the page
    await done(root.animate([{ transform: 'none' }, { transform: 'translate(-7px,3px) rotate(-.5deg)' }, { transform: 'translate(8px,-4px) rotate(.6deg)' }, { transform: 'translate(-4px,2px)' }, { transform: 'none' }], { duration: 300 }));
    vid.play().catch(() => {});
    if (!snd.hidden) { src = ctx.createBufferSource(); src.buffer = buf; gain = ctx.createGain(); gain.gain.value = .9; src.connect(gain).connect(ctx.destination); src.start(0, vid.currentTime); }
    const o = { duration: 1050, easing: E, fill: 'forwards' };
    u.animate([{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-1.2deg)', offset: .28 }, { transform: 'translateY(-72%) rotate(-9deg)' }], o);
    const open = d.animate([{ transform: 'none' }, { transform: 'translateY(9px) rotate(.8deg)', offset: .28 }, { transform: 'translateY(72%) rotate(7deg)' }], o);
    await done(open); u.hidden = d.hidden = true; root.classList.add('open'); skipB.focus({ preventScroll: true });
    // 2. the adventure
    await new Promise(fin => {
      const t = setInterval(() => {
        const n = vid.currentTime; const say = n > LINE[0] && n < LINE[1]; cap.hidden = !say; if (say && !cap.textContent) cap.textContent = LINE[2];
        if (vid.ended || n > vid.duration - .35 || Date.now() - t0 > 24000) stop();
      }, 80);
      const stop = () => { clearInterval(t); removeEventListener('keydown', key); fin(); }, key = e => e.key === 'Escape' && stop();
      addEventListener('keydown', key); skipB.onclick = stop;
      snd.onclick = () => { const off = gain.gain.value > 0; gain.gain.value = off ? 0 : .9; snd.textContent = off ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-label', off ? 'Turn sound on' : 'Turn sound off'); };
    });
    // 3. white water, then the page slams shut
    root.classList.remove('open'); cap.hidden = true;
    if (gain) gain.gain.linearRampToValueAtTime(0, ctx.currentTime + .5);
    await done(white.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, fill: 'forwards' }));
    u.hidden = d.hidden = false; sync(); const c = { duration: 620, easing: 'cubic-bezier(.5,0,.1,1)', fill: 'forwards' };
    u.animate([{ transform: 'translateY(-72%) rotate(-9deg)' }, { transform: 'none' }], c); await done(d.animate([{ transform: 'translateY(72%) rotate(7deg)' }, { transform: 'none' }], c));
    navigator.vibrate?.(25); hold(Date.now() - t0); // the hold timer doesn't run while they're away
    app.style.visibility = ''; app.inert = false; vid.pause(); try { src?.stop(); } catch (e) {}
    await done(root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' })); root.remove(); on = false; end(); return true;
  }

  // The clue: two tiny people jump into the button, then one swims off.
  const man = (c, x) => `<g class="${c}"><g class="tuck"><circle cx="0" cy="-15" r="3.3" fill="#E9B48F"/><path d="M-3.3-16.200a3.3 3.3 0 0 1 6.6 0z" fill="#17120f"/><path d="M-2.8-11.600h5.600l-1 2.200h-3.600z" fill="#FF5A3C"/><path d="M-3-10.500h6l.6 7h-7.200z" fill="${x}"/><path d="M-2.5-9.500l-4.5-5.500M2.5-9.500l4.5-5.5" stroke="#E9B48F" stroke-width="2" stroke-linecap="round"/><path d="M-1.6-4l-3 4.5 1.5 3.500M1.6-4l3.6 3-1 4.5" stroke="#B79B6C" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g></g>`;
  const clue = btn => {
    if (btn.closest('.pool')) return; const w = document.createElement('div'); w.className = 'pool'; btn.replaceWith(w); w.append(btn);
    w.insertAdjacentHTML('beforeend', `<svg class="fx" viewBox="-20 -64 400 122" aria-hidden="true"><g class="rip"><ellipse cx="62" cy="1" rx="8" ry="2.2"/><ellipse cx="62" cy="1" rx="8" ry="2.2"/></g><g class="drops">${[-15, -9, -3, 4, 10, 16].map((x, i) => `<circle cx="62" cy="0" r="${1.4 + i % 3 * .5}" style="--x:${x}px;--y:${-14 - (i * 7) % 13}px"/>`).join('')}</g><g class="swim"><path class="wake" d="M-7 1q-7-3-13 0t-13 0"/><circle cx="0" cy="-2.5" r="3" fill="#E9B48F"/><path d="M-3-3a3 3 0 0 1 6 0z" fill="#17120f"/><path class="arm" d="M-2 0q5-9 9-1" stroke="#E9B48F" stroke-width="2.2" fill="none" stroke-linecap="round"/></g></svg><svg class="fx air" viewBox="-20 -64 400 122" aria-hidden="true"><defs><clipPath id="wl"><rect x="-20" y="-64" width="400" height="65"/></clipPath></defs><g clip-path="url(#wl)">${man('j1', '#3B6FE8')}${man('j2', '#F4F1EA')}</g></svg>`);
  };
  return { load, go, clue, get ready() { return !!vid; } };
})();
