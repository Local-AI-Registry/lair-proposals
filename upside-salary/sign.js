/* Agreement signing: company signatures dated the day the package was sent, signature pad, submit, congrats. */
(function () {
  var fmt = function (iso) { try { return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return ''; } };
  var pad = document.getElementById('sgpad'); if (!pad) return;
  var ctx = pad.getContext('2d'), drawing = false, inked = false, lastP = null;
  function size() {
    var r = pad.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    var img = inked ? pad.toDataURL() : null;
    pad.width = Math.round(r.width * d); pad.height = Math.round(r.height * d);
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0B1A2E';
    if (img) { var im = new Image(); im.onload = function () { ctx.drawImage(im, 0, 0, r.width, r.height); }; im.src = img; }
  }
  function pos(e) { var r = pad.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  pad.addEventListener('pointerdown', function (e) { e.preventDefault(); if (!pad.width || !pad.height) size(); pad.setPointerCapture(e.pointerId); drawing = true; lastP = pos(e); ctx.beginPath(); ctx.arc(lastP.x, lastP.y, 1.2, 0, 7); ctx.fillStyle = '#0B1A2E'; ctx.fill(); mark(); });
  pad.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pos(e); ctx.beginPath(); ctx.moveTo(lastP.x, lastP.y); ctx.lineTo(p.x, p.y); ctx.stroke(); lastP = p; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { pad.addEventListener(k, function () { drawing = false; }); });
  function mark() { if (!inked) { inked = true; document.getElementById('sghint').style.opacity = 0; if (window.OB) OB.track('sign_draw', {}); } }
  document.getElementById('sgclr').addEventListener('click', function () { ctx.clearRect(0, 0, pad.width, pad.height); inked = false; document.getElementById('sghint').style.opacity = 1; });
  addEventListener('resize', size); size();
  // The pad can be hidden when the page loads (it appears once their invite loads), which leaves a 0x0 canvas. Re-measure whenever it gets a size.
  if (window.ResizeObserver) new ResizeObserver(function () { var r = pad.getBoundingClientRect(); if (r.width && Math.round(r.width * (window.devicePixelRatio || 1)) !== pad.width) size(); }).observe(pad);

  function signedView(sig, me) {
    document.body.classList.add('ob-signed');
    var img = document.querySelector('[data-sgimg]'); if (img && sig.sig_png) img.src = sig.sig_png;
    var n = document.querySelector('[data-sgname]'); if (n) n.textContent = sig.legal_name;
    var w = document.querySelector('[data-sgwhen]'); if (w) w.textContent = fmt(sig.signed_at);
    var d = sig.terms && sig.terms.disclosed; if (d && typeof d.owns === 'boolean') { DISC.owns = d.owns; DISC.name = d.name || ''; DISC.what = d.what || ''; discPaint(); }
    var q = document.querySelector('.discq'); if (q) q.hidden = true;
  }
  function apply(me) {
    document.querySelectorAll('[data-sgdate]').forEach(function (el) { el.textContent = fmt(me.sent_at); });
    var nm = document.getElementById('sgname'); if (nm && !nm.value) nm.value = me.name;
    document.querySelectorAll('.fillin').forEach(function (el) { if (/Contractor Name/.test(el.textContent)) { el.textContent = me.name; el.classList.add('filled'); } });
    var T = window.OBTerms ? OBTerms.clean(me.terms || {}) : {};
    // Per-rep company signer: Eric countersigns after they sign, instead of Steve and Aneesh signing on delivery.
    if (T.sign_coo) { var fo = document.querySelector('[data-cosig="founders"]'), co = document.querySelector('[data-cosig="coo"]'); if (fo) fo.hidden = true; if (co) co.hidden = false; }
    // Per-rep internal role name, worded as in the negotiated agreement.
    if (T.internal_role) { var s1 = document.querySelector('[data-internal-s1]'), r1 = document.querySelector('[data-internal-r]');
      if (s1) s1.textContent = 'the Company designates internally as "' + T.internal_role + '" and under the external title';
      if (r1) r1.textContent = 'Internally designated "' + T.internal_role + '." External title: '; }
    // Per-rep agreed disclosure: Section 11 is filled in with the wording already agreed, and the question is locked.
    if (T.disc_name && T.disc_what) { DISC.owns = true; DISC.name = T.disc_name; DISC.what = T.disc_what; DISC.agreed = true; discPaint(); var dq = document.querySelector('.discq'); if (dq) dq.hidden = true; var s11 = document.querySelector('[data-s11]'); if (s11) s11.textContent = 'including section 11 as we agreed,'; }
    var ext = me.signed && /^external:/.test(me.signed.agreement_version || '') ? me.signed.agreement_version.slice(9) : '';
    if (ext) {
      // They signed before this platform. That copy is their agreement, so this page points to it instead of showing our template.
      document.body.classList.add('ob-signed');
      setTimeout(function () { var mn = document.querySelector('main'); if (mn) mn.innerHTML = '<section class="sec" style="text-align:center;padding:clamp(56px,10vw,120px) 20px"><span class="eye">Your agreement</span><h2><span class="g">You\u2019re already</span> signed.</h2><p style="max-width:34em;margin:18px auto 0">You signed on ' + fmt(me.signed.signed_at) + ' in ' + ext.replace(/[<>&"]/g, '') + '. That copy is your agreement, and nothing in it has changed. Need a copy? Text Zara.</p><p style="margin-top:26px"><a class="cta" href="../">Open your dashboard</a></p></section>'; }, 0);
      return;
    }
    if (me.signed) signedView(me.signed, me);
    if (location.hash === '#sign') setTimeout(function () { var s = document.getElementById('sign'); if (s) s.scrollIntoView({ block: 'start' }); }, 300);
  }
  if (window.OB) OB.onMe(apply);

  /* Address with Google lookup (rep.js provides OBAddr). Typed addresses are accepted if lookup is unavailable. */
  var ADDR = null, sgaddr = document.getElementById('sgaddr');
  if (sgaddr) {
    var hook = function () { if (!document.getElementById('sgaddrs')) return; if (window.OBAddr) window.OBAddr(sgaddr, document.getElementById('sgaddrs'), function (a) { ADDR = a; }); else setTimeout(hook, 300); };
    hook(); sgaddr.addEventListener('input', function () { if (ADDR && sgaddr.value !== ADDR.formatted) ADDR = null; });
  }
  /* Section 11: disclosed business. They answer No or Yes, and the agreement text fills itself in. */
  var DISC = { owns: null, name: '', what: '' };
  function discText(d) {
    if (d.owns === false) return 'None. The Contractor has disclosed no other business.';
    if (d.owns === true) { var n = d.name || '[Business name]', w = d.what || '[what it does]';
      return 'The Contractor has disclosed that the Contractor owns ' + n + ', which ' + (d.agreed ? '' : 'provides ') + w + '. The Company agrees that these services, as described, are not a conflict of interest under this Section 11. The Contractor will notify the Company in writing before ' + n + ', or any other business of the Contractor, offers AI-visibility, local-listings, or reputation-management services.'; }
    return '[Choose No or Yes above]';
  }
  function discPaint() {
    var t = document.getElementById('disctext'); if (!t) return;
    t.textContent = discText(DISC); t.classList.toggle('filled', DISC.owns === false || (DISC.owns === true && !!DISC.name && !!DISC.what));
    document.querySelectorAll('[data-term="disclosed"]').forEach(function (el) { el.textContent = DISC.owns === true ? (DISC.name || '[Business name]') : DISC.owns === false ? 'none' : '[Disclosed Business, if any]'; el.classList.toggle('filled', DISC.owns !== null); });
    document.querySelectorAll('[data-disc]').forEach(function (b) { var on = (b.getAttribute('data-disc') === 'yes') === DISC.owns && DISC.owns !== null; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    var f = document.getElementById('discf'); if (f) f.hidden = DISC.owns !== true;
  }
  document.querySelectorAll('[data-disc]').forEach(function (b) { b.addEventListener('click', function () { DISC.owns = b.getAttribute('data-disc') === 'yes'; discPaint(); if (DISC.owns) setTimeout(function () { document.getElementById('discname').focus(); }, 50); if (window.OB) OB.track('click', { text: 'Other business: ' + (DISC.owns ? 'yes' : 'no'), sec: 'disc' }); }); });
  ['discname', 'discwhat'].forEach(function (id) { var el = document.getElementById(id); if (el) el.addEventListener('input', function () { DISC[id === 'discname' ? 'name' : 'what'] = el.value.replace(/\s+/g, ' ').trimStart(); discPaint(); }); });
  discPaint();

  async function sha() {
    try {
      var txt = document.querySelector('.agr').innerText;
      var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
      return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
    } catch (e) { return ''; }
  }
  var form = document.getElementById('sgform'), err = document.getElementById('sgerr'), btn = document.getElementById('sgbtn');
  form.addEventListener('submit', async function (e) {
    if (window.OB && OB.preview) { e.preventDefault(); err.textContent = 'Preview only. Signing is turned off here.'; return; }
    e.preventDefault(); err.textContent = '';
    var name = document.getElementById('sgname').value.trim();
    if (name.length < 3) { err.textContent = 'Type your full legal name.'; return; }
    if (!inked) { err.textContent = 'Draw your signature in the box.'; return; }
    if (document.getElementById('disc')) {
      if (DISC.owns === null) { err.textContent = 'Answer section 11: do you own or run another business?'; document.getElementById('disc').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (DISC.owns && (DISC.name.trim().length < 2 || DISC.what.trim().length < 3)) { err.textContent = 'Add your business name and what it does in section 11.'; document.getElementById('disc').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    }
    if (sgaddr && !ADDR && sgaddr.value.trim().length < 10) { err.textContent = 'Add your address.'; sgaddr.focus(); return; }
    if (!document.getElementById('sgconsent').checked) { err.textContent = 'Check the box to agree to sign electronically.'; return; }
    if (!window.OB || !OB.t) { err.textContent = 'Open this page from your personal link to sign.'; return; }
    btn.disabled = true; btn.textContent = 'Signing...';
    var body = { t: OB.t, legal_name: name, sig_png: pad.toDataURL('image/png'), consent: true, consent_text: document.getElementById('sgconsenttext').textContent, address: ADDR || (sgaddr && sgaddr.value.trim() ? { formatted: sgaddr.value.trim() } : null), disclosed: { owns: DISC.owns, name: DISC.name.trim(), what: DISC.what.trim() }, version: window.OB_AGR_VERSION || 'ICA-v3', sha: await sha() };
    try {
      var r = await fetch(OB.api + 'ob-sign', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(body) });
      var j = await r.json();
      if (!r.ok || j.error) throw new Error(j.error || 'Something went wrong.');
      OB.track('signed', {}); OB.flush(true);
      signedView({ sig_png: body.sig_png, legal_name: name, signed_at: j.signed_at || new Date().toISOString() });
      var c = document.getElementById('congrats'); c.hidden = false; c.classList.add('go');
      setTimeout(function () { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
    } catch (x) { err.textContent = x.message || 'Something went wrong. Try again.'; btn.disabled = false; btn.textContent = 'Sign my agreement'; }
  });
})();
