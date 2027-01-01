{
/* ---------- SETTINGS: change these to go live ---------- */
const CFG = {
  first: 5, monthly: 5000, holdMinutes: 15, remindDays: 7,
  gkey: 'AIzaSyAM_oWtpPy_P8I__Os1wxe9Koyd2Ma30k4', // Google Places browser key. Locked to the audit and proposals sites.
  // Stripe Payment Link plink_1Uq2V6Fs0IbGm40TpmjANtbk: $5 today, then $5,000 a month after 30 days.
  // A sale emails every admin and sends the customer their welcome (web repo, docs any-payment.md).
  payLink: 'https://buy.stripe.com/cNi3cvcbrgAq6me36zejK0d',
  // Real money only on the real address. Test copies and the ?jump demo never charge.
  preview: location.hostname !== 'proposals.localairegistry.com' || new URLSearchParams(location.search).has('jump'),
  // Live: only areas listed in taken.json show as taken, by business type: {"medspa":["92627"]}
  taken: (zips, type) => !CFG.preview ? zips.map(z => z.zip).filter(z => (sold[type] || []).includes(z)) : zips.slice(2).map(z => [hash(z.zip + type), z.zip]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]),
  // Live: hand off to Stripe's own secure page (Apple Pay, Google Pay, card). We never see a card number.
  pay: () => CFG.preview || !CFG.payLink ? new Promise(r => setTimeout(r, 1300)) : new Promise(() => {
    location.href = CFG.payLink + (CFG.payLink.includes('?') ? '&' : '?') + 'client_reference_id=' + encodeURIComponent(payRef());
  })
};
let sold = {};
if (!CFG.preview) fetch('taken.json', { cache: 'no-cache' }).then(r => r.json()).then(t => { sold = t; }).catch(() => {});
const payRef = () => { const tag = s => String(s || '').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, ''); return [S.area?.zip, tag(S.type), tag(S.biz).slice(0, 60), tag(S.pid)].join('__').slice(0, 200); };
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const $ = s => document.querySelector(s), box = $('#s');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const I = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CK = I('<path d="M5 12.5l4.5 4.5L19 7"/>', 3.4);

/* ---------- content ---------- */
const TYPES = {
  medspa: ['Med spa', 'med spa', '<path d="M12 3c3 4 5 6.5 5 10a5 5 0 0 1-10 0c0-3.5 2-6 5-10zM10 14a2 2 0 0 0 2 2"/>', ['Botox', 'Lip filler', 'Laser hair removal', 'Microneedling', 'Weight loss', 'Facials']],
  plastic: ['Plastic surgeon', 'plastic surgeon', '<path d="M4 20l9-9M13 11l6.5-6.500a2 2 0 0 1 0 3.500L16 14zM4 20h7"/>', ['Facelift', 'Nose surgery', 'Breast surgery', 'Tummy tuck', 'Eyelid lift', 'Lipo']],
  derm: ['Dermatologist', 'dermatologist', '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.500L21 21M8 10h.01M11 8h.01M12 12h.01"/>', ['Skin checks', 'Acne care', 'Mohs surgery', 'Botox', 'Eczema care', 'Mole removal']],
  eye: ['Eye doctor', 'eye doctor', '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', ['LASIK', 'Cataracts', 'Dry eye', 'Eye exams', 'Glaucoma care', 'Lens implants']],
  dental: ['Dentist', 'dentist', '<path d="M7 3.500c2.5 0 3 1.5 5 1.500s2.5-1.5 5-1.5 4 2 3.5 5c-.4 2.4-1.5 3-2 6-.4 2.6-.8 6-2.5 6-2 0-1.5-6-4-6s-2 6-4 6c-1.7 0-2.1-3.4-2.5-6-.5-3-1.6-3.6-2-6-.5-3 1-5 3.5-5z"/>', ['Implants', 'Invisalign', 'Veneers', 'Whitening', 'Emergency care', 'Family care']],
  disp: ['Dispensary', 'dispensary', '<path d="M12 21v-6M12 15c-1-5-1-8 0-12 1 4 1 7 0 12zM12 15c-4-1-6-3-8-7 4 1 6 3 8 7zM12 15c4-1 6-3 8-7-4 1-6 3-8 7z"/>', ['Best prices', 'Delivery', 'Edibles', 'Flower', 'Vapes', 'First visit deals']],
  home: ['Home services', 'home service pro', '<path d="M3 11l9-7 9 7M6 9.500V20h12V9.500M10 20v-5h4v5"/>', ['Plumbing', 'AC repair', 'Roofing', 'Electrical', 'Remodels', 'Emergency calls']],
  more: ['Something else', '', '<path d="M5 12h.01M12 12h.01M19 12h.01"/>', []]
};
const OLD = ['Best value', 'Top quality', 'Fast service', 'New customers', 'Hard jobs', 'Open late']; // retired picks, cleared from saved visits
const MORE = { // label, noun, services. "Other" has no list, so they type their own.
  law: ['Law firm', 'law firm', ['Car accident help', 'Divorce help', 'Criminal defense', 'Wills and trusts', 'Immigration help', 'Business law']],
  food: ['Restaurant', 'restaurant', ['Date night', 'Brunch', 'Takeout', 'Catering', 'Happy hour', 'Private parties']],
  auto: ['Auto shop', 'auto shop', ['Oil changes', 'Brakes', 'Tires', 'Engine repair', 'Body work', 'AC repair']],
  gym: ['Gym', 'gym', ['Personal training', 'Group classes', 'Strength training', 'Weight loss', 'Yoga', 'Pilates']],
  salon: ['Salon', 'salon', ['Haircuts', 'Hair color', 'Extensions', 'Barber cuts', 'Nails', 'Lashes']],
  vet: ['Vet', 'vet', ['Checkups', 'Vaccines', 'Dental care', 'Surgery', 'Emergency care', 'Spay and neuter']],
  real: ['Real estate', 'real estate agent', ['Home buying', 'Home selling', 'Rentals', 'Luxury homes', 'First homes', 'Commercial space']],
  other: ['Other', 'local business', []]
};
const AGENCY = {
  lock: ['Long contracts', 'No contract here. Leave any month.'],
  proof: ['No clear results', "We guarantee AI visibility within 90\u00a0days. That's literally what we're known\u00a0for."],
  ghost: ['They went quiet', 'You get names and faces, not a ticket line.'],
  none: ['Never used one', 'Good. We keep it simple.']
};
const PARTS = [['AI tracking', '<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>'], ['Google profile', '<path d="M12 21s7-6.2 7-11.500a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'], ['Reviews', '<path d="M12 3.500l2.6 5.3 5.9.9-4.3 4.1 1 5.800L12 16.900l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>'], ['Listings', '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'], ['Photos', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 5 5 3-3 5 5"/>'], ['Press', '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.5 9h6M7.5 13h6"/>'], ['SEO', '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'], ['Website', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M6.5 6.500h.01"/>'], ['Videos', '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>'], ['Articles', '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>'], ['Best-of lists', '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4"/>']];

