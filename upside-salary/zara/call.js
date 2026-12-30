/* Talk to Zara out loud, on her page. The voice runs on ElevenLabs. Nothing she hears can send or change anything during the call.
   When it ends, what was said goes to the server, which treats a boss's words like a typed message to her. */
(() => {
  const SRC = 'https://cdn.jsdelivr.net/npm/@elevenlabs/client@1.45.0/dist/lib.iife.js', SRI = 'sha384-NT3QnUoaYaYDhUzlUem07239vT+Ad76NSJ6KpKcI125vmAW0VNO8+RsanI6U3PvY';
  const AGENT = 'agent_2201mb36r82kf4wavcnv91zjfawp', MAX = 10 * 60e3, b = document.getElementById('vcall');
  if (!b) return;
  const sdk = () => window.ElevenLabsClient ? Promise.resolve() : new Promise((ok, no) => { const e = document.createElement('script'); e.src = SRC; e.integrity = SRI; e.crossOrigin = 'anonymous'; e.onload = ok; e.onerror = () => { e.remove(); no(Error('load')); }; document.head.append(e); });
  let c = null, lines = [], t0 = 0, tick = 0, busy = false;
  const p = document.createElement('p'); p.id = 'vcs'; p.setAttribute('role', 'status'); b.after(p);
  const paint = (t, s = '') => { b.textContent = t; p.textContent = s; b.classList.toggle('on', !!c); };
  const clock = () => { const s = Math.floor((Date.now() - t0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  // Only what's already on this page, in short lines.
  const facts = D => {
    const n = x => String(x || '').replace(/[{}<>]/g, '').replace(/\s+/g, ' ').trim(), L = [];
    L.push(`Right now: ${n(D.now?.line) || 'at your desk'}.`);
    for (const x of D.kpi?.list || []) L.push(`${n(x.n)} this quarter: ${x.now}${x.to ? ` of ${x.to}` : ''}.`);
    L.push(D.asks.length ? `Waiting for a yes: ${D.asks.slice(0, 6).map(a => n(a.title)).join('; ')}.` : 'Nothing is waiting for a yes.');
    const off = (D.can || []).filter(x => !x.on).map(x => n(x.name)); if (off.length) L.push(`You can't do these yet: ${off.join(', ')}.`);
    if (D.feed?.length) L.push(`What you did lately: ${D.feed.slice(0, 10).map(e => n(e.title)).join('; ')}.`);
    if (D.daisy?.stats) L.push(`Daisy Chain has ${D.daisy.stats.reps} reps. ${D.daisy.stats.sent} invites went out and ${D.daisy.stats.opened} were opened.`);
    L.push(`Partners and leads you know: ${D.people.filter(x => !/boss/.test(x.role) && x.name).slice(0, 40).map(x => `${n(x.name)}${x.stage ? ` (${n(x.stage)})` : ''}`).join(', ')}.`);
    return L.join('\n').slice(0, 5000);
  };
  async function done() {
    if (!t0) return; const secs = Math.round((Date.now() - t0) / 1000), said = lines.slice(-120); clearInterval(tick); t0 = 0; c = null; lines = []; window.ZaraOn = null; window.ZaraHero?.();
    if (!said.some(x => x.who === 'you')) return paint('Talk to Zara', 'Call ended.');
    paint('Talk to Zara', 'Writing it down...');
    try { const j = await window.ZaraApi({ action: 'call', secs, lines: said }); paint('Talk to Zara', j.said || 'Saved.'); window.ZaraLoad?.(); } catch (e) { paint('Talk to Zara', 'The call ended, but the notes didn’t save. Type it to her instead.'); }
  }
  b.addEventListener('click', async () => {
    if (busy) return; if (c) { const x = c; busy = true; try { await x.endSession(); } catch (e) {} busy = false; return done(); }
    busy = true; paint('Calling...', 'Say yes if your browser asks for the mic.');
    try {
      const D = window.ZaraData(); (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(t => t.stop()); await sdk();
      lines = []; c = await window.ElevenLabsClient.Conversation.startSession({
        agentId: AGENT, connectionType: 'webrtc', dynamicVariables: { who: String(D.me?.name || 'there').split(' ')[0], facts: facts(D) },
        onMessage: m => { const t = String(m.message || '').trim(); if (t) lines.push({ who: m.source === 'user' ? 'you' : 'zara', t: t.slice(0, 600) }); },
        onModeChange: x => { if (window.ZaraOn) { window.ZaraOn.talk = x.mode === 'speaking'; window.ZaraHero?.(); } }, onDisconnect: () => done(), onError: () => { p.textContent = 'The line is bad. Try again in a minute.'; }
      });
      t0 = Date.now(); window.ZaraOn = { at: t0, talk: true }; window.ZaraHero?.(); paint('Hang up', '0:00'); tick = setInterval(() => { p.textContent = clock(); if (Date.now() - t0 > MAX) c?.endSession(); }, 1000);
    } catch (e) { c = null; t0 = 0; paint('Talk to Zara', /NotAllowed|Permission/i.test(e?.name + e?.message) ? 'Your mic is blocked. Allow it for this page, then try again.' : 'The call didn’t connect. Try again in a minute.'); }
    busy = false;
  });

  /* Her phone and her meetings, run from here. */
  const m = document.createElement('div'); m.id = 'vmore'; m.hidden = true; p.after(m);
  m.innerHTML = '<button type="button" data-ring>Call my phone</button><button type="button" data-mt aria-expanded="false">Send to a meeting</button><form hidden><label>Meeting link<input type="url" inputmode="url" autocomplete="off" placeholder="Zoom, Meet, Teams or Webex"></label><label class="ck"><input type="checkbox" checked>She can talk when someone says her name</label><button class="yes">Send her in</button></form><p role="status"></p>';
  new MutationObserver(() => { m.hidden = b.hidden; }).observe(b, { attributes: true, attributeFilter: ['hidden'] });
  const f = m.querySelector('form'), say = (t, bad) => { const x = m.querySelector('p'); x.textContent = t; x.className = bad ? 'bad' : ''; };
  const go = async (t, w, q) => { const was = t.textContent; t.disabled = true; t.textContent = w; try { say((await window.ZaraApi(q)).said || 'Done.'); return true; } catch (e) { say(e.message, true); } finally { t.disabled = false; t.textContent = was; } };
  m.querySelector('[data-ring]').onclick = e => go(e.target, 'Calling...', { action: 'dial' });
  m.querySelector('[data-mt]').onclick = e => { f.hidden = !f.hidden; e.target.setAttribute('aria-expanded', String(!f.hidden)); if (!f.hidden) f.querySelector('input').focus(); };
  f.onsubmit = async e => { e.preventDefault(); const [u, k] = f.querySelectorAll('input'); if (!u.value.trim()) return say('Paste the meeting link first.', true); if (await go(f.querySelector('.yes'), 'Sending her...', { action: 'meet', url: u.value.trim(), talk: k.checked })) { f.hidden = true; u.value = ''; } };
  // On a person's details: have her call them.
  const esc = x => String(x || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  window.ZaraCallBox = q => { const us = /boss|team/.test(q.role), n = esc(String(q.name || 'them').split(' ')[0]); return !window.ZaraData().boss || !q.phone || q.opted ? '' : `<form class="zcb" data-dial="${+q.id}"><b>Have Zara call ${n}</b><label>What it’s about<input name="why" maxlength="160" autocomplete="off" placeholder="Checking in on the 5 owners"></label>${us ? '' : `<label class="ck"><input type="checkbox" name="ok">${n} said a call from Zara is OK</label>`}<button class="b2">Call ${n}</button><p role="status"></p></form>`; };
  document.addEventListener('submit', async e => { const x = e.target.closest('.zcb'); if (!x) return; e.preventDefault(); const t = x.querySelector('button'), o = x.querySelector('p'), was = t.textContent; t.disabled = true; t.textContent = 'Calling...'; try { o.textContent = (await window.ZaraApi({ action: 'dial', id: +x.dataset.dial, why: x.why.value, ok: x.ok ? x.ok.checked : true })).said; } catch (r) { o.textContent = r.message; } t.disabled = false; t.textContent = was; });
})();
