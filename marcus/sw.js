/* Offline helper for /marcus/. Pages: try the network, fall back to the saved copy after 2 seconds.
   Files: saved copy first. Prices and taken areas: always fresh when online. To retire it, ship a sw.js that only calls registration.unregister(). */
const V = 'marcus-12', SHELL = ['./', 'funnel.js?v=12', 'trip.js?v=12', 'fight.js?v=12', 'live.js?v=12', 'agent.js?v=12', 'wallet.js?v=12', 'fonts/bric800.woff2', 'fonts/capra.woff2', 'fonts/hanken.woff2', 'img/lair.svg', 'img/stamp.webp', 'img/phone.webp', 'taken.json'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('marcus-') && n !== V).map(n => caches.delete(n)))).then(() => clients.claim())));
const keep = async (key, r) => { if (r.ok && r.status === 200 && r.type === 'basic') { try { await (await caches.open(V)).put(key, r.clone()); } catch (e) {} } return r; };
const fresh = async (req, key, ms) => {
  const net = fetch(req).then(r => r.status >= 500 ? Promise.reject(r) : keep(key, r)), old = await caches.match(key);
  if (!old) return net; net.catch(() => {});
  return Promise.race([net.catch(() => old), new Promise(r => setTimeout(r, ms, old))]);
};
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(registration.scope).pathname) || q.headers.has('range')) return;
  if (q.mode === 'navigate') return e.respondWith(fresh(q, u.pathname, 2000));
  if (/\.json$|\.txt$/.test(u.pathname)) return e.respondWith(fresh(q, u.pathname, 2500));
  e.respondWith(caches.match(q).then(r => r || fetch(q).then(r => keep(q, r))));
});
// The page sends the full list of pictures and maps to keep, one at a time so it never crowds the line.
addEventListener('message', e => { if (Array.isArray(e.data?.keep)) e.waitUntil((async () => { const c = await caches.open(V); for (const u of e.data.keep) { const q = new URL(u, registration.scope); if (q.origin === location.origin && !(await c.match(q.href))) await fetch(q.href).then(r => keep(q.href, r)).catch(() => {}); } })()); });