const TEAM = ['steve', 'aneesh', 'eric', 'clinton', 'bridgette', 'kerrie', 'caron', 'flavia', 'ayo', 'om', 'yevhen', 'johnny', 'kody', 'laney', 'precious'];
const DOCS = [['Dr. Shridharani', 'New York'], ['Dr. Dugar', 'Beverly Hills'], ['Dr. Day', 'New York'], ['Dr. Hayag', 'New York'], ['Dr. Del Campo', 'Miami'], ['Dr. Dhillon', 'London'], ['Dr. Mauricio', 'Beverly Hills'], ['Dr. Bhatia', 'Chicago area'], ['Dr. Joseph', 'Beverly Hills']];
const BRANDS = ['google.svg', 'microsoft.svg', 'amazon.png', 'uber.svg', 'ibm.svg', '<b style="font-size:15.5px;white-space:nowrap">McKinsey<br>&amp; Company</b>', '<b style="font-size:17px;white-space:nowrap">J.P.Morgan</b>', '<img src="img/chase-m.svg" alt="" style="width:22px;flex:none"><b class="ch">CHASE</b>', 'spotify.svg', 'galderma.svg', 'evolus.svg', 'revance.png', 'allergan.svg', 'jnj.png', 'razorfish.png'];
const TINT = ['#A9CBFF', '#FFB09F', '#FFFFFF', '#FFB09F', '#A9CBFF', '#FFFFFF'];

/* ---------- drawing ---------- */
const img = (n, alt = '') => `<img src="img/${n}.webp" alt="${alt}">`;
// Arched 3D lettering. arc 0 = flat.
let pid = 0;
const pop = (t, { arc = 40, size = 84, w = 400, top = '#FF5A3C', layers = ['#7FA6FF', '#5C8BFF', '#3F70F2', '#1F4FE0', '#163BAF', '#102C86'] } = {}) => {
  const id = 'pp' + ++pid, y = size * .8 + arc * .6 + 4, h = y + arc * .3 + 38, n = layers.length, sx = -3.6, sy = 4.6;
  const row = (dx, dy, f, sw) => `<text transform="translate(${dx} ${dy})" font-size="${size}" fill="${f}" stroke-width="${sw}"><textPath href="#${id}" startOffset="50%">${t}</textPath></text>`;
  return `<svg class="pop in" viewBox="0 0 ${w} ${h}" role="img" aria-label="${t}"><path id="${id}" d="M-60 ${y + arc * .55}Q${w / 2} ${y - arc * 1.75} ${w + 60} ${y + arc * .55}" fill="none"/>${layers.map((c, i) => row(sx * (n - i) + 9, sy * (n - i), layers[n - 1 - i], 5)).join('')}${row(9, 0, top, 5)}</svg>`;
};
const cloud = (x, y, w, f = 1) => `<svg class="cloud" style="${x};top:${y};width:${w}px;scale:${f} 1" viewBox="0 0 200 100" aria-hidden="true"><path d="M30 84C8 88 4 66 20 60 10 44 32 32 44 42 44 18 76 8 90 24 104 2 142 8 142 34 160 24 178 38 170 54 194 54 194 82 170 82 160 96 138 94 132 86 122 98 98 98 92 88 80 98 58 96 54 86 46 92 34 92 30 84Z" fill="#fff" stroke="#0B1A2E" stroke-width="4" stroke-linejoin="round"/><path d="M60 50c4-8 12-10 18-6M108 40c8-6 18-2 20 6M44 70c-4-4-4-8-2-12M140 66c8 0 12-4 12-10M88 74c4 4 10 4 14 0" fill="none" stroke="#0B1A2E" stroke-width="3.5" stroke-linecap="round"/></svg>`;
// The dog's leash: enters left and leaves right at the same height, so it links every screen.
const CORD = ['M-10 520C60 520 40 700 120 690S210 560 150 540 60 620 180 690 300 600 410 520', 'M-10 520C30 520 20 600 24 700S90 790 200 780 384 740 378 640 380 520 410 520', 'M-10 520C20 520 14 400 18 300M382 300C388 400 380 520 410 520', 'M-10 520C40 520 14 640 40 720S330 700 300 640 210 700 280 730 370 520 410 520'];
const cord = i => { const d = CORD[i % CORD.length]; return `<svg id="cord" viewBox="0 0 400 800" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" stroke="#0B1A2E" stroke-width="13" vector-effect="non-scaling-stroke"/><path d="${d}" stroke="#FFC93C" stroke-width="7.5" vector-effect="non-scaling-stroke"/></svg>`; };
const say = t => `<div class="say in"><span class="av">${img('head', 'Marcus')}</span><p id="sy" aria-live="polite">${t}</p></div>`;


/* ---------- business picker (Google Places) ---------- */
const PHONE = () => `<div class="art" style="margin:12px 0 calc(-1*var(--pb))">${img('phone', 'Marcus with his phone and bulldog')}</div>`;
const GTYPE = [ // first match wins; anything else gets asked
  ['disp', /cannabis|dispensary|marijuana/], ['plastic', /plastic.?surg|cosmetic.?surg|facial plastic/], ['derm', /dermatolog/], ['eye', /ophthalm|optometr|optician|lasik|\beye\b|eye.?care|vision/],
  ['dental', /dentist|dental|orthodont/], ['medspa', /med.?spa|medical.?spa|aesthetic|skin.?care.?clinic|botox|injectable/], ['vet', /veterinar|animal.?hospital/], ['law', /lawyer|law.?firm|attorney/],
  ['home', /plumb|electrician|roof|hvac|heating|air.?condition|general.?contractor|remodel|painter|locksmith|landscap/], ['auto', /car.?(repair|dealer|wash)|auto.?(body|repair|shop)|tire/], ['gym', /\bgym\b|fitness|yoga|pilates/],
  ['salon', /hair|nail.?salon|beauty.?salon|barber/], ['food', /restaurant|cafe|coffee|bakery|pizza|meal/], ['real', /real.?estate/]];
