/* What a customer sees: their own accounts, not ours. We look up their domain, then show only the steps for the companies they use.
   Nobody ever types a password here. Every step adds us as a helper, and the customer can remove us any time. */
(() => {
/* The address customers invite (Steve, Jan 1, 2027: invite her email, never send a password). */
const HELP = 'zara@localairegistry.com';
const ZARA = '+18584150652', $ = q => document.querySelector(q), E = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const I = { web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', page: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.500h.01"/>', pin: '<path d="M12 21s7-6.200 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11z"/><circle cx="12" cy="10" r="2.500"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>', graph: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>', phone: '<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>' };
/* who runs their domain, email and site, from public records */
const NS = [[/domaincontrol\.com/, 'GoDaddy'], [/registrar-servers\.com|namecheaphosting/, 'Namecheap'], [/cloudflare\.com/, 'Cloudflare'], [/squarespacedns|nsone\.net/, 'Squarespace'], [/wixdns\.net/, 'Wix'], [/dns-parking\.com|hostinger/, 'Hostinger']];
const MX = [[/google\.com|googlemail/, 'Google'], [/outlook\.com|office365/, 'Microsoft'], [/secureserver\.net/, 'GoDaddy'], [/zoho/, 'Zoho'], [/hostinger/, 'Hostinger']];
const SITE = [[/^(198\.185\.159\.|198\.49\.23\.)|squarespace/, 'Squarespace'], [/^(185\.230\.6[0-3]\.)|wixdns|wixsite/, 'Wix'], [/^23\.227\.38\.|myshopify/, 'Shopify'], [/webflow/, 'Webflow'], [/wpengine|wordpress\.com|kinsta|pantheon/, 'WordPress']];
const PASTE = 'Paste our email, then send';
const STEPS = {
  dom: {
    GoDaddy: ['Sign in at godaddy.com', 'Open your name, then Account Settings', 'Tap Delegate Access', 'Tap Invite to Access', 'Paste our email. Pick Products and Domains', 'Tap Invite'],
    Namecheap: ['Sign in at namecheap.com', 'Open Domain List, then Manage', 'Tap Sharing and Transfer', 'Paste our email under Share Access', 'Allow DNS changes, then save'],
    Cloudflare: ['Sign in at dash.cloudflare.com', 'Open Manage Account, then Members', 'Tap Invite', 'Paste our email. Pick your domain and DNS', 'Tap Invite'],
    Squarespace: ['Sign in at squarespace.com', 'Open Domains and tap yours', 'Tap Permissions', 'Tap Invite', PASTE],
    Wix: ['Sign in at wix.com', 'Open Settings', 'Tap Roles and Permissions', 'Tap Invite People', PASTE],
    Hostinger: ['Sign in at hostinger.com', 'Open your profile', 'Tap Account Sharing', 'Tap Grant Access', PASTE] },
  site: {
    WordPress: ['Sign in to your WordPress page', 'Open Users, then Add New', 'Paste our email', 'Set Role to Administrator', 'Tap Add New User'],
    Wix: ['Sign in at wix.com', 'Open Settings', 'Tap Roles and Permissions', 'Tap Invite People. Pick Admin', PASTE],
    Squarespace: ['Sign in at squarespace.com', 'Open Settings', 'Tap Permissions', 'Tap Invite. Pick Administrator', PASTE],
    Shopify: ['Sign in at shopify.com', 'Open Settings, then Users', 'Tap Add Users', PASTE],
    Webflow: ['Sign in at webflow.com', 'Open your workspace settings', 'Tap Members, then Invite', PASTE] },
  gbp: { Google: ['Search Google for "my business"', 'Tap the 3 dots', 'Open Business Profile settings', 'Tap People and Access, then Add', 'Paste our email. Pick Manager', 'Tap Invite'] },
  data: { Google: ['Open analytics.google.com', 'Tap Admin at the bottom', 'Tap Account Access Management', 'Tap the plus, then Add Users', 'Paste our email. Pick Viewer', 'Tap Add'] },
};
const CARDS = [
  ['dom', 'Your web address', 'So AI and Google trust your site', 'web', '#1F4FE0', ['GoDaddy', 'Namecheap', 'Cloudflare', 'Squarespace', 'Wix', 'Hostinger']],
  ['site', 'Your website', 'So we can fix pages for you', 'page', '#14161b', ['WordPress', 'Wix', 'Squarespace', 'Shopify', 'Webflow']],
  ['gbp', 'Your Google listing', 'Your spot on Google Maps', 'pin', '#0b7a43', ['Google']],
  ['data', 'Your visitor numbers', 'So we can show what changed', 'graph', '#b4570a', ['Google']],
  ['cal', 'Your calendar', 'So she books times you’re free', 'cal', '#c23a2b', null],
  ['mail', 'Zara’s email', 'Her own address at your business', 'mail', '#7a3fd0', null],
  ['phone', 'Zara’s phone number', 'Her own line for texts and calls', 'phone', '#5d6372', null],
];
let S = {}; try { S = JSON.parse(localStorage.getItem('zconnect') || '{}'); } catch (e) {}
const keep = () => { try { localStorage.setItem('zconnect', JSON.stringify(S)); } catch (e) {} };
const clean = v => v.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '').replace(/^.*@/, ''), okd = d => /^([a-z0-9-]+\.)+[a-z]{2,}$/.test(d);
const dns = (n, t) => fetch(`https://dns.google/resolve?name=${encodeURIComponent(n)}&type=${t}`).then(r => r.json()).then(j => ({ s: j.Status, a: (j.Answer || []).map(x => String(x.data).toLowerCase()) }));
const hit = (L, a) => L.find(([r]) => a.some(x => r.test(x)))?.[1] || '';
async function look(d) {
  const [ns, mx, a, w] = await Promise.all([dns(d, 'NS'), dns(d, 'MX'), dns(d, 'A'), dns('www.' + d, 'A')]);
  if (ns.s === 3) throw Error('We can’t find that web address. Check the spelling.');
  return { dom: hit(NS, ns.a), mail: hit(MX, mx.a), site: hit(SITE, [...a.a, ...w.a]) };
}
const sms = (n, t) => `sms:${n}${/iPhone|iPad|Mac/.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(t)}`;
const hi = () => '<div class="hi"><img src="../../zara.jpg" alt=""><div><b>Zara Fontaine</b><span>I’ll walk you through each one</span></div></div>';
function start(err = '') {
  $('#m').innerHTML = `${hi()}<section class="box"><h1>Connect your accounts</h1><p>Type your web address. We’ll find who you use and show you each tap.</p><form><label for="w">Your web address</label><input id="w" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="yourbusiness.com" value="${E(S.d || '')}">${err ? `<p role="alert" class="er">${E(err)}</p>` : ''}<button class="go">Find my accounts</button></form></section><p class="sf">We never ask for a password. You can remove us any time.</p>`;
  $('form').onsubmit = async e => {
    e.preventDefault(); const d = clean($('#w').value), b = $('.go'); if (!okd(d)) return start('Type it like yourbusiness.com.'); b.disabled = true; b.textContent = 'Looking';
    try { const f = await look(d); S = { d, found: f, use: { ...f }, done: S.d === d ? S.done || {} : {} }; keep(); list(); scrollTo(0, 0); }
    catch (x) { S.d = d; start(/find that/.test(x.message) ? x.message : 'The lookup didn’t load. Nothing was lost. Try again.'); }
  };
}
function inside([k, t, , , , opts]) {
  const u = S.use[k] || (opts?.length === 1 ? opts[0] : ''), it = t.replace(/^Your/, 'my').replace('Zara’s', 'your');
  const zara = (l, more = '') => `<a class="go w" href="${E(sms(ZARA, `Hi Zara, can you help me connect ${it}? My site is ${S.d}${u && opts?.length > 1 && u !== '?' ? ` and I use ${u}` : ''}.${more}`))}">${l}</a>`;
  if (k === 'phone') return '<p>We set up her number for you. There’s nothing to connect.</p>';
  if (k === 'mail') return `<p>She’ll write from <strong>zara@${E(S.d)}</strong>, so people see your name.</p><p>${S.found.mail ? `Your own email runs on ${E(S.found.mail)} and stays as it is. ` : ''}We set this up once your web address is connected.</p>${zara('Pick a different name')}`;
  if (k === 'cal') return `<p>Text her which calendar you use. She’ll take it from there.</p>${zara('Text Zara')}`;
  const st = STEPS[k][u], pick = opts.length > 1 ? `<p>${u && S.found[k] === u ? `It looks like you use <strong>${E(u)}</strong>.` : u ? '' : 'Which one do you use?'}</p><div class="ch">${[...opts, '?'].map(o => `<button type="button" data-use="${k}" data-v="${o}" aria-pressed="${o === u}">${o === '?' ? 'Not sure' : o}</button>`).join('')}</div>` : '';
  if (!st) return pick + (u === '?' ? `<p>No problem. She’ll work it out with you.</p>${zara('Text Zara')}` : '');
  const all = `Can you give our marketing team access to ${t.replace(/^Your/, 'our')} (${u}) for ${S.d}?\n${st.map((x, i) => `${i + 1}. ${x}`).join('\n')}${HELP ? `\nTheir email: ${HELP}` : ''}`;
  return `${pick}${HELP ? `<button type="button" class="cp" data-cp="${E(HELP)}"><b>${E(HELP)}</b><u>Copy</u></button>` : `<p class="nt1">First, get our email address from Zara.</p>${zara('Get the email', ' What email do I add?')}`}<ol>${st.map(x => `<li>${E(x)}</li>`).join('')}</ol><div class="bt"><button type="button" class="go" data-done="${k}">${S.done[k] ? 'Undo' : 'I did this'}</button><a class="go w" href="${E(sms('', all))}">Text this to my web person</a>${zara('Do it with Zara')}</div>`;
}
let open = '';
function list() {
  const need = CARDS.filter(c => STEPS[c[0]]), n = need.filter(c => S.done[c[0]]).length;
  $('#m').innerHTML = `${hi()}<section class="box sm"><h1>${n === need.length ? 'That’s all of them' : 'Tap one to connect it'}</h1><p>${E(S.d)} <button type="button" id="ed">Change</button></p></section><div class="pr"><div><i style="width:${n / need.length * 100}%"></i></div>${n} of ${need.length} done</div>${CARDS.map(c => {
    const [k, t, s, i, col] = c, d = S.done[k], u = S.use[k], own = k === 'phone' || k === 'mail';
    return `<details class="c ${d ? 'done' : own ? 'none' : ''}" data-k="${k}"${open === k ? ' open' : ''}><summary><i class="ic" style="background:${col}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[i]}</svg></i><div><b>${t}</b><span>${u && u !== '?' && k !== 'mail' ? E(u) : s}</span></div><em class="st">${d ? 'Done' : own ? 'We do it' : 'Connect'}</em></summary><div class="in">${inside(c)}</div></details>`; }).join('')}<p class="sf">We never ask for a password. Each step adds us as a helper.</p>`;
}
document.addEventListener('toggle', e => { if (e.target.matches?.('.c') && e.target.open) { open = e.target.dataset.k; document.querySelectorAll('.c[open]').forEach(x => { if (x !== e.target) x.open = false; }); } }, true);
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (t.id === 'ed') return start();
  if (d.use) { S.use[d.use] = d.v; open = d.use; keep(); list(); }
  if (d.done) { S.done[d.done] = !S.done[d.done]; open = S.done[d.done] ? '' : d.done; keep(); list(); }
  if (d.cp) navigator.clipboard.writeText(d.cp).then(() => { t.querySelector('u').textContent = 'Copied'; }, () => {});
});
if (CARDS.some(c => c[0] === location.hash.slice(1))) open = location.hash.slice(1);
S.d && S.found ? list() : start();
})();
