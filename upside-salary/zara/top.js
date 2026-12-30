/* The top bar, shared by every Sales Ops page. It works like iCloud: a plus, an app grid and a face.
   The grid is your agents: they're the apps. The face is the agent you're with, and everything about her is behind it.
   LumisTop.mount(el, {base, api, spa}) draws it once. LumisTop.set({...}) updates it: at, title, boss, badge, status, me. */
window.LumisTop = (() => {
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const G = { scr: 'M4 5h16v11H4zM2.500 19.500h19', home: 'M4 11.500L12 4.500l8 7M6 10v9.500h4.500V14h3v5.500H18V10', tray: 'M4 13l2.500-8h11L20 13v6H4zM4 13h4.500c.4 2 1.700 3 3.500 3s3.100-1 3.500-3H20', card: 'M4 6h16v13H4zM9 13.200a2.100 2.100 0 1 0 0-4.200 2.100 2.100 0 0 0 0 4.200zM5.800 17c.5-1.700 1.700-2.500 3.200-2.500s2.700.8 3.200 2.500M15 10.500h2.500M15 14h2.500M8 3.500v2.500M16 3.500v2.500', cab: 'M5 3.500h14v17H5zM5 12h14M10 7.700h4M10 16.200h4', list: 'M10 6h10M10 12h10M10 18h10M4 6l1.200 1.200L7.500 5M4 12l1.200 1.200L7.500 11M4 18l1.200 1.200L7.500 17', goal: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12 12.600a.6.6 0 1 0 0-1.200.6.6 0 0 0 0 1.200z', pipe: 'M4 5h16l-6 7.500V19l-4 1.500v-8z', jobs: 'M4 8h16v11H4zM9 8V5.500h6V8M4 13h16M12 12v2.500', cv: 'M6 3.500h12v17H6zM12 10a1.900 1.900 0 1 0 0-3.800A1.900 1.900 0 0 0 12 10zM9 13.500c.5-1.300 1.600-2 3-2s2.500.7 3 2M9 17h6', book: 'M12 6.500C10 5 7.500 4.500 4 4.500v13.500c3.500 0 6 .5 8 2 2-1.500 4.500-2 8-2V4.500c-3.500 0-6 .5-8 2zM12 6.500V20', pen: 'M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3M13 20h7', key: 'M8 16a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12.500 11.500H21M17 11.500v4M20.500 11.500v3', star: 'M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z', pay: 'M3.500 6.500h17v11h-17zM12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM6.500 9.500v5M17.500 9.500v5', gear: 'M4 7h9M17 7h3M4 12h3M11 12h9M4 17h10M18 17h2M15 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', person: 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 20c.8-4 3.600-6 7-6 1.300 0 2.500.3 3.500.8M18 14v6M15 17h6', chat: 'M20 11.500a7.500 7.500 0 0 1-11 6.600L4 19.500l1.400-4.600A7.500 7.500 0 1 1 20 11.500z', ok: 'M5 12.500l4.500 4.500L19 7.500', plus: 'M12 8v8M8 12h8M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z' };
const C = { blue: ['#5a97ff', '#1f5be0'], red: ['#ff8a70', '#d63b22'], amber: ['#ffc45c', '#dd8410'], slate: ['#8a97b5', '#4c5875'], green: ['#4fd08d', '#17864f'], purple: ['#a88bff', '#6a47d6'], teal: ['#46cbd0', '#0f8189'], ink: ['#5a5f6d', '#23262e'] };
const tile = (g, c, n) => `<i class="lt-i" style="--a:${C[c][0]};--b:${C[c][1]}">${svg(G[g])}${n ? `<em class="lt-n">${n}</em>` : ''}</i>`;
// Agents are the apps: each one runs a whole side of the business. Everything about 1 agent sits behind her face.
const SET = [['resume', 'Resume', 'cv', 'Who she is, her hours'], ['book', 'Culture book', 'book', 'How she acts, goals, rules'], ['files', 'Cabinet', 'cab', 'Everything she made or signed'], ['keys', 'Keys', 'key', 'What she can open'], ['payroll', 'Payroll', 'pay', 'What she costs']], OWN = ['owner', 'Back office', 'gear', 'Only you and Aneesh'];
const NEW = [['person', 'Add a person', 'person', 'amber'], ['msg', 'Give Zara a job', 'chat', 'blue', 1]];
const TITLE = { ...Object.fromEntries([...SET, OWN].map(x => [x[0], x[1]])), day: '', needs: 'Needs you', pipe: 'Pipeline', people: 'Contacts', screen: 'Her screen', todo: 'Her week', goals: 'Goals', diary: 'Rules', review: 'Reviews' };
let el = null, o = {}, s = { at: 'day', badge: 0 }, open = '', team = null;
const url = k => k === 'day' ? o.base : k === 'people' ? o.base + '?f=all' : o.base + '?v=' + k;
const link = (k, h, x = '') => `<a href="${url(k)}" data-go="${k}"${s.at === k ? ' aria-current="page"' : ''}${x}>${h}</a>`;
const sets = () => s.boss && !s.cust ? [...SET, OWN] : SET;
const P = {
  new: () => `<h2>Create new</h2><ul class="lt-r">${NEW.filter(x => !x[4] || s.boss).map(([k, t, g, c]) => `<li>${/^(person|msg)$/.test(k) ? `<a href="${o.base}?new=${k}" data-new="${k}">` : `<a href="${url(k)}" data-go="${k}">`}${tile(g, c)}<span>${t}</span></a></li>`).join('')}</ul>`,
  apps: () => `<h2>Your agents</h2><div class="lt-g lt-ag">${(team?.length ? team : [{ id: 'zara', name: 'Zara Fontaine', job: 'Sales operations' }]).map(a => { const z = a.id === 'zara', h = `<i class="lt-pic"><img src="${z ? o.base + '../zara.jpg' : o.base + 'art/' + esc(a.id) + '.webp'}" alt="">${z && s.badge ? `<em class="lt-n">${s.badge}</em>` : ''}</i><span><b>${esc(a.name.split(' ')[0])}</b><small>${esc(a.lock ? 'Not ready' : a.job)}</small></span>`; return a.lock ? `<div class="lt-no">${h}</div>` : `<a href="${z ? o.base : o.base + '../' + esc(a.id) + '/'}"${z ? ' data-go="day" aria-current="true"' : ''}>${h}</a>`; }).join('')}</div>`,
  me: () => `<div class="lt-h"><img src="${o.base}../zara.jpg" alt=""><b>Zara Fontaine</b><p>${esc(s.status || 'Sales Ops Director')}</p></div><ul class="lt-r">${sets().map(([k, t, g, d]) => `<li>${link(k, `<i class="lt-gl">${svg(G[g])}</i><span><b>${t}</b><small>${d}</small></span>`)}</li>`).join('')}</ul><div class="lt-f"><p>Signed in as<b>${esc(s.me?.name || s.me?.email || 'you')}</b></p><button type="button" data-out>Sign out</button></div>`
};
function pop(k) {
  const was = open; open = k === open ? '' : k || ''; el.querySelectorAll('[data-pop]').forEach(b => b.setAttribute('aria-expanded', String(b.dataset.pop === open)));
  const b = el.querySelector('.lt-p'); b.hidden = !open; if (open) { b.innerHTML = P[open](); b.scrollTop = 0; b.setAttribute('aria-label', { new: 'Create new', apps: 'Your agents', me: 'Zara’s settings' }[open]); } else if (was && b.contains(document.activeElement)) el.querySelector(`[data-pop=${was}]`)?.focus();
}
function mount(at, opt) {
  o = opt; el = document.createElement('header'); el.className = 'lt';
  el.innerHTML = `<a class="lt-l" href="${o.base}" data-go="day" aria-label="Home"><i>${MARK}</i><b>Lumis</b><span></span></a><button type="button" class="lt-b" data-pop="new" aria-label="Create new" aria-expanded="false">${svg(G.plus)}</button><button type="button" class="lt-b gd" data-pop="apps" aria-label="Your agents" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true">${[5, 12, 19].map(y => [3.800, 9.300, 14.700, 20.200].map(x => `<rect x="${x - 1.500}" y="${y - 1.500}" width="3" height="3" rx=".8"/>`).join('')).join('')}</svg><em class="lt-n" hidden></em></button><button type="button" class="lt-b lt-me" data-pop="me" aria-label="Zara’s settings" aria-expanded="false"><img src="${o.base}../zara.jpg" alt=""></button><div class="lt-p" role="dialog" hidden></div>`;
  at.replaceWith(el);
  // On her page a tap changes the view right away. Everywhere else, and with Command held, it's a plain link.
  el.addEventListener('click', e => { const t = e.target.closest('a,button'); if (!t) return; if (t.dataset.pop) return pop(t.dataset.pop); if ('out' in t.dataset) { pop(''); return o.out?.(); }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return e.stopPropagation(); const n = t.dataset.new; if (n && o.make?.(n)) e.preventDefault(); if (t.dataset.go && o.spa) e.preventDefault(); if (t.closest('.lt-p')) pop(''); });
  document.addEventListener('pointerdown', e => { if (open && !el.querySelector('.lt-p').contains(e.target) && !e.target.closest?.('[data-pop]')) pop(''); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { e.stopPropagation(); const w = open; pop(''); el.querySelector(`[data-pop=${w}]`).focus(); } }, true);
  set({});
}
function set(x) {
  Object.assign(s, x); if (!el) return; const t = s.title ?? TITLE[s.at] ?? ''; el.querySelector('.lt-l span').textContent = t;
  const n = el.querySelector('.gd .lt-n'); n.hidden = !s.badge; n.textContent = s.badge || ''; el.querySelector('.gd').setAttribute('aria-label', s.badge ? `Your agents. ${s.badge} waiting on you` : 'Your agents'); el.querySelector('.lt-me').classList.toggle('lt-on', !!s.status); el.querySelector('.lt-me').classList.toggle('late', s.tone === 'late'); el.querySelector('.lt-me').classList.toggle('off', s.tone === 'off');
  if (!team && s.me && o.api) { team = []; o.api('ob-agents').then(j => { team = j.agents || []; if (open === 'apps') { open = ''; pop('apps'); } }).catch(() => { team = null; }); }
}
const MARK = '<svg viewBox="14 10 76 76" aria-hidden="true"><path d="M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z" fill="#1F4FE0"/><path d="M14 86 L14 66 L34 86 Z" fill="#FF5A3C"/></svg>';
return { mount, set, TITLE, sets };
})();