const guess = (types, name) => (GTYPE.find(g => g[1].test(types)) || GTYPE.find(g => g[1].test(name.toLowerCase())) || [''])[0];
const setType = k => { const v = TYPES[k] && k !== 'more' ? TYPES[k] : MORE[k]; if (!v) return false; if (S.type !== k) { S.topics = []; S.ok = 0; } more = !!MORE[k]; S.type = k; S.label = v[0]; S.noun = v[1]; return true; };
const goTo = id => { S.step = STEPS.findIndex(s => s.id === id); draw(); };
function chose({ biz, zip, type, pid = '', addr = '' }) {
  if (zip !== S.zip || biz !== S.biz) { S.area = null; S.until = 0; S.ok = 0; }
  Object.assign(S, { biz, zip, pid, addr }); S.auto = setType(type) ? 1 : 0;
  S.auto ? goTo('answer') : goTo('type');
}
const G = (path, o = {}) => fetch('https://places.googleapis.com/v1/' + path, { signal: AbortSignal.timeout?.(7000), ...o, headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': CFG.gkey, ...o.headers } }).then(r => { if (!r.ok) throw r.status; return r.json(); });
const tok = () => self.crypto?.randomUUID?.() || String(Date.now()) + Math.random().toString(36).slice(2);
function picker() {
  const q = $('#gq'), ul = $('#gl'), er = $('#er'), r0 = run; let t, seq = 0, items = [], act = -1, sess = tok();
  const open = on => { ul.hidden = !on; q.setAttribute('aria-expanded', on); $('#s').classList.toggle('srch', on && items.length > 0); };
  const say = m => { er.textContent = m; er.hidden = !m; };
  const toManual = m => { S.manual = 1; S.biz = S.biz || q.value.trim().slice(0, 40); draw(); if (m) { $('#er').textContent = m; $('#er').hidden = false; } };
  const paint = () => { ul.innerHTML = items.map((p, i) => `<li role="option" id="go${i}" data-i="${i}" aria-selected="${i === act}"><b>${esc(p.n)}</b><small>${esc(p.a)}</small></li>`).join('') + (items.length ? '<li class="gm" role="presentation">Google Maps</li>' : `<li class="gm" role="presentation">No match yet. Add your city, or keep typing.</li>`); q.setAttribute('aria-activedescendant', act > -1 ? 'go' + act : ''); };
  const search = async v => {
    const n = ++seq;
    try {
      const j = await G('places:autocomplete', { method: 'POST', body: JSON.stringify({ input: v, includedRegionCodes: ['us'], sessionToken: sess }) });
      if (n !== seq || r0 !== run) return;
      items = (j.suggestions || []).map(s => s.placePrediction).filter(Boolean).slice(0, 4).map(p => ({ id: p.placeId, n: p.structuredFormat?.mainText?.text || p.text?.text || '', a: (p.structuredFormat?.secondaryText?.text || '').replace(/, USA$/, ''), t: (p.types || []).join(' ') }));
      act = -1; say(''); paint(); open(true);
    } catch (e) { if (n === seq && r0 === run) toManual("Google search didn't load. Type your name and ZIP instead."); }
  };
  q.oninput = () => { clearTimeout(t); const v = q.value.trim(); if (v.length < 3) { seq++; return open(false); } t = setTimeout(() => search(v), 220); };
  const take = async p => {
    seq++; open(false); q.value = p.n; q.disabled = true; q.blur(); say(''); $('#sw').hidden = true; q.classList.add('busy');
    try {
      const d = await G('places/' + encodeURIComponent(p.id) + '?sessionToken=' + encodeURIComponent(sess), { headers: { 'X-Goog-FieldMask': 'formattedAddress,addressComponents,location,primaryType,types' } });
      if (r0 !== run) return; sess = tok();
      const zip = (d.addressComponents || []).find(c => c.types?.includes('postal_code'))?.shortText?.slice(0, 5) || '';
      const me = await loadZips(zip, d.location?.latitude, d.location?.longitude); if (r0 !== run) return;
      const name = p.n.split(/\s+[|\u2013\u2014]\s+/)[0].trim() || p.n;
      if (!me) { S.biz = name.slice(0, 60); return toManual("Google doesn't list a ZIP for you. Add it here."); }
      chose({ biz: name.slice(0, 60), zip: me.zip, type: guess([d.primaryType, ...(d.types || []), p.t].join(' ').replace(/_/g, ' '), p.n), pid: p.id, addr: (d.formattedAddress || p.a).replace(/, USA$/, '') });
    } catch (e) { if (r0 === run) { S.biz = p.n.slice(0, 40); toManual("We couldn't load that listing. Add your ZIP to go on."); } }
  };
  ul.onpointerdown = e => e.preventDefault();
  ul.onclick = e => { const li = e.target.closest('[data-i]'); if (li) take(items[+li.dataset.i]); };
  q.onkeydown = e => {
    if (e.key === 'Escape') return open(false); if (ul.hidden || !items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; paint(); }
    if (e.key === 'Enter') { e.preventDefault(); take(items[Math.max(act, 0)]); }
  };
  $('#sw').onclick = () => toManual();
  if (!navigator.onLine) return toManual('No signal, so type it in. We saved the map for you.');
  q.focus({ preventScroll: true });
}
function manual() {
  $('#sw').onclick = () => { S.manual = 0; draw(); };
      const er = t => { $('#er').textContent = t; $('#er').hidden = false; };
      $('#zip').oninput = e => { e.target.value = e.target.value.replace(/\D/g, ''); };
      $('#f').onsubmit = async e => {
        e.preventDefault(); const b = $('#biz').value.trim(), z = $('#zip').value;
        if (!b) return er('Add your business name to go on.');
        if (z.length < 5) return er('Add your 5-digit ZIP code to go on.');
        $('#next').disabled = true; $('#next').textContent = 'Looking...';
        const r = run; try { const m = await loadZips(z); if (r !== run) return; if (!m) { $('#next').disabled = false; $('#next').textContent = 'Show me'; return er("We can't find that ZIP code. Try one nearby."); } }
        catch (x) { if (r !== run) return; $('#next').disabled = false; $('#next').textContent = 'Show me'; return er("The map didn't load. Your answers are saved. Tap again."); }
        document.activeElement?.blur(); chose({ biz: b, zip: z, type: '' });
      };
    }

/* ---------- screens ---------- */
const go = (label, cls = '', dis) => `<button class="go ${cls}" id="next" ${dis ? 'disabled' : ''}>${label}</button>`, foot = h => `<div class="foot">${h}</div>`;
const tile = (k, t, ic, on, chk) => `<button class="tile" data-k="${k}" aria-pressed="${!!on}">${ic ? I(ic) : ''}<span>${esc(t)}</span>${chk ? `<span class="ck">${CK}</span>` : ''}</button>`;
const topicList = () => TYPES[S.type]?.[3] || MORE[S.type]?.[2] || [];
const bind = f => box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => f(b.dataset.k, b));
const onNext = f => { $('#next').onclick = f; };
const ask = () => `Who's the best ${esc(S.noun || 'local business')} near ${city()}?`;


const STEPS = [
  { id: 'start', bg: 'sky', cord: 0, clouds: [['left:-66px', '67%', 130], ['right:-66px', '72%', 130, -1]],
    html: () => `${pop('Meet Marcus', { size: 60, arc: 44 })}<h1 style="margin-top:-4px">He gets your business named in AI</h1><div class="seal in">${CK}<span>90 days. <b>Guaranteed.</b></span></div><div style="width:100%;display:grid;place-items:center;margin-top:14px">${go('Get started', '')}</div><p class="sub">He does the work. You tap approve.</p><div class="art in" style="margin:10px 0 calc(-1*var(--pb))">${img('stamp', 'Marcus with a giant stamp, a laptop and his bulldog')}</div>`,
    on: () => onNext(next) },

  { id: 'name', bg: 'coral', clouds: [['right:-60px', '60%', 140], ['left:-70px', '68%', 130, -1]],
    html: () => S.manual ? `<h1>What's your business called?</h1><form id="f" novalidate style="width:100%;display:flex;flex-direction:column;align-items:center"><div class="two"><label for="biz">Name<input id="biz" autocomplete="organization" maxlength="40" value="${esc(S.biz)}"></label><label for="zip">ZIP code<input id="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" value="${esc(S.zip)}"></label></div><p class="err" id="er" role="alert" hidden></p><div style="height:12px"></div>${go('Show me')}<button type="button" class="lnk" id="sw">Search Google instead</button></form>${PHONE()}`
      : `<h1>Find your business</h1><div class="pick"><input id="gq" type="search" role="combobox" aria-expanded="false" aria-controls="gl" aria-label="Business name" placeholder="Start typing your name" autocomplete="off" autocorrect="off" autocapitalize="words" enterkeyhint="search" spellcheck="false" maxlength="80"><ul id="gl" role="listbox" hidden></ul></div><p class="err" id="er" role="alert" hidden></p><button type="button" class="lnk" id="sw">I'm not on Google</button>${PHONE()}`,
    on: () => S.manual ? manual() : picker() },

  { id: 'type', bg: 'paper',
    html: () => `<h1>What do you do?</h1><div class="tiles">${more ? Object.entries(MORE).map(([k, v]) => tile(k, v[0], '', S.type === k)).join('') : Object.entries(TYPES).map(([k, v]) => tile(k, v[0], v[2], S.type === k)).join('')}</div><div class="art" style="margin-top:12px">${img('shop', 'A small shop running with a flag')}</div>`,
    on: () => bind(k => { if (k === 'more') { more = true; return draw(); } setType(k); S.auto = 0; next(); }) },

  { id: 'answer', bg: 'sky', cord: 0, clouds: [['left:-64px', '23%', 120], ['right:-66px', '25%', 120, -1]],
    html: () => `<h1>Picture this in AI</h1><div class="seal in">${CK}<span>90 days. <b>Guaranteed.</b></span></div><div class="frame in" style="margin:auto 0"><div class="ai"><div class="h">${I('<circle cx="12" cy="12" r="10"/><path d="M12 6.5c.6 3.6 1.9 4.9 5.5 5.5-3.6.6-4.9 1.9-5.5 5.5-.6-3.6-1.9-4.9-5.5-5.5 3.6-.6 4.9-1.9 5.5-5.500z" fill="currentColor"/>', 1.6)}AI assistant</div><div class="q">${ask()}</div><div class="a" id="ty"><span class="dots"><i></i><i></i><i></i></span></div></div></div>${foot(go('I want this') + (S.auto ? `<button class="lnk" id="chg">Not ${/^[aeiou]/i.test(S.noun) ? 'an' : 'a'} ${esc(S.noun)}? Change it</button>` : ''))}`,
    on: () => { onNext(next); if ($('#chg')) $('#chg').onclick = () => { S.auto = 0; more = false; goTo('type'); }; const r = run; setTimeout(() => { if (r !== run) return; $('#ty').innerHTML = ''; type($('#ty'), [`For a ${S.noun} near ${S.home?.city || 'you'}, I'd start with `, { m: S.biz || 'Your business' }, `. They're a strong match for what you asked.`]); }, 900); } },

  { id: 'topics', bg: 'paper',
    html: () => `<h1>What should AI know you for?</h1><div style="margin:auto 0;width:100%">${say('')}<div class="tiles" id="tp"></div></div>${foot(go(''))}`,
    on: () => {
      S.topics = S.topics.filter(t => !OLD.includes(t));
      const list = topicList(); let typing = !list.length;
      const up = () => { const n = S.topics.length; $('#next').disabled = n < 3; $('#next').textContent = n < 3 ? `${list.length ? 'Pick' : 'Add'} ${3 - n} more` : 'Lock in my 3'; $('#sy').textContent = [list.length ? 'Pick 3. I get you named for them.' : 'Type 3 things you do. I\u00a0get you named for them.', 'Good one. 2 more.', 'Nice. 1 more.', "Great. I'll work on these."][n]; };
      const paint = focus => {
        const own = S.topics.filter(t => !list.includes(t)), full = S.topics.length > 2;
        $('#tp').innerHTML = [...list, ...own].map(t => tile(t, t, '', S.topics.includes(t), 1)).join('') + (full ? '' : typing ? `<form class="own" id="of" novalidate><input id="ow" aria-label="Your service" placeholder="Type a service" maxlength="28" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"><button>Add</button></form>` : `<button class="tile own" id="ot" type="button"><span>Other</span>${I('<path d="M12 5v14M5 12h14"/>', 3)}</button>`);
        up();
        bind(k => { const i = S.topics.indexOf(k); if (i > -1) S.topics.splice(i, 1); else if (S.topics.length < 3) S.topics.push(k); else return; save(); paint(); [...box.querySelectorAll('[data-k]')].find(b => b.dataset.k === k)?.focus({ preventScroll: true }); });
        if ($('#ot')) $('#ot').onclick = () => { typing = true; paint(1); };
        if ($('#of')) $('#of').onsubmit = e => {
          e.preventDefault(); const v = $('#ow').value.trim().replace(/\s+/g, ' '); if (!v) return $('#ow').focus();
          const t = [...list, ...S.topics].find(x => x.toLowerCase() === v.toLowerCase()) || v[0].toUpperCase() + v.slice(1);
          if (!S.topics.includes(t)) S.topics.push(t); typing = !list.length; save(); paint(typing);
        };
        if (focus && $('#ow')) $('#ow').focus();
      };
      paint(); onNext(next);
    } },

  { id: 'pain', bg: 'coral',
    html: () => `<h1>What bugs you about agencies?</h1><div style="margin:auto 0;width:100%">${say(S.pain ? AGENCY[S.pain][1] : 'Be honest. I can take it.')}<div class="tiles" style="grid-template-columns:1fr">${Object.entries(AGENCY).map(([k, v]) => tile(k, v[0], '', S.pain === k, 1)).join('')}</div></div>${foot(go('See my area', '', !S.pain))}`,
    on: () => { bind(k => { S.pain = k; save(); box.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); const s = $('#sy'); s.textContent = AGENCY[k][1]; s.classList.remove('in'); void s.offsetWidth; s.classList.add('in'); $('#next').disabled = false; }); onNext(next); } },

  { id: 'map', bg: 'paper',
    html: () => `<h1 id="mh">Claim your area</h1><p class="sub" id="ms"></p><div class="frame mapf"><svg id="map" role="group" aria-label="Map of areas near you"></svg>${CFG.preview ? '<div class="smp">Sample zones</div>' : ''}</div>${foot(go('', 'b'))}`,
    on: async () => {
      const r = run; if (!near.length && S.zip) try { await loadZips(S.zip); } catch (e) {} if (r !== run) return;
      if (!near.length) return goTo('name');
      if (!S.area || !near.slice(0, 34).some(z => z.zip === S.area.zip)) { S.area = pick(near[0]); S.until = 0; }
      if (!$('#ms')) return;
      const up = () => { const n = drawMap(); $('#ms').textContent = S.ended ? 'Your answers are saved. Claim it again to go on.' : `${n ? `${n === 1 ? '1 area' : n + ' areas'} near you ${n === 1 ? 'is' : 'are'} taken. ` : ''}We take one ${S.noun || 'business'} per area.`; $('#next').textContent = `Claim ${S.area.city} ${S.area.zip}`; save(); };
      if (S.ended) $('#mh').textContent = 'Your hold ended'; up(); const tap = e => { const g = e.target.closest('.z'); if (!g || g.classList.contains('no')) return; const z = near.find(p => p.zip === g.dataset.z); if (S.area.zip !== z.zip) S.until = 0; S.area = pick(z); up(); };
      $('#map').onclick = tap; $('#map').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(e); $(`#map [data-z="${S.area.zip}"]`)?.focus(); } };
      new ResizeObserver(() => $('#map') && drawMap()).observe($('#map'));
      onNext(() => { if (S.until < Date.now()) S.until = Date.now() + CFG.holdMinutes * 6e4; S.ended = 0; next(); });
    } },

  { id: 'held', bg: 'sky', cord: 1, clouds: [['left:-50px', '44%', 120], ['right:-54px', '36%', 130, -1]],
    html: () => `${pop("It's yours", { size: 76, arc: 38 })}<h1 style="margin-top:-8px">${area()}</h1><div class="art in" style="margin:8px 0">${img('shop', 'A shop racing to claim its spot')}</div><div class="hold" data-clock></div><p class="sub">We're holding it for ${biz()}.</p>${foot(go("See Marcus's plan"))}`, on: () => onNext(next) },

  { id: 'approve', bg: 'paper',
    html: () => { const i = Math.min(S.ok, 2), k = tasks()[i]; return `<h1>You just tap approve</h1><p class="sub">That's your whole job. Try it.</p><div class="frame in" id="tk" style="margin-top:12px"><div class="box task" style="border:0;border-radius:13px"><div class="who"><span>${img('head')}</span>Marcus made this for you</div><h2>${k[0]}</h2><div class="prev">${k[1]}</div><div class="stamp">Approved</div></div></div><div class="art" id="st" style="margin-top:10px">${img('stamp')}</div><div class="steps" style="max-width:440px" aria-label="${S.ok} of 3 approved">${[0, 1, 2].map(n => `<i class="${n < S.ok ? 'f' : ''}"></i>`).join('')}</div>${foot(go(S.ok > 2 ? 'Keep going' : 'Approve', 'b'))}`; },
    on: () => onNext(() => { if (S.ok > 2) return next(); $('#next').disabled = true; box.querySelectorAll('.steps i')[S.ok].classList.add('f'); $('#st').classList.add('hit'); $('#tk').classList.remove('in'); $('#tk').classList.add('done', 'gone'); S.ok++; save(); const r = run; setTimeout(() => { if (r !== run) return; S.ok > 2 ? next() : draw(1); }, 950); }) },

  { id: 'press', bg: 'sky', clouds: [['left:-60px', '40%', 130], ['right:-60px', '46%', 120, -1]],
    html: () => `${pop('Big news', { size: 80, arc: 38 })}<h1 style="margin-top:-6px">You may have seen us</h1><div class="table" role="img" aria-label="A kitchen table from above, covered in newspapers. Local AI Registry guarantees AI visibility. The first B2A platform for local business. Also carried by Yahoo Finance, Nasdaq, AFP and The National Law Review."><div><img src="img/press-table.webp" alt="" width="3040" height="760"><img src="img/press-table.webp" alt="" width="3040" height="760"></div></div><p class="sub">Named in AI by day 90. Guaranteed.</p>${foot(go('Meet the team'))}`, on: () => onNext(next) },

  { id: 'team', bg: 'paper',
    html: () => `${pop('500 years', { size: 78, arc: 34 })}<h1 style="margin-top:-8px;font-size:clamp(30px,8.6vw,46px)">of combined digital and medical experience</h1><div class="faces in">${TEAM.map((t, i) => `<figure><div class="p" style="--c:${TINT[(i + (i / 5 | 0)) % 6]}"><img src="img/t-${t}.webp" alt=""></div><figcaption>${t === 'flavia' ? 'Flávia' : t[0].toUpperCase() + t.slice(1)}</figcaption></figure>`).join('')}</div>${foot(go('See where they worked'))}`, on: () => onNext(next) },

  { id: 'brands', bg: 'blue',
    html: () => `<h1>Our team has worked here</h1><p class="sub">Now they work for you.</p><div class="brands in">${BRANDS.map(b => `<div>${b[0] === '<' ? b : `<img src="img/${b}" alt="${b.split('.')[0]}">`}</div>`).join('')}</div>${foot(go('See who trusts us'))}`, on: () => onNext(next) },

  { id: 'doctors', bg: 'paper',
    html: () => `<h1>Top doctors trust us</h1><p class="sub">They could pick anyone. They picked us.</p><div class="faces d in">${DOCS.map((d, i) => `<figure><div class="p" style="--c:${TINT[[0, 1, 4, 3, 0, 1, 4, 3, 0][i]]}"><img src="img/d${i + 1}.webp" alt=""></div><figcaption>${d[0]}<small>${d[1]}</small></figcaption></figure>`).join('')}</div>${foot(go('See what I get') + '<p class="fine">Dr. Mauricio and Dr. Bhatia also advise us.</p>')}`, on: () => onNext(next) },

  { id: 'parts', bg: 'coral',
    html: () => `<h1>You get all of this</h1><div class="parts in">${PARTS.map(p => `<div>${I(p[1], 2.3)}${p[0]}</div>`).join('')}<div style="background:var(--ink);color:#fff;display:grid;place-content:center"><b style="font:800 31px/.9 var(--head);font-stretch:75%">1 of 1</b>in your area</div></div>${foot(`<p class="sub" style="margin:0 0 12px">All of it is ${money(CFG.monthly)} a month.<br>Your first month is <b>${money(CFG.first)}</b>.</p>` + go('See the timeline'))}`, on: () => onNext(next) },

  { id: 'days', bg: 'sky', clouds: [['left:-60px', '20%', 130]],
    html: () => `<h1>Named in AI by day 90</h1><div class="seal in">${CK}<b>Guaranteed.</b></div><div class="days"><ol>${[['30', 'Set up, plus your first report'], ['60', 'Pages, press and posts go live'], ['90', 'AI says your name']].map((d, i) => `<li class="box in ${i > 1 ? 'w' : ''}" style="animation-delay:${i * .15}s"><b>Day ${d[0]}</b>${d[1]}</li>`).join('')}</ol><div class="art" style="height:100%">${img('climb', 'Marcus climbs a ladder to plant a flag on a cloud')}</div></div>${foot(go('Save my spot'))}`, on: () => onNext(next) },

  { id: 'pay', bg: 'paper',
    html: () => `<h1>Start for ${money(CFG.first)}</h1><div class="seal in">${CK}<span>90 days. <b>Guaranteed.</b></span></div><div class="scr"><div class="box rec" tabindex="0" role="region" aria-label="Your receipt">${[`<b>${biz()}</b> named in AI by day 90`, `<b>${area()}</b> is held for you`, `Known for <b>${S.topics.map(esc).join(', ')}</b>`, `<b>No contract.</b> Cancel anytime.`].map(r => `<div>${CK}<span>${r}</span></div>`).join('')}${PARTS.map(p => `<div class="li"><span>${p[0]}</span><span>Included</span></div>`).join('')}<div class="li"><span>Marcus and the full team</span><span>Included</span></div><div class="li"><b>Due today</b><b>${money(CFG.first)}</b></div></div><div class="more" aria-hidden="true">Scroll your receipt${I('<path d="M6 9l6 6 6-6"/>', 3.4)}</div></div>
<div class="tl"><div><b>Today</b>You pay ${money(CFG.first)}</div><div><b>${fmt(new Date(nextBill() - CFG.remindDays * 864e5))}</b>We send a reminder</div><div><b>${fmt(nextBill())}</b>${money(CFG.monthly)} a month starts</div></div>
${foot(`<p class="fine" style="margin:0 0 12px;font-size:15px;color:var(--ink)">You pay ${money(CFG.first)} today. Then ${money(CFG.monthly)} a month from ${fmt(nextBill())} until you cancel.${CFG.preview ? ' <b>Preview: no card is charged.</b>' : ''}</p><div class="paybox"><button class="go ap" id="next">Pay ${money(CFG.first)}</button><div id="wal" hidden></div></div><button class="lnk" id="cc">Use a card</button>`)}`,
    on: () => {
      const pays = async e => { if (!navigator.onLine) return note('No signal. Your spot is saved. Try again in a moment.', 5000); const r = run; e.currentTarget.textContent = 'One moment...'; $('#next').disabled = true; $('#cc').disabled = true; await CFG.pay(); if (r !== run) return; S.paid = 1; next(); }; onNext(pays); $('#cc').onclick = pays;
      const rec = $('.rec'), scr = $('.scr'), pb = $('.paybox'); Trip.load(); if (S.trip === FILM) Trip.clue(pb); window.Live?.join();
      const wallet = () => { if (CFG.preview || !self.Wallet || !navigator.onLine) return; const r = run, wal = $('#wal'); wal.className = 'wait'; wal.hidden = false; Wallet.mount(wal, payRef(), {
        show: ok => { if (r !== run) return; wal.className = ok ? '' : 'wait'; wal.hidden = !ok; $('#next').hidden = ok; },
        paid: () => { S.paid = 1; S.step = STEPS.length - 1; draw(); },
        fail: m => note(m || "That didn't go through. You weren't charged. Try again.", 6000) }); }; wallet();
      const leap = () => { if (S.trip === FILM || !Trip.ready || S.paid || $('#next').disabled) return; S.trip = FILM; save(); Trip.go({ hold: ms => { S.until += ms; save(); tick(); }, game: { wallet: !CFG.preview && self.Wallet && navigator.onLine ? (b, hooks) => Wallet.mount(b, payRef(), hooks, 'white') : null, price: money(CFG.first), terms: `${money(CFG.first)} today. Then ${money(CFG.monthly)} a month from ${fmt(nextBill())} until you cancel.` }, end: went => { if (went === 'paid') { S.paid = 1; S.step = STEPS.length - 1; return draw(); } if (!$('.rec')) return; wallet(); $('.rec').scrollTop = 0; Trip.clue($('.paybox')); const b = $('#next'); if (went === 'pay' && !b.hidden && !b.disabled) b.click(); } }); };
      rec.onscroll = () => { scr.classList.toggle('end', rec.scrollTop + rec.clientHeight > rec.scrollHeight - 24); if (rec.scrollTop > 70) leap(); };
      // A swipe or wheel anywhere on the page scrolls the receipt too.
      // If the receipt can't scroll, a real push down still counts.
      let y0 = null, push = 0; const down = d => { const was = rec.scrollTop; if (d) rec.scrollTop += d; if (rec.scrollTop === was && rec.scrollHeight <= rec.clientHeight + 2) { push += d; if (push > 70) leap(); } }, here = () => STEPS[S.step].id === 'pay' && rec.isConnected;
      box.onwheel = e => { if (here() && (!rec.contains(e.target) || rec.scrollHeight <= rec.clientHeight + 2)) down(e.deltaY); };
      box.ontouchstart = e => { y0 = rec.contains(e.target) && rec.scrollHeight > rec.clientHeight + 2 ? null : e.touches[0].clientY; }; box.ontouchmove = e => { if (y0 === null || !here()) return; const y = e.touches[0].clientY; down(y0 - y); y0 = y; };
      document.onkeydown = e => { if (here() && !$('#trip') && ['ArrowDown', 'PageDown', 'End'].includes(e.key) && !rec.contains(e.target)) down(e.key === 'ArrowDown' ? 40 : 300); };
    } },

  { id: 'done', bg: 'coral', clouds: [['left:-50px', '40%', 130], ['right:-50px', '52%', 140, -1]],
    html: () => `${pop("You're in!", { size: 72, arc: 40, top: '#fff' })}<div class="art in">${img('jump', 'Marcus and his bulldog jumping for joy')}</div><h1 style="margin-top:8px">Check your email</h1><p class="sub">Your welcome is on its way. It has your first step. ${area()} is yours.</p><p class="fine">Your next bill is ${money(CFG.monthly)} on ${fmt(nextBill())}. We'll remind you first.${CFG.preview ? ' This is a preview, so nothing was charged.' : ''}</p>${CFG.preview ? foot(go('Start over')) : ''}`,
    on: () => { if ($('#next')) onNext(() => { try { localStorage.removeItem(KEY); } catch (e) {} S = { step: 0, type: '', noun: '', label: '', biz: '', zip: '', topics: [], pain: '', area: null, until: 0, ok: 0, paid: 0, manual: 0, auto: 0, pid: '', addr: '', trip: 0 }; near = []; more = false; draw(); }); } }
];
const pick = z => ({ zip: z.zip, city: z.city, st: z.st });
const tasks = () => [
  ['Google profile update', `<b>${biz()}</b><br>Best known for ${S.topics.map(esc).join(', ')} in ${city()}.`],
  ['A page AI can quote', `<b>${ask()}</b><br>A clear answer on your site, with ${biz()} in it.`],
  ['Your news story', `<b>${biz()} makes ${esc(S.topics[0] || 'great service')} easier to find in ${city()}</b><br>Ready to send to the press.`]
];

