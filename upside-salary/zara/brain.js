/* Her new brain, beside the old jobs. It only watches: it writes down what it would do, and nothing it writes is ever sent.
   The decisions come from brain.ts. This page only shows them, with what she really sent before the next one. */
window.ZaraBrain = (() => {
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const T = (d, o) => new Date(d).toLocaleString('en-US', { timeZone: 'America/Los_Angeles', ...o }), at = d => T(d, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
  const DO = { text: 'Text', email: 'Email', ask_boss: 'Ask you about', work: 'Work on' };
  let runs = null, got = 0, busy = '', bad = '', more = false;
  const would = m => `<li${m.stop ? ' class="no"' : ''}><b>${DO[m.do] || 'Text'} ${e(m.who)}</b><p>${e(m.say)}</p><small>${m.when !== 'now' && Date.parse(m.when) ? `${e(at(m.when))}. ` : ''}${e(m.why)}</small>${m.stop ? `<small class="st">Stopped. ${e(m.stop)}</small>` : ''}</li>`;
  const did = m => `<li><b>${m.ch === 'email' ? 'Emailed' : 'Texted'} ${e(m.who)}</b><p>${e(m.say)}</p><small>${e(at(m.at))}</small></li>`;
  const card = r => `<article class="brc"><time>${e(at(r.at))}</time><p class="see">${e(r.see)}</p>${r.clash.length ? `<div class="cla"><b>What doesn’t add up</b><ul>${r.clash.map(x => `<li>${e(x)}</li>`).join('')}</ul></div>` : ''}<div class="br2"><section><h4>New brain would</h4>${r.moves.length ? `<ul>${r.moves.map(would).join('')}</ul>` : '<p class="nil0">Write to no one.</p>'}</section><section><h4>Zara really sent</h4>${r.old.length ? `<ul>${r.old.map(did).join('')}</ul>` : '<p class="nil0">Nothing.</p>'}</section></div></article>`;
  const html = () => `<h3 class="h3">Her new brain</h3><p class="sub">It only watches for now. Nothing here gets sent.</p><div class="row"><button type="button" class="b2" data-brn="go"${busy ? ' disabled' : ''}>${busy || 'Think now'}</button></div>${bad ? `<p class="ok bad" role="alert">${e(bad)}</p>` : ''}${!runs ? (bad ? '' : '<p class="sub" role="status">Opening her notes</p>') : runs.length ? (more ? runs : runs.slice(0, 3)).map(card).join('') + (runs.length > 3 && !more ? `<div class="row"><button type="button" class="b2" data-brn="more">See ${runs.length - 3} more</button></div>` : '') : '<p class="sub">No notes yet. She thinks once an hour.</p>'}`;
  const show = () => { const b = document.getElementById('brn'); if (b) b.innerHTML = html(); };
  const load = go => { got = Date.now(); bad = ''; if (go) busy = 'Thinking'; show(); return window.ZaraApi({ action: 'brain', ...(go ? { go: true } : {}) }).then(j => { runs = j.runs || []; }).catch(x => { bad = x.message; }).then(() => { busy = ''; show(); }); };
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-brn]'); if (!b) return; if (b.dataset.brn === 'more') { more = true; return show(); } load(true); });
  return { box: () => { if (Date.now() - got > 6e4 && !busy) setTimeout(load, 0); return `<div id="brn">${html()}</div>`; } };
})();
