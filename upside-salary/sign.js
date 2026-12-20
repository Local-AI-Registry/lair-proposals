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
  pad.addEventListener('pointerdown', function (e) { e.preventDefault(); pad.setPointerCapture(e.pointerId); drawing = true; lastP = pos(e); ctx.beginPath(); ctx.arc(lastP.x, lastP.y, 1.2, 0, 7); ctx.fillStyle = '#0B1A2E'; ctx.fill(); mark(); });
  pad.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pos(e); ctx.beginPath(); ctx.moveTo(lastP.x, lastP.y); ctx.lineTo(p.x, p.y); ctx.stroke(); lastP = p; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { pad.addEventListener(k, function () { drawing = false; }); });
  function mark() { if (!inked) { inked = true; document.getElementById('sghint').style.opacity = 0; if (window.OB) OB.track('sign_draw', {}); } }
  document.getElementById('sgclr').addEventListener('click', function () { ctx.clearRect(0, 0, pad.width, pad.height); inked = false; document.getElementById('sghint').style.opacity = 1; });
  addEventListener('resize', size); size();

  function signedView(sig, me) {
    document.body.classList.add('ob-signed');
    var img = document.querySelector('[data-sgimg]'); if (img && sig.sig_png) img.src = sig.sig_png;
    var n = document.querySelector('[data-sgname]'); if (n) n.textContent = sig.legal_name;
    var w = document.querySelector('[data-sgwhen]'); if (w) w.textContent = fmt(sig.signed_at);
  }
  function apply(me) {
    document.querySelectorAll('[data-sgdate]').forEach(function (el) { el.textContent = fmt(me.sent_at); });
    var nm = document.getElementById('sgname'); if (nm && !nm.value) nm.value = me.name;
    document.querySelectorAll('.fillin').forEach(function (el) { if (/Contractor Name/.test(el.textContent)) { el.textContent = me.name; el.classList.add('filled'); } });
    if (me.signed) signedView(me.signed, me);
    if (location.hash === '#sign') setTimeout(function () { var s = document.getElementById('sign'); if (s) s.scrollIntoView({ block: 'start' }); }, 300);
  }
  if (window.OB) OB.onMe(apply);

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
    if (!document.getElementById('sgconsent').checked) { err.textContent = 'Check the box to agree to sign electronically.'; return; }
    if (!window.OB || !OB.t) { err.textContent = 'Open this page from your personal link to sign.'; return; }
    btn.disabled = true; btn.textContent = 'Signing...';
    var body = { t: OB.t, legal_name: name, sig_png: pad.toDataURL('image/png'), consent: true, consent_text: document.getElementById('sgconsenttext').textContent, version: 'AI-Scout-v2-template', sha: await sha() };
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