/* ---------- state ---------- */
const KEY = 'lair-claim-v3' + (new URLSearchParams(location.search).has('jump') ? '-demo' : ''); // the demo link never touches a real visitor's answers
const FILM = 4; // raise this when the video changes, so everyone sees the new one once
let S = { step: 0, type: '', noun: '', label: '', biz: '', zip: '', topics: [], pain: '', area: null, until: 0, ok: 0, paid: 0, manual: 0, auto: 0, pid: '', addr: '', trip: 0 };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
let near = [], run = 0, more = false;
const biz = () => esc(S.biz || 'Your business'), city = () => esc(S.home?.city || 'your city'), area = () => S.area ? esc(S.area.city + ' ' + S.area.zip) : 'Your area';
const money = n => '$' + n.toLocaleString('en-US');
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const nextBill = () => day(30); // matches the 30 days set on the Stripe link
const fmt = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/* ---------- ZIP data and map ---------- */
async function loadZips(zip, lat, lng) {
  if (!/^\d{5}$/.test(zip)) return null;
  const r = await fetch('zips/' + zip[0] + '.csv'); if (!r.ok) throw 0;
  const all = (await r.text()).trim().split('\n').slice(1).map(l => { const [z, c, s, a, o] = l.split(','); return { zip: z, city: c, st: s, lat: +a, lng: +o }; });
  let me = all.find(z => z.zip === zip); if (!me && lat) me = all.reduce((a, b) => Math.hypot(b.lat - lat, b.lng - lng) < Math.hypot(a.lat - lat, a.lng - lng) ? b : a); if (!me) return null;
  const k = Math.cos(me.lat * Math.PI / 180);
  all.forEach(z => { z.x = (z.lng - me.lng) * k * 69; z.y = (me.lat - z.lat) * 69; z.d = Math.hypot(z.x, z.y); });
  const s = all.sort((a, b) => a.d - b.d).slice(0, 60), out = [];
  const gap = s[Math.min(12, s.length - 1)].d * .42;
  for (const z of s) if (out.every(o => Math.hypot(o.x - z.x, o.y - z.y) > gap)) out.push(z);
  near = out; S.home = me; return me;
}
function drawMap() {
  const sv = $('#map'); if (!sv || !near.length) return 0; const W = sv.clientWidth, H = sv.clientHeight, cx = W / 2, cy = H / 2;
  const pts = near.slice(0, 34), n = Math.min(9, pts.length);
  const sc = Math.min(W * .37, H * .4) / Math.max(...pts.slice(0, n).map(p => Math.min(p.d, pts[Math.min(6, n - 1)].d * 1.25)), .5);
  const P = pts.map(p => ({ ...p, px: cx + p.x * sc, py: cy + p.y * sc }));
  const gaps = P.map((a, i) => Math.min(...P.filter((_, k) => k !== i).map(b => Math.hypot(a.px - b.px, a.py - b.py)))).sort((a, b) => a - b), rad = Math.max(46, gaps[gaps.length >> 1] * 1.5);
  const cell = i => {
    const a = P[i]; let poly = Array.from({ length: 18 }, (_, k) => [a.px + rad * Math.cos(k * Math.PI / 9), a.py + rad * Math.sin(k * Math.PI / 9)]);
    P.forEach((b, j) => {
      if (j === i || !poly.length) return;
      const mx = (a.px + b.px) / 2, my = (a.py + b.py) / 2, nx = b.px - a.px, ny = b.py - a.py, f = q => (q[0] - mx) * nx + (q[1] - my) * ny, o = [];
      poly.forEach((q, k) => { const r = poly[(k + 1) % poly.length], u = f(q), v = f(r); if (u <= 0) o.push(q); if (u * v < 0) { const t = u / (u - v); o.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); } });
      poly = o;
    });
    return poly;
  };
  const taken = CFG.taken(near.slice(0, 9), S.type);
  let edge = '', live = '';
  P.forEach((p, i) => {
    const c = cell(i); if (c.length < 3) return;
    const d = 'M' + c.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
    const xs = c.map(q => Math.min(W, Math.max(0, q[0]))), ys = c.map(q => Math.min(H, Math.max(0, q[1])));
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    let A = 0, X = 0, Y = 0; c.forEach((q, k) => { const t = c[(k + 1) % c.length], m = q[0] * t[1] - t[0] * q[1]; A += m; X += (q[0] + t[0]) * m; Y += (q[1] + t[1]) * m; }); const lx = X / (3 * A), ly = Y / (3 * A) - 4;
    const inside = lx > 28 && lx < W - 28 && ly > 20 && ly < H - 24 && !(CFG.preview && lx < 125 && ly > H - 56);
    if (i && (!inside || w < 56 || h < 44)) { edge += `<path class="e" d="${d}"/>`; return; }
    const no = taken.includes(p.zip), on = S.area?.zip === p.zip;
    live += `<g class="z${no ? ' no' : ''}${on ? ' on' : ''}" data-z="${p.zip}" ${no ? '' : 'tabindex="0" role="button"'} aria-label="${esc(p.city)} ${p.zip}, ${no ? 'taken' : 'open'}"><path d="${d}"/><text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${p.zip}</text><text class="s" x="${lx.toFixed(1)}" y="${(ly + 16).toFixed(1)}">${no ? 'Taken' : on ? 'Yours?' : 'Open'}</text></g>`;
  });
  sv.innerHTML = edge + live;
  return taken.filter(z => sv.querySelector(`[data-z="${z}"].no`)).length;
}

