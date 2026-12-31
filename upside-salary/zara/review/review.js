(() => {
const API = 'https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-zara-review', r = new URLSearchParams(location.search).get('r') || '', doc = new URLSearchParams(location.search).get('d') || '', $ = q => document.querySelector(q), E = ZDoc.esc, d = $('#d');
let who = ''; try { who = (doc && localStorage.getItem('zwho')) || ''; } catch (e) {}
let V = null, B = [], notes = [], show = false, auto = false, busy = false, err = '', said = '', on = null, dirty = false, saving = null, tm = 0;
const api = (action, x = {}) => fetch(API, { method: 'POST', body: JSON.stringify({ ...(doc ? { doc, who } : { r }), action, ...x }) }).then(async s => { const j = await s.json().catch(() => ({})); if (!s.ok || j.error) throw Error(j.error || 'That didn’t go through. Try again.'); return j; });
const day = t => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), one = s => (s || '').split(' ')[0];
const KIND = { plan: 'plans', job: 'job posts', pay: 'pay ideas', draft: 'pieces you ask for' };
const set = v => { V = v; B = ZDoc.blocks(V.body); }, isQ = () => V.ask?.type === 'q', plan = () => V.type === 'Plan', edits = () => (V.edit ?? V.boss) && !isQ() && !plan() && !show;
function draw() {
  const a = V.ask, q = isQ(), can = V.boss && a && !q, G = q || (a && plan()) ? a.gaps : null; document.title = V.title + ' | From Zara'; const Q4 = plan(), pd = Q4 && !a, sg = V.shared ? '' : `<nav class="bk"><a href="../?v=day"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Zara’s desk</a>${V.more ? `<a href="${E(V.more.url)}">${V.more.n} more waiting</a>` : ''}</nav>`;
  const top = `<div class="tp"><img src="../../zara.jpg" alt=""><div><b>${q ? `Zara has ${a.gaps.length === 1 ? 'a question' : a.gaps.length + ' questions'}` : a && plan() ? `${a.gaps?.length || 'A few'} quick question${a.gaps?.length === 1 ? '' : 's'}` : pd ? 'Thanks for the answers' : a ? 'Needs your yes' : V.shared ? E(V.who) : 'From Zara'}</b><span>${V.shared ? '<button type="button" id="nw">Not you?</button>' : plan() ? E(V.title.replace(/^Plan: /, 'For the ')) : E(V.type === 'Draft' ? 'Piece' : V.type) + ', version ' + V.ver}</span></div>${V.base && !plan() ? `<button type="button" id="ch" aria-pressed="${show}">What changed</button>` : ''}</div>`;
  const doc = show && V.base ? `<article class="pc"><h1>Since version ${V.base.ver}</h1><div class="df">${ZDoc.diff(V.base.body, V.body)}</div></article>` : pd ? '' : ZDoc.any(Q4 ? { ...V, title: V.title.replace(/^Plan: (.)/, (m, c) => 'Help me write the ' + c), body: V.body.split('## Rules I checked')[0].replace(/## My picks\n?/, '') } : V, { edit: edits(), tap: !edits() && !q && !show && !plan(), slots: G });
  const rules4 = Q4 && a && /## Rules I checked/.test(V.body) ? `<details class="nx"><summary>Rules I’ll follow</summary><div class="zd">${ZDoc.html(V.body.split('## Rules I checked')[1])}</div></details>` : '', go2 = V.shared ? '' : `<section class="nx nxg"><h3>${V.more ? 'Next up' : 'That’s everything for now'}</h3>${V.more ? `<p>${E(V.more.title)}</p><a class="go b" href="${E(V.more.url)}">Open the next one</a>` : ''}<a class="go${V.more ? '' : ' b'}" href="../?v=day">Back to Zara’s desk</a></section>`;
  const steps = l => `<ol>${l.map(x => `<li>${E(x)}</li>`).join('')}</ol>`;
  const after = said || V.done || pd ? `<section class="nx ok"><h3>${pd ? 'I’m on it' : V.done && !said ? `${E(one(V.done.by))} said yes` : 'Done'}</h3>${said || pd ? `<p>${E(said || 'I’m writing it with your answers. I’ll text you when it’s ready to read.')}</p>` : steps(V.next)}${V.live ? `<a class="go b" href="${E(V.live)}" target="_blank" rel="noopener">See the live page</a><button type="button" class="go" id="cp">Copy the link</button><a class="go" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(V.live)}" target="_blank" rel="noopener">Share on my LinkedIn</a>` : ''}</section>`
    : can ? `<section class="nx"><h3>${plan() ? 'When you say go' : 'When you approve'}</h3>${steps(V.next)}<button type="button" class="sw" role="switch" aria-checked="${auto}" id="sw"><span>Skip the ask next time<small>She’ll do ${KIND[V.kind]} without asking. Turn it off in her culture book.</small></span><i></i></button></section>` : '';
  const vs = V.vers.length > 1 ? `<section class="nx"><h3>Versions</h3><ul class="vs">${V.vers.map(v => `<li><b>Version ${v.ver}</b><span>${E(one(v.by || 'Zara'))}, ${day(v.at)}</span></li>`).join('')}</ul></section>` : '';
  $('#m').innerHTML = sg + top + (edits() ? '<p class="tip" id="sv" role="status" style="padding:0 10px 14px">Tap any words and type. It saves as you go.</p>' : '') + doc + (!edits() && !q && !show && !plan() ? '<p class="tip">Tap any line to comment.</p>' : '') + rules4 + after + (V.better && !said ? '<section class="nx"><h3>I’ve learned more since this</h3><p>I can redo it with everything you’ve taught me. This version stays saved.</p><button type="button" class="go b" id="bt">Make it better</button></section>' : '') + (said || V.done || pd || !a ? go2 : '') + (V.cmts?.length ? `<section class="nx cm"><h3>Comments</h3><ul>${V.cmts.map(c => `<li><b>${E(c.by)}</b><time>${day(c.at)}</time>${c.on ? `<q>${E(c.on)}</q>` : ''}<p>${E(c.t)}</p></li>`).join('')}</ul></section>` : '') + (plan() || isQ() ? '' : '<section class="nx"><button type="button" class="go s" id="pdf">Save as a PDF</button></section>') + vs + '<p class="priv">' + (V.shared ? 'The team can see who opens this and how much they read.' : 'Zara can see when you open this and how much you read.') + '</p>';
  for (const [k, v] of Object.entries(a?.have || {})) { const g = G?.find(x => x.slot === k && x.opts), e = g && [...document.querySelectorAll('.pk')].find(x => x.dataset.slot === k); if (e) { e.outerHTML = ZDoc.picks(g, v); continue; } const i = [...document.querySelectorAll('.fillin')].find(x => x.dataset.slot === k); if (i) i.value = v; }
  mark(); bar();
}
const mark = () => notes.forEach(n => n.b != null && $(`[data-b="${n.b}"]`)?.classList.add('nt'));
function bar() {
  const a = V.ask, b = $('#bar'), D = busy ? ' disabled' : ''; let h = '', tip = '';
  if (on != null) h = `<button type="button" id="ln">${V.shared ? 'Comment' : 'Leave a note'}</button><button type="button" class="b" id="dn">Done</button>`;
  else if (notes.length) h = `<button type="button" id="cl"${D}>Clear</button><button type="button" class="b" id="sn"${D}>${V.shared ? 'Post' : 'Send'} ${notes.length} ${V.shared ? 'comment' : 'note'}${notes.length > 1 ? 's' : ''}</button>`;
  else if (isQ()) h = (V.boss ? `<button type="button" id="pk"${D}>You pick, Zara</button>` : '') + `<button type="button" class="b" id="an"${D}>Send answer${a.gaps.length > 1 ? 's' : ''}</button>`;
  else if (a && V.boss && plan()) { h = `<button type="button" id="nt"${D}>Add a note</button><button type="button" class="b" id="ys"${D}>${busy ? 'Working' : 'Looks good, go'}</button>`; }
  else if (a && V.boss) h = `<button type="button" id="nt"${D}>Ask Zara to fix it</button><button type="button" class="b" id="ys"${D}>${busy ? 'Working' : 'Approve'}</button>`;
  else if (!said && !plan()) h = `<button type="button" id="nt"${D}>${V.shared ? 'Leave a comment' : V.live ? 'Ask Zara to change it' : 'Leave a note'}</button>`;
  b.hidden = !h && !err; b.firstElementChild.innerHTML = (err ? `<p role="alert">${E(err)}</p>` : tip ? `<p class="pic">${tip}</p>` : '') + h;
}
/* typing goes straight into the page */
const sv = (t, bad) => { const s = $('#sv'); if (s) { s.textContent = t || 'Tap any words and type. It saves as you go.'; s.classList.toggle('bad', !!bad); } };
const words = e => e.innerText.replace(/\u00a0/g, ' ').replace(/\s*\n\s*/g, ' ').trim();
function pull() { document.querySelectorAll('[data-b][contenteditable]').forEach(e => { const b = B[+e.dataset.b]; if (b) b.raw = ZDoc.put(b, words(e)); }); const t = $('[data-title]'); return { title: t ? words(t) || V.title : V.title, body: ZDoc.join(B.filter(b => ZDoc.text(b))) }; }
async function save() {
  clearTimeout(tm); if (saving) await saving; if (!dirty) return true; dirty = false; const x = pull(); if (x.body === V.body && x.title === V.title) { sv(''); return true; } sv('Saving');
  saving = api('save', { ver: V.ver, ...x }).then(j => { V = { ...(j.title ? j : { ...V, ver: j.ver || V.ver }), body: x.body, title: x.title }; sv(dirty ? 'Saving' : 'Saved'); return true; }).catch(e => { dirty = true; sv('Not saved', true); err = e.message; bar(); return false; }); const ok = await saving; saving = null; return ok;
}
const touch = () => { dirty = true; err = ''; sv('Saving'); clearTimeout(tm); tm = setTimeout(save, 1400); };
const focusAt = (e, end) => { if (!e) return; e.focus(); const s = getSelection(), g = document.createRange(); g.selectNodeContents(e); g.collapse(!end); s.removeAllRanges(); s.addRange(g); };
document.addEventListener('input', e => { if (e.target.isContentEditable) touch(); });
document.addEventListener('focusin', e => { if (e.target.dataset?.b && e.target.isContentEditable) { on = +e.target.dataset.b; bar(); } });
document.addEventListener('focusout', e => { if (e.target.isContentEditable) { if (re) return; if (dirty) save(); setTimeout(() => { if (!document.activeElement?.isContentEditable && !d.open) { on = null; bar(); } }, 150); } });
document.addEventListener('paste', e => { if (!e.target.closest?.('[contenteditable]')) return; e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ')); });
document.addEventListener('keydown', e => {
  const t = e.target; if (e.key === 'Enter' && t.dataset?.b && !t.isContentEditable) return sheet(+t.dataset.b); if (!t.isContentEditable || e.isComposing) return;
  if (e.key === 'Enter') { e.preventDefault(); if (!t.dataset.b) return t.blur(); pull(); const i = +t.dataset.b, b = B[i], s = getSelection().getRangeAt(0), g = document.createRange(); g.selectNodeContents(t); g.setStart(s.endContainer, s.endOffset); const rest = g.toString().trim(), all = words(t), li = b.k === 'li';
    if (rest) b.raw = ZDoc.put(b, all.slice(0, all.length - rest.length)); const n = { raw: '', nl: li ? 1 : 2, k: li ? 'li' : 'p', in: b.in }; n.raw = ZDoc.put(n, rest); B.splice(i + 1, 0, n); insert(i + 1); touch(); }
  if (e.key === 'Backspace' && t.dataset.b && !words(t) && B.length > 1) { e.preventDefault(); const i = +t.dataset.b; pull(); B.splice(i, 1); notes = notes.filter(n => n.b !== i).map(n => n.b > i ? { ...n, b: n.b - 1 } : n); insert(Math.max(0, i - 1), true); touch(); }
});
/* a new empty line has no words yet, so it's drawn from B and not from the saved text */
let re = false; function insert(i, end) { re = true; const y = scrollY, _ = ZDoc.use(B); const H = ZDoc.any({ ...V, title: words($('[data-title]')) || V.title }, { edit: true }); ZDoc.use(null); $('article').outerHTML = H; mark(); scrollTo(0, y); re = false; focusAt($(`[data-b="${i}"]`), end); }
const run = (p, then) => { busy = true; err = ''; bar(); p.then(j => { busy = false; if (j.said) said = j.said; then?.(j); if (j.title) set(j); draw(); }).catch(e => { busy = false; err = e.message; bar(); }); }, done = () => setTimeout(() => $('.nx.ok')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
/* a comment on a shared page posts right away, with their name */
async function post() { if (!await save()) return; run(api('notes', { notes }), () => { notes = []; setTimeout(() => $('.cm')?.scrollIntoView({ behavior: 'smooth', block: 'end' }), 80); }); }
function sheet(i) {
  const b = i != null && B[i], old = i != null && notes.find(n => n.b === i);
  d.innerHTML = `<form method="dialog"><h3>${V.shared ? 'Your comment' : b ? 'Note on this line' : plan() ? 'What should change?' : 'Tell Zara what to fix'}</h3>${b ? `<p style="color:#5d6372">${E(ZDoc.text(b).slice(0, 140))}</p>` : ''}<textarea id="no" rows="4" aria-label="Your note" placeholder="${b ? 'Like: too long, sounds stiff' : plan() ? 'Like: make it for Texas first' : 'Like: make it shorter and add the bonus'}">${E(old?.t || '')}</textarea><div class="r"><button type="button" id="dx">Cancel</button><button type="submit" class="b">${V.shared ? 'Post' : 'Add note'}</button></div></form>`;
  d.showModal(); $('#no').focus(); $('#dx').onclick = () => d.close();
  d.querySelector('form').onsubmit = e => { e.preventDefault(); const t = $('#no').value.trim(); notes = notes.filter(n => i == null || n.b !== i); if (t) notes.push({ b: i, p: b ? ZDoc.text(b) : '', t }); d.close(); if (t && V.shared) post(); };
}
d.addEventListener('close', () => { on = null; document.querySelectorAll('.nt').forEach(e => e.classList.remove('nt')); mark(); bar(); });
document.addEventListener('mousedown', e => { if (e.target.closest('#ln,#dn')) e.preventDefault(); });
document.addEventListener('click', async e => {
  if (!V) return; const t = e.target.closest('button,a,[data-b],.fillin'); if (t?.closest('.who')) return; if (!t || t.matches('a,.fillin,[data-o]') || d.contains(t) || t.isContentEditable) return;
  if (t.dataset.b) return sheet(+t.dataset.b);
  if (t.id === 'pdf') { if (await save()) print(); }
  if (t.id === 'nw') { if (!await save()) return; who = ''; start(); }
  if (t.id === 'dn') document.activeElement.blur();
  if (t.id === 'ln') { const i = on; if (dirty) save(); pull(); sheet(i); }
  if (t.id === 'ch') { if (!await save()) return; show = !show; if (show) set({ ...(await api('view')) }); draw(); scrollTo(0, 0); }
  if (t.id === 'bt') run(api('better').then(async j => ({ ...(await api('view')), said: j.said })), done);
  if (t.id === 'sw') { auto = !auto; t.setAttribute('aria-checked', auto); }
  if (t.id === 'nt') sheet(null);
  if (t.id === 'cl') { notes = []; draw(); }
  if (t.id === 'cp') navigator.clipboard.writeText(V.live).then(() => { t.textContent = 'Copied'; });
  const vals = ZDoc.vals(document);
  if (t.id === 'ys') { if (!await save()) return; run(api('yes', { auto, vals }).then(async j => ({ ...(await api('view')), said: j.said })), done); }
  if (t.id === 'sn' && V.shared) return post();
  if (t.id === 'sn') { if (!await save()) return; run(api('notes', { notes }).then(async j => ({ ...(await api('view')), said: j.said })), () => { notes = []; done(); }); }
  if (t.id === 'an') { if (!Object.keys(vals).length) { const n = $('.fillin,.pk'); n?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return n?.focus?.(); } run(api('answer', { vals })); }
  if (t.id === 'pk') run(api('answer', { pick: true, vals: {} }));
});
addEventListener('beforeunload', e => { if (dirty) { save(); e.preventDefault(); } });
/* how long they really read: only while it's on screen and they've moved in the last minute */
let sec = 0, dep = 0, act = Date.now(); for (const k of ['scroll', 'touchstart', 'pointerdown', 'keydown']) addEventListener(k, () => { act = Date.now(); }, { passive: true });
const deep = () => { const a = $('article'); if (a) { const b = a.getBoundingClientRect(); dep = Math.max(dep, Math.min(100, Math.round((innerHeight - 90 - b.top) / b.height * 100))); } };
const send = () => { if (sec && V) { fetch(API, { method: 'POST', keepalive: true, body: JSON.stringify({ ...(doc ? { doc, who } : { r }), action: 'seen', s: sec, d: dep, on: /iPhone|Android.*Mobile/.test(navigator.userAgent) ? 'phone' : /iPad|Android/.test(navigator.userAgent) ? 'tablet' : 'computer', tz: Intl.DateTimeFormat().resolvedOptions().timeZone }) }).catch(() => {}); sec = 0; } };
setInterval(() => { if (!V || document.hidden || Date.now() - act > 6e4) return; deep(); if (++sec >= 10) send(); }, 1000); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (dirty) save(); send(); } });
/* 1 link, many people: ask who it is first. It's the honor system. */
function pickWho(j) {
  V = null; $('#bar').hidden = true; document.title = j.title + ' | From Zara';
  $('#m').innerHTML = `<div class="who"><img src="../../zara.jpg" alt=""><h1>Who’s viewing?</h1><p>So we know who said what.</p>${j.pick.map(n => `<button type="button" data-n="${E(n)}">${E(n)}</button>`).join('')}<form><input id="wn" placeholder="Someone else" aria-label="Your name" maxlength="40" autocomplete="name"><button>Go</button></form></div>`;
  const go = n => { n = n.trim(); if (!n) return $('#wn').focus(); who = n; try { localStorage.setItem('zwho', n); } catch (e) {} start(); };
  $('.who').onclick = e => { const b = e.target.closest('[data-n]'); if (b) go(b.dataset.n); }; $('.who form').onsubmit = e => { e.preventDefault(); go($('#wn').value); };
}
const start = () => api('open').then(j => { if (j.pick) return pickWho(j); set(j); draw(); scrollTo(0, 0); }).catch(e => { $('#m').innerHTML = `<div class="wait"><img src="../../zara.jpg" alt=""><h1 style="font-size:28px;letter-spacing:-.04em">${E(/link/.test(e.message) ? 'This link doesn’t work anymore' : 'It didn’t load')}</h1><p>${E(/link/.test(e.message) ? 'Text Zara and she’ll send a new one.' : 'Nothing was lost. Refresh to try again.')}</p></div>`; });
start();
})();
