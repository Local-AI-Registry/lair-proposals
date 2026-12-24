/* Real visitors in the fight. OFF until ROOM has an address and key (a Supabase project's public Realtime key).
   Sends only a random number and a spot on the screen. Never a name, business or area.
   A test copy can point at a local stand-in with ?room=ws://localhost:PORT */
window.Live = (() => {
  const ROOM = { url: '', key: '' }, test = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get('room');
  const url = test || ROOM.url, on = !!url, id = Math.random().toString(36).slice(2, 10), T = 'realtime:marcus-fight', seen = new Map();
  let ws, ref = 0, joined = false, tries = 0, beat, want = false;
  const push = (event, payload, topic = T) => { if (ws?.readyState === 1) ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref) })); };
  const say = p => joined && push('broadcast', { type: 'broadcast', event: 'at', payload: { id, ...p } });
  const num = (v, a, b) => Math.max(a, Math.min(b, Number(v) || 0));
  function join() {
    want = true; if (!on || ws) return; try { ws = new WebSocket(url + (test ? '' : `/realtime/v1/websocket?apikey=${ROOM.key}&vsn=1.0.0`)); } catch (e) { return; }
    ws.onopen = () => push('phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } });
    ws.onmessage = m => { try { const d = JSON.parse(m.data); if (d.event === 'phx_reply' && d.topic === T && d.payload.status === 'ok' && !joined) { joined = true; tries = 0; say({}); }
      const p = d.event === 'broadcast' && d.payload?.payload; if (p && typeof p.id === 'string' && p.id !== id && (seen.has(p.id) || seen.size < 40)) { if (!seen.has(p.id)) say({}); if (p.bye) return seen.delete(p.id); const o = seen.get(p.id) || {}; seen.set(p.id, { x: o.x, y: o.y, t: Date.now(), play: 'x' in p, tx: num(p.x, 0, 1), ty: num(p.y, 0, 1), f: p.f < 0 ? -1 : 1, s: p.s ? 1 : 0 }); } } catch (e) {} };
    ws.onclose = () => { ws = null; joined = false; if (want && ++tries < 5) setTimeout(() => want && join(), 1500 * tries); }; ws.onerror = () => {};
    clearInterval(beat); beat = setInterval(() => { push('heartbeat', {}, 'phoenix'); if (!document.hidden) say({}); }, 5000);
  }
  const leave = () => { want = false; clearInterval(beat); say({ bye: 1 }); const w = ws; setTimeout(() => w?.close(), 100); seen.clear(); };
  addEventListener('pagehide', () => say({ bye: 1 }));
  const fresh = () => { const n = Date.now(); for (const [k, p] of seen) if (n - p.t > 12000) seen.delete(k); return [...seen.values()]; };
  return { on, join, leave, count: () => joined ? fresh().length : 0, gap: () => seen.size ? .16 * Math.max(1, seen.size / 5) : 2, send: p => say(p || {}),
    players: () => fresh().filter(p => p.play && Date.now() - p.t < 6000).map(p => { p.x ??= p.tx; p.y ??= p.ty; p.x += (p.tx - p.x) * .2; p.y += (p.ty - p.y) * .2; return p; }) };
})();
