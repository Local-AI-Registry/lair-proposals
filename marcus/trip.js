/* The checkout surprise: scroll the receipt, the page tears open, you jump, you land back at checkout.
   Runs once per visitor. Add ?jump to the link to go straight there. */
window.Trip = (() => {
  const SRC = 'img/jump-pup.mp4', LINE = [7.35, 10.05, "Let's do this again. Together!"];
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let vid, buf, ctx, on = false, wait;
  // Footage loads in the background a few screens early. If it isn't ready, the receipt just scrolls.
  const load = () => wait ||= (async () => {
    if (still.matches || !navigator.onLine || navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '')) return;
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
      const copy = app.cloneNode(true); copy.querySelectorAll('iframe').forEach(f => f.remove()); face.append(copy); h.append(edge, face); return h;
    };
    const u = mk(true), d = mk(false); return { u, d, sync: () => [u, d].forEach(h => { const r = h.querySelector('.rec'); if (r) r.scrollTop = scroll; }) };
  }
  const E = 'cubic-bezier(.7,0,.2,1)', done = a => a.finished.catch(() => {});

  const go = async o => { try { return await run(o); } catch (e) { document.querySelector('#trip')?.remove(); const a = document.querySelector('#app'); a.style.visibility = ''; a.inert = false; on = false; o.end(); return false; } };
  async function run({ hold, end, game }) {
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
      let last = -1, moved = performance.now(); const wake = () => { if (document.hidden) { vid.pause(); ctx?.suspend?.(); } else { moved = performance.now(); vid.play().catch(() => stop()); if (src) ctx.resume(); } }; document.addEventListener('visibilitychange', wake);
      const t = setInterval(() => {
        const n = vid.currentTime; const say = n > LINE[0] && n < LINE[1]; cap.hidden = !say; if (say && !cap.textContent) cap.textContent = LINE[2];
        if (n !== last) { last = n; moved = performance.now(); } if (vid.ended || n > vid.duration - .35 || (!document.hidden && performance.now() - moved > 2500)) stop(); // never leave anyone stuck here
      }, 80);
      const stop = () => { clearInterval(t); document.removeEventListener('visibilitychange', wake); removeEventListener('keydown', key); fin(); }, key = e => e.key === 'Escape' && stop();
      addEventListener('keydown', key); skipB.onclick = stop;
      snd.onclick = () => { const off = gain.gain.value > 0; gain.gain.value = off ? 0 : .9; snd.textContent = off ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-label', off ? 'Turn sound on' : 'Turn sound off'); };
    });
    // 3. white water, then the page slams shut
    root.classList.remove('open'); cap.hidden = true;
    if (gain) gain.gain.linearRampToValueAtTime(0, ctx.currentTime + .5);
    await done(white.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, fill: 'forwards' }));
    // 3b. the arcade fight, if there is one. It ends with 'pay' or 'back'.
    let went; if (game && window.Fight) {
      vid.pause(); vid.remove(); try { src?.stop(); } catch (e) {}
      const out = ctx?.createGain(); if (out) { out.connect(ctx.destination); out.gain.value = gain && snd.textContent === 'Sound on' ? 0 : 1; snd.hidden = ctx.state !== 'running'; snd.onclick = () => { const off = out.gain.value > 0; out.gain.value = off ? 0 : 1; snd.textContent = off ? 'Sound on' : 'Sound off'; snd.setAttribute('aria-label', off ? 'Turn sound on' : 'Turn sound off'); }; }
      root.classList.add('open'); went = await Fight.play(root, { ...game, audio: out && { ctx, out }, skip: skipB }); root.classList.remove('open');
    }
    u.hidden = d.hidden = false; sync(); const c = { duration: 620, easing: 'cubic-bezier(.5,0,.1,1)', fill: 'forwards' };
    u.animate([{ transform: 'translateY(-72%) rotate(-9deg)' }, { transform: 'none' }], c); await done(d.animate([{ transform: 'translateY(72%) rotate(7deg)' }, { transform: 'none' }], c));
    navigator.vibrate?.(25); hold(Date.now() - t0); // the hold timer doesn't run while they're away
    app.style.visibility = ''; app.inert = false; vid.pause(); try { src?.stop(); } catch (e) {}
    await done(root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: 'forwards' })); root.remove(); on = false; end(went); return true;
  }

  // The clue: Marcus's bulldog cannonballs into the button, then paddles off.
  const clue = w => {
    if (!w || w.classList.contains('pool')) return; w.classList.add('pool'); // never move the button: that would reload Apple Pay
    w.insertAdjacentHTML('beforeend', `<div class="fx" aria-hidden="true"><div class="air"><div class="jx"><img class="jy" src="img/dog.webp" alt=""></div><div class="sx"><div class="sy"><img src="img/dog-swim.webp" alt=""></div></div></div><div class="hit"><i class="ring"></i><i class="ring"></i>${[-26, -17, -8, 7, 16, 27].map((x, i) => `<b style="--x:${x}px;--y:${-18 - (i * 7) % 15}px;--s:${4 + i % 3}px"></b>`).join('')}</div><div class="sx wk"><svg viewBox="0 0 44 8"><path d="M44 4q-6-5-11 0t-11 0-11 0-11 0"/></svg></div></div>`);
  };
  return { load, go, clue, get ready() { return !!vid; } };
})();
