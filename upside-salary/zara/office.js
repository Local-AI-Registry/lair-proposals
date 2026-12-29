/* Zara's office. Every page is a thing you'd find in a real one: a desk, an in tray, a key rack, a time clock.
   Each function gets D (what ob-zara sends) and h (small helpers from zara.js) and returns HTML. Numbers are counted from D, never made up. */
window.ZaraOffice = (() => {
const SOON = [{ name: 'Build websites and small apps', why: 'Not built yet.', soon: true }, { name: 'Click around websites', why: 'Not built yet. She’ll need her own browser.', soon: true }, { name: 'Log in to client sites', why: 'Not built yet. Clients will add her as a user.', soon: true }];
const head = (t, s) => `<header class="phd"><h2>${t}</h2><p class="sub">${s}</p></header>`, back = h => `<button type="button" class="bk1" data-go="office">${h.I(h.ic.back)}Her office</button>`;
const mine = D => D.feed.filter(e => !/_in$/.test(e.kind) && !e.data?.team), plural = (n, a, b) => `${n} ${n === 1 ? a : b || a + 's'}`;
const usd = n => '$' + Math.max(0, n).toFixed(2), keys = D => D.can.filter(c => !c.soon), solo = D => D.people.filter(p => !/boss|team/.test(p.role) && !p.gone);
const KEY = '<svg viewBox="0 0 48 92" class="key" aria-hidden="true"><path class="hk" d="M24 2v10"/><circle cx="24" cy="26" r="13"/><circle cx="24" cy="26" r="5"/><path d="M24 39v44M24 68h11M24 79h8"/></svg>';

/* the room: a pencil drawing that moves (room.js paints it). This layer adds the clock's real hands, the quill and the tap spots. */
const SPOTS = [['keys', 'Keys', 50, 395, 215, 210], ['payroll', 'Payroll', 60, 612, 215, 520], ['needs', 'In tray', 452, 715, 225, 205], ['day', 'Desk', 690, 760, 335, 170], ['people', 'Rolodex', 1130, 715, 225, 205], ['resume', 'Resume', 1522, 80, 240, 335], ['report', 'Report card', 1528, 424, 232, 250], ['files', 'Cabinet', 1520, 685, 260, 480]];
function room(D) {
  const n = D.asks.length, ln = [[912, 853, 978], [914, 861, 984], [917, 869, 990], [921, 877, 994]], w = ([a, y, b]) => { let d = `M${a} ${y}`; for (let x = a; x < b; x += 6) d += `q1.5 -3.5 3 -.5t3 .7`; return d; };
  return `<div class="scene"><svg viewBox="0 0 1800 1356" aria-hidden="true"><g class="hands"><path d="M0 0"/><path d="M0 0"/><path d="M0 0"/><circle cx="178" cy="245" r="4.5"/></g>
  <g class="ink">${ln.map((l, k) => `<path d="${w(l)}" pathLength="1"><animate attributeName="stroke-dashoffset" dur="18s" repeatCount="indefinite" calcMode="linear" keyTimes="0;${(k * .22).toFixed(2)};${(k * .22 + .2).toFixed(2)};.95;1" values="1;1;0;0;0"/></path>`).join('')}</g>
  <g class="quill"><g transform="rotate(24)"><path d="M0 0L5 -26" class="nib"/><path d="M5 -26C-14 -58 -8 -104 24 -138C40 -104 38 -60 5 -26Z"/><path d="M5 -26Q12 -80 24 -138M8 -46l-13 -9M10 -62l-17 -11M12 -80l-14 -12M10 -50l15 -10M13 -68l18 -12M16 -88l16 -13" class="rib"/></g><animateMotion dur="18s" repeatCount="indefinite" calcMode="linear" keyTimes="${ln.map((_, k) => `${(k * .22).toFixed(2)};${(k * .22 + .2).toFixed(2)}`).join(';')};.95;1" values="${ln.map(l => `${l[0]},${l[1]};${l[2]},${l[1]}`).join(';')};1006,846;${ln[0][0]},${ln[0][1]}"/></g>
  ${n ? `<g class="bdg"><circle cx="652" cy="786" r="34"/><text x="652" y="800" text-anchor="middle">${n}</text></g>` : ''}${SPOTS.map(([k, t, x, y, a, b]) => `<a data-go="${k}" class="spot"><title>${t}</title><rect x="${x}" y="${y}" width="${a}" height="${b}" rx="18"/></a>`).join('')}</svg></div>`;
}
function office(D, h) {
  const k = keys(D), on = k.filter(c => c.on).length, n = D.asks.length, pp = D.people.filter(p => !p.gone).length, ls = (D.lessons?.boss || []).length + (D.lessons?.own || []).length;
  const it = [['day', 'Desk', 'What she’s doing now'], ['needs', 'In tray', n ? `${n} ${n === 1 ? 'thing needs' : 'things need'} you` : 'All clear'], ['files', 'Cabinet', plural(D.files.length, 'file') + (D.agreements ? ', ' + plural(D.agreements.length, 'agreement') : '')], ['people', 'Rolodex', `${pp} people she knows`], ['keys', 'Keys', on === k.length ? `All ${on} turned on` : `${on} of ${k.length} turned on`], ['payroll', 'Payroll', '$8 an hour, $0 due'], ['report', 'Report card', ls ? plural(ls, 'lesson') + ' learned' : 'What she’s learning'], ['resume', 'Resume', 'Who she is']];
  return head('Her office', 'Tap anything to open it.') + room(D) + `<div class="drs">${it.map(([g, t, s]) => `<button type="button" data-go="${g}" class="${g === 'needs' && n || g === 'keys' && on < k.length ? 'hot' : ''}"><b>${t}</b><span>${s}</span></button>`).join('')}</div>`;
}
function resume(D, h) {
  const e = h.esc, m = mine(D), tx = m.filter(x => x.kind === 'text_out' && !x.data?.app), who = new Set(tx.map(x => x.person_id)).size, chk = m.filter(x => x.kind === 'read').length, pap = D.files.length, li = a => a.length ? `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>` : '';
  const job = [tx.length ? `Sent ${plural(tx.length, 'text')} to ${plural(who, 'person', 'people')}` : '', chk ? `Checked on partners ${chk === 1 ? 'once' : chk + ' times'}` : '', pap ? `Wrote ${plural(pap, 'file')} for the team` : ''].filter(Boolean);
  return back(h) + `<article class="cv"><header><img src="../zara.jpg" alt="Drawing of Zara"><div><h2>Zara Fontaine</h2><p>Director of Sales Ops</p><p class="sub">${e(D.place)}<br>${e(h.tel(D.number))}${D.email ? '<br>' + e(D.email) : ''}</p></div></header>
  <section><h3>Goal</h3><p>${D.goals.map(e).join('. ')}</p></section>
  <section><h3>Experience</h3><p><b>Lumis Cognition and Local AI Registry</b><br><span class="sub">December 2026 to now. Reports to Steve and Aneesh.</span></p>${li(['Took over partner coaching from Marcus'])}${job.length ? `<p class="cvs">In the last 2 weeks</p>${li(job)}` : ''}</section>
  <section><h3>Skills</h3><div class="tgw">${D.can.filter(c => c.on).map(c => `<span>${e(c.name)}</span>`).join('')}</div></section>
  <section><h3>Learning next</h3><div class="tgw no">${[...D.can.filter(c => !c.on), ...SOON].map(c => `<span>${e(c.name)}</span>`).join('')}</div></section>
  <section><h3>Off the clock</h3><p>Reads about ${e(D.hobby?.name || 'birding')} on her lunch break.</p>${D.hobby?.latest ? `<p class="sub">Last thing she read: ${e(D.hobby.latest)}</p>` : ''}</section>
  <footer>Zara is AI. Steve and Aneesh can see everything she does.</footer></article>`;
}
function rack(D, h) {
  const e = h.esc, all = [...keys(D)].sort((a, b) => !!b.urgent - !!a.urgent || !!b.on - !!a.on), miss = all.filter(c => !c.on).length;
  const one = c => `<li class="${c.on ? '' : c.soon ? 'soon' : 'miss'}">${KEY}<div><b>${e(c.name)}</b><span>${e(c.why)}</span>${!c.on && c.btn && D.boss ? c.act ? `<button type="button" class="b2" data-act="${c.act}">${e(c.btn)}</button>` : `<a class="b2" href="${e(c.link)}" target="_blank" rel="noopener">${e(c.btn)}</a>` : ''}</div></li>`;
  return back(h) + head('Keys', `What she can open. ${miss ? `${miss === 1 ? '1 key is' : miss + ' keys are'} missing.` : 'She has them all.'}`) + h.note('top') + `<div class="rk"><i></i><ul>${all.map(one).join('')}</ul></div><h3 class="h3">Not made yet</h3><div class="rk soon"><i></i><ul>${[...D.can.filter(c => c.soon), ...SOON].map(one).join('')}</ul></div>`;
}
/* The payslip is what a customer sees. The note under it is ours: aside.int never goes in a customer's copy. */
const PAY = { rate: 8, week: 40 }, money = n => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), cents = n => n > 0 && n < .01 ? 'under 1 cent' : n < 1 ? Math.round(n * 100) + (Math.round(n * 100) === 1 ? ' cent' : ' cents') : money(n);
function payroll(D, h) {
  const b = D.budget, m = mine(D), H = [9, 10, 11, 12, 13, 14, 15, 16], days = []; for (let i = 0; days.length < 5 && i < 9; i++) { const d = new Date(Date.now() - i * 864e5), wd = h.T(d, { weekday: 'short' }); if (!/Sat|Sun/.test(wd)) days.push([d, wd]); }
  const hit = {}; for (const e of m) hit[h.dayOf(e.at) + (+h.T(e.at, { hour: 'numeric', hourCycle: 'h23' }))] = 1; const nowH = h.now().h, late = d => [...Array(24)].some((_, x) => (x < 9 || x > 16) && hit[h.dayOf(d) + x]);
  const hrs = Math.round(PAY.week * 52 / 12 * 100) / 100, gross = Math.round(hrs * PAY.rate * 100) / 100, r = (k, v, s = '') => `<tr><td>${k}${s ? `<small>${s}</small>` : ''}</td><td>${v}</td></tr>`, zero = ['Health insurance', 'Payroll taxes', 'Retirement plan', 'Paid time off', 'Sick days', 'Overtime', 'Workers’ comp', 'Laptop and desk'], c = D.cost;
  return back(h) + `<article class="slip"><header><div><h2>Payslip</h2><p>${h.T(Date.now(), { month: 'long', year: 'numeric' })}</p></div><p class="slc"><b>Lumis Cognition</b>Irvine, California</p></header>
  <dl class="slw"><div><dt>Employee</dt><dd>Zara Fontaine</dd></div><div><dt>Job</dt><dd>Director of Sales Ops</dd></div><div><dt>Type</dt><dd>Hourly</dd></div><div><dt>Pay rate</dt><dd>${money(PAY.rate)} an hour</dd></div></dl>
  <table><caption>Pay</caption><tbody>${r('Regular hours', money(gross), `${hrs} hours at ${money(PAY.rate)}`)}</tbody></table>
  <table><caption>What people usually cost on top</caption><tbody>${zero.map(x => r(x, '$0.00')).join('')}</tbody></table>
  <table class="slt"><tbody>${r('Monthly pay', money(gross))}${r('Your discount', money(-gross))}</tbody></table>
  <div class="cpn"><strong>100% off</strong><div><b>Your discount card</b><span>Covers all of Zara’s pay.</span></div></div>
  <div class="due"><span>You pay this month</span><strong>$0.00</strong></div></article>
  <h3 class="h3">Time card</h3><div class="tc"><div class="tcr hd"><span></span>${H.map(x => `<i>${(x + 11) % 12 + 1}</i>`).join('')}<i class="lt">After 5</i></div>${days.map(([d, wd], n) => `<div class="tcr"><span>${n ? wd : 'Today'}</span>${H.map(x => `<i class="${hit[h.dayOf(d) + x] ? 'on' : !n && x > nowH ? 'nx' : ''}"></i>`).join('')}<i class="lt ${late(d) ? 'on' : ''}"></i></div>`).join('')}</div><p class="sub">A punch means she did something in that hour, ${h.zone()}.</p>
  <aside class="int"><p class="itg">Internal note. Customers never see this.</p><h3>What she really costs us</h3>${c ? `<dl><div><dt>Last 24 hours</dt><dd>${cents(c.day)}</dd></div><div><dt>A month at this pace</dt><dd>${cents(c.day * 30)}</dd></div><div><dt>Last 30 days</dt><dd>${cents(c.month)}</dd></div><div><dt>AI limit</dt><dd>${cents(b.rate)} an hour</dd></div><div><dt>Left to spend now</dt><dd>${money(Math.max(0, b.left))}</dd></div></dl><p>This is AI only, at Google’s paid prices. Her texting plan and phone number cost extra.</p>` : '<p>The numbers load after the next update.</p>'}</aside>`;
}
function report(D, h) {
  const e = h.esc, sent = new Set(D.feed.filter(x => x.kind === 'text_out' && !x.data?.group && !x.data?.app).map(x => x.person_id)), got = new Set(D.feed.filter(x => x.kind === 'text_in' && !x.data?.group).map(x => x.person_id)), tx = solo(D).filter(p => sent.has(p.id)), rp = tx.filter(p => got.has(p.id)).length, md = solo(D).filter(p => p.mood?.word), av = md.length ? Math.round(md.reduce((a, p) => a + p.mood.score, 0) / md.length) : 0, yes = D.past.filter(a => a.state === 'yes').length, L = D.lessons || {};
  const row = (t, v, s, pct) => `<li><div><b>${t}</b><span>${s}</span></div><strong>${v}</strong><i><u style="width:${pct}%"></u></i></li>`, ls = (t, s, a) => `<h3 class="h3">${t}</h3>${a.length ? `<div class="nb">${a.map(x => `<p>${e(x)}</p>`).join('')}</div>` : `<p class="sub">${s}</p>`}`;
  const di = D.feed.filter(x => /^(learn|think)$/.test(x.kind) && x.body).slice(0, 5);
  return back(h) + head('Report card', 'How she’s doing, and what she wrote down.') + `<ul class="rc1">${tx.length ? row('Getting replies', `${rp} of ${tx.length}`, 'People she texted who wrote back', rp / tx.length * 100) : ''}${md.length ? row('Keeping people happy', `${av} of 100`, `Her guess, from ${plural(md.length, 'person', 'people')}`, av) : ''}${D.past.length ? row('Work you said yes to', `${yes} of ${D.past.length}`, 'From her last few asks', yes / D.past.length * 100) : ''}</ul>${tx.length || md.length || D.past.length ? '<p class="sub">Counted from the last 2 weeks.</p>' : '<p class="sub">No marks yet. They show up after her first texts.</p>'}` +
  ls('What you taught her', 'Nothing yet. Tell her when something’s off, and it lands here.', [...(L.boss || [])].reverse()) + ls('What she noticed', 'Nothing yet. She looks back at her week every Friday.', L.own || []) + `<h3 class="h3">Her diary</h3>${di.map(x => `<div class="dy"><time>${h.short(x.at)}</time><b>${e(x.title)}</b><p>${e(x.body)}</p></div>`).join('') || '<p class="sub">No entries yet.</p>'}`;
}
/* how the whole team feels, as the dial on the wall */
function dial(D, h) {
  const all = solo(D), md = all.filter(p => p.mood?.word), av = md.length ? Math.round(md.reduce((a, p) => a + p.mood.score, 0) / md.length) : null, w = av == null ? 'No reading yet' : av >= 75 ? 'Sunny' : av >= 60 ? 'Fair' : av >= 40 ? 'Cloudy' : 'Stormy';
  return `<div class="ttl"><b>Mood barometer</b></div><svg class="dial" viewBox="0 0 200 116" aria-hidden="true"><path class="d1" d="M22 104A78 78 0 0 1 61 36.500"/><path class="d2" d="M67 33A78 78 0 0 1 133 33"/><path class="d3" d="M139 36.500A78 78 0 0 1 178 104"/>${av == null ? '' : `<path class="nd" d="M100 104V44" transform="rotate(${(av - 50) * 1.8} 100 104)"/>`}<circle cx="100" cy="104" r="8"/></svg><p class="dw"><b>${w}</b>${md.length ? `<span>${md.length} of ${plural(all.length, 'person', 'people')} so far. Zara’s guess.</span>` : '<span>It moves after people talk to her.</span>'}</p>`;
}
return { office, resume, keys: rack, payroll, report, dial, head };
})();