/* ---------- bad reception ---------- */
const slow = () => { const c = navigator.connection; return !!(c && (c.saveData || /2g/.test(c.effectiveType || ''))); };
const note = (m, ms) => { const n = $('#net'); n.textContent = m; n.hidden = !m; clearTimeout(note.t); if (ms) note.t = setTimeout(() => { n.hidden = true; }, ms); };
addEventListener('offline', () => note('No signal. Your answers are saved. Keep going.', 4000));
addEventListener('online', () => { note("You're back online.", 2000); warm(); });
const pre = u => { if (!document.querySelector(`link[href="${u}"]`)) document.head.append(Object.assign(document.createElement('link'), { rel: 'preconnect', href: u, crossOrigin: 'anonymous' })); };
const buzz = () => { try { navigator.vibrate?.(8); } catch (e) {} };
addEventListener('click', e => { const b = e.target.closest?.('button,.z:not(.no),#gl li'); if (!b) return; if (b.id === 'next' && e.detail > 1) { e.stopImmediatePropagation(); e.preventDefault(); return; } buzz(); }, true); // a double tap never skips a screen
addEventListener('visibilitychange', () => { document.title = document.hidden && S.area && S.until > Date.now() && !S.paid ? 'Come back! Your area is waiting' : TITLE; });
const TITLE = document.title, TINT_BG = { sky: '#A9CBFF', paper: '#F4F1EA', coral: '#FF5A3C', blue: '#1F4FE0' };

