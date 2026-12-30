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
    if (!t0) return; const secs = Math.round((Date.now() - t0) / 1000), said = lines.slice(-120); clearInterval(tick); t0 = 0; c = null; lines = [];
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
        onDisconnect: () => done(), onError: () => { p.textContent = 'The line is bad. Try again in a minute.'; }
      });
      t0 = Date.now(); paint('Hang up', '0:00'); tick = setInterval(() => { p.textContent = clock(); if (Date.now() - t0 > MAX) c?.endSession(); }, 1000);
    } catch (e) { c = null; t0 = 0; paint('Talk to Zara', /NotAllowed|Permission/i.test(e?.name + e?.message) ? 'Your mic is blocked. Allow it for this page, then try again.' : 'The call didn’t connect. Try again in a minute.'); }
    busy = false;
  });
})();
