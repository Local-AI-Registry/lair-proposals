/* Turns what Zara writes into a real page. Used by the review page, the jobs page, shared files and her cabinet. */
window.ZDoc = (() => {
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
/* 1 block per heading, list item or paragraph. Each keeps its own text, so any block can be changed without touching the rest. */
let given = null; const use = B => { given = B; };
function blocks(body) {
  if (given) return given;
  const L = String(body || '').replace(/\r/g, '').split('\n'), out = []; let gap = 0;
  const marked = L.some(l => /^## /.test(l)), short = l => l && l.length < 48 && l.split(' ').length <= 7 && !/[.!?:,;]$/.test(l) && !/^\s*\u2022/.test(l);
  L.forEach((l, i) => { if (!l.trim()) { gap++; return; }
    const prev = !i || !L[i - 1].trim(), h = marked ? /^## /.test(l) : short(l.trim()) && prev && (L[i + 1] || '').trim();
    out.push({ raw: l, nl: out.length ? gap + 1 : 0, k: h ? 'h' : /^\s*\u2022/.test(l) ? 'li' : 'p', in: /^\s{2,}\u2022/.test(l) }); gap = 0; });
  return out;
}
const join = B => B.map((b, i) => '\n'.repeat(i ? b.nl : 0) + b.raw).join('');
const text = b => b.raw.replace(/^## /, '').replace(/^\s*\u2022\s*/, '').trim();
const put = (b, t) => (b.k === 'h' && /^## /.test(b.raw) ? '## ' : b.k === 'li' ? (b.in ? '  ' : '') + '\u2022 ' : '') + t.trim();
const link = t => t.replace(/\b((?:https:\/\/)?(?:[a-z0-9-]+\.)*(?:localairegistry|lumiscognition)\.com(?:\/[^\s<]*)?)/gi, u => `<a href="${/^https/.test(u) ? u : 'https://' + u}" target="_blank" rel="noopener">${u}</a>`);
const tel = t => t.replace(/\((\d{3})\) (\d{3})-(\d{4})/g, (m, a, b, c) => `<a href="sms:+1${a}${b}${c}">${m}</a>`);
/* a question with tap choices. Her pick is already on, and "Something else" opens a box to type in. */
// "No one" and "Not sure" can't sit next to a real pick. These answers stand alone.
const SOLO = /^(no one\b(?! slips)|nobody\b|none\b|nothing\b|not sure|i.m not sure|i don.t know|everyone\b|anyone,|all of (them|these|the above)|it doesn.t matter)/i;
function picks(g, have = '') {
  const got = have ? have.split('; ') : null, on = got ? g.opts.flatMap((x, i) => got.includes(x.t) ? [i] : []) : g.pick || [], own = got ? got.filter(v => !g.opts.some(x => x.t === v)).join('; ') : '', hers = g.pick || [];
  const b = (x, i) => `<button type="button" role="${g.many ? 'checkbox' : 'radio'}" aria-checked="${on.includes(i) && !(own && !g.many)}" data-o="${i}"${g.many && SOLO.test(x.t) ? ' data-solo' : ''}><i></i><span>${!g.many && hers.includes(i) ? '<em>Zara’s pick</em>' : ''}<b>${esc(x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ''}</span></button>`;
  return `<div class="pk" data-slot="${esc(g.slot)}"${g.many ? ' data-many' : ''}${on.length || own ? '' : ' data-none'}><p class="pkq" id="k${esc(g.slot).replace(/\W/g, '')}">${esc(g.q)}${g.many ? '<small>Tap all that fit</small>' : ''}</p><div role="${g.many ? 'group' : 'radiogroup'}" aria-label="${esc(g.q)}">${g.opts.map(b).join('')}<button type="button" role="${g.many ? 'checkbox' : 'radio'}" aria-checked="${!!own}" data-o="x"><i></i><span><b>Something else</b></span></button></div><textarea rows="2" aria-label="Your own answer" placeholder="Type it here"${own ? '' : ' hidden'}>${esc(own)}</textarea></div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest?.('.pk [data-o]'); if (!t) return; const k = t.closest('.pk'), on = t.getAttribute('aria-checked') === 'true', ta = k.querySelector('textarea'), many = 'many' in k.dataset; k.dataset.hit = 1;
  if (!many) k.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-checked', b === t)); else { t.setAttribute('aria-checked', !on); if (!on) k.querySelectorAll('[data-o]').forEach(b => { if (b !== t && ('solo' in t.dataset || 'solo' in b.dataset)) b.setAttribute('aria-checked', 'false'); }); }
  const x = k.querySelector('[data-o=x]').getAttribute('aria-checked') === 'true'; ta.hidden = !x; if (x && t.dataset.o === 'x') ta.focus();
});
/* every answer on the page: tapped, typed or both */
const vals = root => Object.fromEntries([...root.querySelectorAll('.pk,textarea[data-slot]')].map(k => [k.dataset.slot, k.matches('textarea') ? k.value.trim() : [...k.querySelectorAll('[aria-checked=true]')].map(b => b.dataset.o === 'x' ? k.querySelector('textarea').value.trim() : b.querySelector('b').textContent).filter(Boolean).join('; ')]).filter(x => x[1]));
/* line starters become designed blocks. The words stay in the text, so typing still works. */
const KEY = [[/^(Say):\s/i, 'say'], [/^(They say):\s/i, 'they'], [/^(Why):\s/i, 'why'], [/^(Tip):\s/i, 'tip'], [/^(Watch for):\s/i, 'wat'], [/^(Ask next):\s/i, 'nxt'], [/^(Time):\s/i, 'tim'], [/^([1-5]):\s/, 'sc']];
const key = t => { for (const [re, k] of KEY) { const m = t.match(re); if (m) return [k, m[0], m[1]]; } return null; };
function html(body, o = {}) {
  let s = '', ul = 0; const B = blocks(body), cl = () => { if (ul) { s += '</ul>'; ul = 0; } };
  B.forEach((b, i) => { let t = esc(text(b)); t = t.replace(/\[([^\]]{2,})\]/g, (m, w) => o.slots?.some(g => esc(g.slot) === m && g.opts) ? picks(o.slots.find(g => esc(g.slot) === m)) : o.slots?.some(g => esc(g.slot) === m) ? `<textarea class="fillin" rows="2" data-slot="${m}" placeholder="${w[0].toUpperCase() + w.slice(1)}" aria-label="${w}"></textarea>` : o.edit ? `<mark>${m}</mark>` : `<mark>${w}</mark>`); if (!o.edit) t = tel(link(t));
    const at = o.edit ? ` data-b="${i}" contenteditable="true" spellcheck="true"` : o.tap ? ` data-b="${i}" tabindex="0" role="button"` : '';
    const kk = b.k !== 'h' && !t.includes('class="pk"') && key(text(b));
    if (kk) { cl(); s += `<div class="kb k-${kk[0]}${kk[0] === 'sc' ? ' s' + kk[2] : ''}"${at}><b>${kk[0] === 'sc' ? `${kk[2]}<s>: </s>` : kk[1]}</b>${t.slice(esc(kk[1]).length)}</div>`; return; }
    if (b.k === 'li') { if (!ul) { s += '<ul>'; ul = 1; } s += `<li${at}${b.in ? ' class="in"' : ''}>${t}</li>`; return; }
    if (t.includes('class="pk"')) { cl(); s += t; return; } if (o.slots?.some(g => g.q === text(b))) { cl(); return; }
    cl(); s += b.k === 'h' ? `<h2${at}${/\?$/.test(text(b)) ? ' class="qh"' : ''}>${t}</h2>` : `<p${at}${i === 0 ? ' class="lead"' : ''}>${t}</p>`; });
  cl(); return s;
}
/* a topical map reads as cards: 1 topic each, its pages inside */
function map(body, o) { const h = html(body, o); return h.includes('<h2') ? h.replace(/<h2/g, (m, i) => (h.indexOf('<h2') === i ? '' : '</section>') + '<section class="tcard"><h2') + '</section>' : h; }
/* a job post reads as the real job page */
const job = (j, o = {}) => `<article class="job"><p class="co"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 22 21h-6.2L12 13.6 8.2 21H2z" fill="#1F4FE0"/><path d="M12 2l2.7 5.1H9.3z" fill="#FF5A3C"/></svg>Local AI Registry</p><h1${o.edit ? ' data-title contenteditable="true"' : ''}>${esc(j.title)}</h1><p class="tags"><span>Work from anywhere in the U.S.</span><span>1099 partner</span><span>Your own hours</span></p><div class="zd">${html(j.body, o)}</div></article>`;
/* founders on the piece? their faces go on top */
const CAST = { steve: ['Steve Lee', 'Co-founder and CEO, Local AI Registry'], aneesh: ['Aneesh Patel, PharmD', 'Co-founder and CEO, Lumis Cognition'] }, art = new URL('art/', document.currentScript?.src || location.href).href;
const faces = c => (c || []).some(k => CAST[k]) ? `<div class="cast" contenteditable="false">${c.filter(k => CAST[k]).map(k => `<figure><img src="${art}${k}.webp" alt="${CAST[k][0]}"><figcaption><b>${CAST[k][0]}</b><span>${CAST[k][1]}</span></figcaption></figure>`).join('')}</div>` : '';
const LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 22 21h-6.2L12 13.6 8.2 21H2z" fill="#1F4FE0"/><path d="M12 2l2.7 5.1H9.3z" fill="#FF5A3C"/></svg>';
/* an interview guide keeps score: tap 1 to 5 under each question */
function score(h) {
  const d = document.createElement('div'); d.innerHTML = h; const hs = [...d.querySelectorAll('h2')], Q = hs.filter(x => { let n = x.nextElementSibling; while (n && n.tagName !== 'H2') { if (n.classList.contains('k-sc')) return true; n = n.nextElementSibling; } return false; }); if (Q.length < 2) return h;
  Q.forEach((x, i) => { let n = x; while (n.nextElementSibling && n.nextElementSibling.tagName !== 'H2') n = n.nextElementSibling; x.classList.add('qn'); x.dataset.n = i + 1;
    n.insertAdjacentHTML('afterend', `<div class="scr" contenteditable="false" data-q="${i}"><span>Their score</span><div role="radiogroup" aria-label="Score for question ${i + 1}">${[1, 2, 3, 4, 5].map(v => `<button type="button" role="radio" aria-checked="false" data-sc="${v}">${v}</button>`).join('')}</div></div>`); });
  const bar = +(d.textContent.match(/([345])(?:\.0)? out of 5/) || [])[1] || 4;
  d.insertAdjacentHTML('beforeend', `<div class="tot" contenteditable="false" data-bar="${bar}" data-of="${Q.length}"><small>Score card</small><b>Tap a score under each question</b><span>${bar} or more on average is a yes.</span><button type="button" data-scx hidden>Start over for the next person</button></div>`);
  return d.innerHTML;
}
document.addEventListener('click', e => {
  const t = e.target.closest?.('[data-sc],[data-scx]'); if (!t) return; const pc = t.closest('.pc'), T = pc.querySelector('.tot');
  if ('scx' in t.dataset) pc.querySelectorAll('[data-sc]').forEach(b => b.setAttribute('aria-checked', 'false')); else t.parentElement.querySelectorAll('[data-sc]').forEach(b => b.setAttribute('aria-checked', String(b === t)));
  const v = [...pc.querySelectorAll('[data-sc][aria-checked=true]')].map(b => +b.dataset.sc), n = +T.dataset.of, avg = v.reduce((a, b) => a + b, 0) / (v.length || 1), done = v.length === n, yes = avg >= +T.dataset.bar;
  T.className = 'tot' + (done ? yes ? ' y' : ' n' : ''); T.querySelector('b').textContent = !v.length ? 'Tap a score under each question' : done ? `${avg.toFixed(1)} out of 5. ${yes ? 'That’s a yes.' : 'Not this time.'}` : `${avg.toFixed(1)} so far, ${v.length} of ${n} scored`; T.querySelector('button').hidden = !v.length;
});
const any = (f, o = {}) => f.type === 'Job post' ? job(f, o) : `<article class="pc${/^(Plan|Topical map)$/.test(f.type) ? '' : ' rich'}"><p class="co" contenteditable="false">${LOGO}Local AI Registry<em>${esc(f.type === 'Draft' ? 'From Zara' : f.type === 'Plan' ? 'Quick questions' : f.type || '')}</em></p><h1${o.edit ? ' data-title contenteditable="true"' : ''}>${esc(f.title)}</h1>${faces(f.cast)}<div class="zd${f.type === 'Topical map' ? ' tm' : ''}">${f.type === 'Topical map' ? map(f.body, o) : f.type === 'Interview guide' ? score(html(f.body, o)) : html(f.body, o)}</div></article>`;
/* word by word: what's new and what's gone */
function diff(a, b) {
  const A = a.match(/\s+|[^\s]+/g) || [], B = b.match(/\s+|[^\s]+/g) || [], n = A.length, m = B.length; if (n * m > 4e6) return esc(b);
  const T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = A[i] === B[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  let i = 0, j = 0, s = '', k = '', buf = ''; const fl = () => { if (buf) s += k ? (buf.trim() ? `<${k}>${esc(buf)}</${k}>` : k === 'ins' ? esc(buf) : '') : esc(buf); buf = ''; }, add = (t, w) => { if (k !== w) { fl(); k = w; } buf += t; };
  while (i < n || j < m) { if (i < n && j < m && A[i] === B[j]) { add(A[i], ''); i++; j++; } else if (i < n && (j >= m || T[i + 1][j] >= T[i][j + 1])) add(A[i++], 'del'); else add(B[j++], 'ins'); }
  fl(); return s.replace(/## /g, '');
}
return { picks, vals, esc, use, blocks, join, text, put, html, any, job, diff };
})();