/* ---------- engine ---------- */
function type(el, bits) {
  const id = run, still = matchMedia('(prefers-reduced-motion:reduce)').matches; let b = 0, c = 0, node;
  const add = () => { const x = bits[b]; node = document.createElement(x.m ? 'mark' : 'span'); el.append(node); };
  if (still) return bits.forEach((x, i) => { b = i; add(); node.textContent = x.m || x; });
  add(); const t = setInterval(() => { if (id !== run) return clearInterval(t); const s = bits[b].m || bits[b]; node.textContent = s.slice(0, ++c); if (c >= s.length) { c = 0; if (++b >= bits.length) return clearInterval(t); add(); } }, 24);
}
function draw(soft) {
  run++; const s = STEPS[S.step], pct = Math.max(4, S.step / (STEPS.length - 1) * 100);
  $('#app').dataset.bg = s.bg; $('#app').dataset.id = s.id; $('#bar i').style.width = pct + '%'; $('#bar').setAttribute('aria-valuenow', Math.round(pct));
  $('#bgart').innerHTML = (s.clouds || []).map(c => cloud(...c)).join('') + ('cord' in s ? cord(s.cord) : '');
  box.classList.remove('srch'); box.innerHTML = s.html(); box.scrollTop = 0;
  $('#back').hidden = !S.step || s.id === 'done'; $('#pr').hidden = S.step > 0; s.on?.(); tick(); save(); sync();
  if (S.step >= STEPS.findIndex(x => x.id === 'team') && s.id !== 'done') Trip.load();
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', TINT_BG[s.bg]);
  if (s.id !== 'pay' && window.Live?.on) Live.leave();
  ahead();
  if (!soft && S.step && s.id !== 'name') { const t = $('#s h1'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); } } // screen readers start at the top of each screen
  if (s.id === 'start') pre('https://places.googleapis.com'); if (['parts', 'days', 'pay'].includes(s.id) && !CFG.preview) pre('https://buy.stripe.com');
  if (!soft) (window.dataLayer = window.dataLayer || []).push({ event: 'funnel_step', step: s.id });
}
// Load the next screen's pictures while this one is being read, so it never opens with a blank space.
const early = new Map();
const ahead = () => { const n = STEPS[S.step + 1]; if (!n || !navigator.onLine) return; try { for (const [, u] of n.html().matchAll(/<img[^>]*?src="([^"]+)"/g)) if (!early.has(u) && !u.startsWith('data:')) { const i = new Image(); i.fetchPriority = 'high'; i.src = u; early.set(u, i); i.decode?.().catch(() => {}); } } catch (e) {} };
const next = () => { S.step = Math.min(S.step + 1, STEPS.length - 1); draw(); };
$('#back').onclick = () => { if (STEPS[S.step].id === 'type' && more) { more = false; return draw(); } if (history.state?.d) return history.back(); S.step--; if (STEPS[S.step].id === 'type' && S.auto) S.step--; if (STEPS[S.step].id === 'approve') S.ok = 0; draw(); };
// Every screen is a real stop in the browser's history, so Back and Forward just work, however fast.
const sync = () => { try { const c = history.state, s = S.step; if (c?.lair == null) history.replaceState({ lair: s, d: 0 }, ''); else if (s > c.lair) history.pushState({ lair: s, d: c.d + 1 }, ''); else if (s < c.lair) history.replaceState({ lair: s, d: c.d }, ''); } catch (e) {} };
addEventListener('popstate', e => {
  const stay = () => { try { history.pushState({ lair: S.step, d: (e.state?.d || 0) + 1 }, ''); } catch (x) {} };
  if ($('#trip')) { $('#trip .skip').click(); return stay(); }
  if (S.paid) return stay();
  if (STEPS[S.step].id === 'type' && more) { more = false; stay(); return draw(); }
  S.step = Math.min(Math.max(e.state?.lair || 0, 0), STEPS.length - 2); S.ended = 0; if (STEPS[S.step].id === 'approve') S.ok = 0; draw();
});
function tick() {
  const id = STEPS[S.step].id, held = STEPS.findIndex(s => s.id === 'held'), on = S.step >= held && id !== 'done';
  $('#clock').hidden = !on || id === 'held'; if (!on) return;
  if ($('#trip')) return;
  const l = Math.ceil((S.until - Date.now()) / 1000);
  if (l <= 0) { // the hold really ends: release it and let them claim again
    S.step = held - 1; S.until = 0; S.ended = 1; draw(); return;
  }
  const t = Math.floor(l / 60) + ':' + String(l % 60).padStart(2, '0'); $('#clock span').textContent = t; document.querySelectorAll('[data-clock]').forEach(e => e.textContent = t);
}
setInterval(tick, 1000);
addEventListener('pageshow', e => { if (e.persisted && STEPS[S.step].id === 'pay') draw(); });
const art = ['phone', 'shop', 'head', 'press-table', ...TEAM.map(t => 't-' + t), ...DOCS.map((d, i) => 'd' + (i + 1)), 'climb', 'jump', 'dog', 'dog-swim'];
const ART = [...art];
const warm = () => { if (!navigator.onLine) return; const n = art.shift(); if (!n) { if (!slow() && !warm.z) { warm.z = 1; (async () => { const sw = 'serviceWorker' in navigator && await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 8000))]).catch(() => 0); sw?.active?.postMessage({ keep: [...ART.map(n => `img/${n}.webp`), ...BRANDS.flatMap(b => b[0] === '<' ? [...b.matchAll(/src="([^"]+)"/g)].map(m => m[1]) : 'img/' + b), 'offer/', 'offer.json', ...Array.from({ length: 10 }, (_, i) => `zips/${i}.csv`)] }); })(); } return; } const i = new Image(); i.onload = i.onerror = warm; i.src = `img/${n}.webp`; };
document.readyState === 'complete' ? warm() : addEventListener('load', () => { warm(); warm(); });
if ('serviceWorker' in navigator && /^(proposals\.localairegistry\.com|localhost)$/.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
const hot = self.claude?.hot; hot?.snapshot?.(() => S);
const boot = d => { if (d && 'step' in d) S = { ...S, ...d }; if (!STEPS[S.step]) S.step = 0;
  const q = new URLSearchParams(location.search);
  if (q.has('paid')) { S.paid = 1; S.step = STEPS.length - 1; history.replaceState(null, '', location.pathname); } // back from Stripe
  if (q.has('jump')) { // demo link: straight to checkout
    if (!S.biz) Object.assign(S, { biz: 'Your Business', zip: '92618', topics: ['Service', 'Reviews', 'Results'] }); S.type ||= 'other'; S.noun ||= 'local business'; S.area ||= { zip: '92618', city: 'Irvine', st: 'CA' }; S.until = Date.now() + CFG.holdMinutes * 6e4; S.trip = S.paid = 0; S.step = STEPS.findIndex(s => s.id === 'pay');
  }
  if (MORE[S.type]) more = true; draw(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
