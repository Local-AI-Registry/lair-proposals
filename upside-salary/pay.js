/* Pay tab: calculators that show how a book of business stacks up, using the rep's own signed rates.
   Plain math on cash actually collected; no promises. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var money = function (v) { return '$' + Math.round(v).toLocaleString('en-US'); };
  var short = function (v) { return v >= 1e6 ? '$' + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e3 ? '$' + Math.round(v / 1e3) + 'K' : money(v); };
  var T = null, S = { n: 1, how: 'close', price: 5000, years: 3, keep: true, deal: 250000 };

  function rates() {
    var lead = T.pct_lead, meet = T.pct_lead + T.pct_meet, close = T.pct_lead + T.pct_meet + T.pct_close;
    return { refer: lead, meet: meet, close: close };
  }
  function rate() { return rates()[S.how] / 100; }
  /* Month-by-month: add S.n clients a month; each pays S.price every month it stays.
     Closing bonus (if any) pays pct_intro on a client's first months for deals they close (only solo closes when intro_solo). */
  function series(months) {
    // Cohorts of clients by age; each month a new cohort of S.n joins. Conservative mode loses 20% a year, spread monthly.
    var out = [], cohorts = [], total = 0, keep = S.keep ? Math.pow(0.8, 1 / 12) : 1, intro = (T.pct_intro > 0 && T.intro_months > 0 && (T.intro_solo ? S.how === 'close' : S.how !== 'refer')) ? T.pct_intro / 100 : 0;
    var d91 = OBTerms.hasD91(T) ? (S.how === 'close' ? T.bonus_solo : T.bonus_team) * (S.price < 5000 ? 0.7 : 1) : 0;
    for (var m = 1; m <= months; m++) {
      cohorts.push({ age: 0, n: S.n });
      var pay = 0, alive = 0;
      cohorts.forEach(function (c) { var r = intro && c.age < T.intro_months ? Math.max(intro, rate()) : rate(); pay += c.n * S.price * r; if (d91 && c.age === 3) pay += c.n * d91; alive += c.n; c.age++; c.n *= keep; });
      total += pay; out.push({ m: m, pay: pay, total: total, clients: Math.round(alive) });
    }
    return out;
  }
  function chart(data) {
    var W = 640, H = 220, P = 30, max = Math.max.apply(null, data.map(function (d) { return d.pay; })) || 1, bw = (W - P * 2) / data.length;
    var bars = data.map(function (d, i) { var h = (d.pay / max) * (H - 50); return '<rect x="' + (P + i * bw + 1).toFixed(1) + '" y="' + (H - 24 - h).toFixed(1) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" fill="' + ((i + 1) % 12 === 0 ? '#FF5A3C' : '#1F4FE0') + '" opacity="' + ((i + 1) % 12 === 0 ? 1 : 0.85) + '"/>'; }).join('');
    var labels = data.filter(function (d) { return d.m % 12 === 0; }).map(function (d) { var x = P + (d.m - 0.5) * bw; return '<text x="' + x.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">Year ' + d.m / 12 + '</text><text x="' + x.toFixed(1) + '" y="' + (H - 30 - (d.pay / max) * (H - 50)).toFixed(1) + '" text-anchor="middle" class="pv">' + short(d.pay) + '/mo</text>'; }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="pchart" role="img" aria-label="Your monthly pay growing over time">' + bars + labels + '</svg>';
  }
  function paint() {
    var R = rates(), months = S.years * 12, d = series(months), last = d[d.length - 1], perClient = S.price * rate();
    $('pn').textContent = S.n; $('pyrs').textContent = S.years + (S.years === 1 ? ' year' : ' years');
    $('pmo').textContent = money(last.pay); $('ptot').textContent = money(last.total); $('pcl').textContent = last.clients;
    $('pchartw').innerHTML = chart(d);
    $('pone').textContent = money(perClient);
    var goals = [[OBIcon('story'), 'Your phone bill', 120], [OBIcon('car'), 'A car payment', 750], [OBIcon('cart'), 'Groceries for a family', 1200], [OBIcon('home'), 'Rent', 3000], [OBIcon('home'), 'A mortgage', 5000], [OBIcon('brief'), 'A second salary', 10000], [OBIcon('sun'), 'Never needing a boss again', 20000]];
    $('pgoals').innerHTML = goals.map(function (g) { var need = Math.max(1, Math.ceil(g[2] / perClient)); return '<div><i>' + g[0] + '</i><span><b>' + need + ' client' + (need > 1 ? 's' : '') + '</b><em>covers ' + g[1].toLowerCase() + ' (' + money(g[2]) + '/mo)</em></span></div>'; }).join('');
    var yrs = [1, 2, 3, 5, 10], full = series(120);
    $('pyears').innerHTML = '<tr><th>After</th><th>Clients paying</th><th>Your monthly check</th><th>Earned so far</th></tr>' + yrs.map(function (y) { var r = full[y * 12 - 1]; return '<tr><td>' + y + ' year' + (y > 1 ? 's' : '') + '</td><td>' + r.clients + '</td><td><b>' + money(r.pay) + '</b></td><td>' + money(r.total) + '</td></tr>'; }).join('');
    if ($('pdeal')) { $('pdealv').textContent = money(S.deal); $('pdealo').textContent = money(S.deal * T.pct_lumis / 100); }
    document.querySelectorAll('[data-phow]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-phow') === S.how); });
    document.querySelectorAll('[data-pprice]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-pprice') === S.price); });
    document.querySelectorAll('[data-pyr]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-pyr') === S.years); });
    document.querySelectorAll('[data-ppre]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-ppre') === S.n); });
  }
  window.OBPay = function (root, me) {
    if (!root || root._done || !window.OBTerms) return; root._done = 1;
    T = OBTerms.clean(me.terms || {}); var R = rates();
    var d91 = OBTerms.hasD91(T), bon = (T.pct_intro > 0 && T.intro_months > 0) || (d91 && T.bonus_solo > T.bonus_team);
    if (!T.pct_close && !bon) S.how = T.pct_meet ? 'meet' : 'refer';
    var how = [['refer', OBIcon('users'), 'You refer', R.refer], ['meet', OBIcon('users'), 'You close with Aneesh or Steve', R.meet], ['close', OBIcon('trophy'), 'You close on your own', R.close]].filter(function (h, i) { return i === 0 || h[3] > R.refer || (i === 2 && (h[3] > R.meet || bon)); });
    root.innerHTML =
      '<div class="prates">' + how.map(function (h) { return '<div><i>' + h[1] + '</i><b>' + h[3] + '%</b><span>' + h[2] + '</span><em>of every payment, every month they stay</em></div>'; }).join('') +
      (T.pct_intro > 0 && T.intro_months > 0 ? '<div class="pbonus"><i>' + OBIcon('star') + '</i><b>' + T.pct_intro + '%</b><span>Closing bonus</span><em>on the first ' + T.intro_months + ' months of deals you close' + (T.intro_solo ? ' on your own' : '') + '</em></div>' : '') +
      (d91 ? '<div class="pbonus"><i>' + OBIcon('star') + '</i><b>' + money(T.bonus_team) + (T.bonus_solo > T.bonus_team ? ' / ' + money(T.bonus_solo) : '') + '</b><span>3-month bonus</span><em>once for each client still paying on day 91' + (T.bonus_solo > T.bonus_team ? ', the bigger one if you closed it on your own' : '') + '</em></div>' : '') +
      (T.pct_lumis > 0 ? '<div><i>' + OBIcon('spark') + '</i><b>' + T.pct_lumis + '%</b><span>Lumis brand deals</span><em>of first-year cash when a brand you introduce signs</em></div>' : '') + '</div>' +

      '<div class="pcalc"><span class="dkick">Calculator 1 \u00b7 Build your book</span><h3>Every client you add keeps paying you. <span class="g">That\u2019s how it stacks.</span></h3>' +
      '<label class="plab">New clients a month: <b id="pn">1</b></label><input type="range" id="pnr" min="1" max="10" value="1">' +
      '<div class="pchips"><span>Quick picks</span><button type="button" data-ppre="1">Side hustle (1)</button><button type="button" data-ppre="2">Serious (2)</button><button type="button" data-ppre="4">All in (4)</button></div>' +
      '<div class="pchips"><span>How you close</span>' + how.map(function (h) { return '<button type="button" data-phow="' + h[0] + '">' + h[1] + ' ' + h[2] + ' (' + h[3] + '%)</button>'; }).join('') + '</div>' +
      '<div class="pchips"><span>Client plan</span><button type="button" data-pprice="5000">$5,000/mo plan</button><button type="button" data-pprice="3500">$3,500/mo plan</button></div>' +
      '<div class="pchips"><span>Look ahead</span><button type="button" data-pyr="1">1 year</button><button type="button" data-pyr="3">3 years</button><button type="button" data-pyr="5">5 years</button></div>' +
      '<label class="pkeep"><input type="checkbox" id="pkeep" checked> Be conservative: assume 1 in 5 clients leave each year</label>' +
      '<div class="pout"><div><b id="pmo">$0</b><span>your monthly check after <i id="pyrs">3 years</i></span></div><div><b id="ptot">$0</b><span>earned along the way</span></div><div><b id="pcl">0</b><span>clients paying you</span></div></div>' +
      '<div id="pchartw"></div></div>' +

      '<div class="pcalc"><span class="dkick">Calculator 2 \u00b7 What it pays for</span><h3>One client pays you <b id="pone">$0</b> a month. <span class="g">Every month they stay.</span></h3><div class="pgoals" id="pgoals"></div></div>' +

      '<div class="pcalc"><span class="dkick">Calculator 3 \u00b7 The long game</span><h3>Stay at your pace for 10 years. <span class="g">Here\u2019s the book you build.</span></h3><div class="ptw"><table class="pyears" id="pyears"></table></div><p class="dsub">Uses your pace from Calculator 1. A residual book is an asset: it keeps paying while you sleep, travel or start the next thing.</p></div>' +

      (T.pct_lumis > 0 ? '<div class="pcalc"><span class="dkick">Calculator 4 \u00b7 One Lumis brand deal</span><h3>Know a VP at a brand? <span class="g">One intro can be a year\u2019s pay.</span></h3><label class="plab">Brand deal size: <b id="pdealv">$250,000</b></label><input type="range" id="pdeal" min="50000" max="2000000" step="50000" value="250000"><div class="pout"><div><b id="pdealo">$0</b><span>your ' + T.pct_lumis + '% for one introduction</span></div></div></div>' : '') +

      '<h3 class="dh3">Why this is real</h3><div class="preal">' +
      [[OBIcon('pen'), 'It\u2019s in your signed agreement', 'Your rates are locked in writing. Open it anytime from Account.'],
       [OBIcon('cash'), 'Paid on real cash', 'You earn on money we actually collect from your clients, every month they pay.'],
       [OBIcon('infinity'), 'No cap', 'There\u2019s no ceiling on how many clients or how much you earn.'],
       [OBIcon('bank'), 'Paid through Gusto', 'Monthly payouts, with a record of every one. Eric runs it.'],
       [OBIcon('lock'), 'Your leads stay yours', 'Log a lead and it\u2019s yours for ' + T.lead_days + ' days. Every booking from your link is tagged to you.'],
       [OBIcon('eye'), 'Watch it live', 'Clicks and bookings from your link show up in My link the moment they happen.']]
        .map(function (x) { return '<div><i>' + x[0] + '</i><span><b>' + x[1] + '</b><em>' + x[2] + '</em></span></div>'; }).join('') + '</div>' +
      '<p class="pfine">These calculators show how the math works using your rates. Your actual pay is what\u2019s in your agreement.</p>';
    root.addEventListener('input', function (e) {
      if (e.target.id === 'pnr') { S.n = +e.target.value; paint(); }
      if (e.target.id === 'pdeal') { S.deal = +e.target.value; paint(); }
      if (e.target.id === 'pkeep') { S.keep = e.target.checked; paint(); }
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-phow')) S.how = b.getAttribute('data-phow');
      if (b.hasAttribute('data-pprice')) S.price = +b.getAttribute('data-pprice');
      if (b.hasAttribute('data-pyr')) S.years = +b.getAttribute('data-pyr');
      if (b.hasAttribute('data-ppre')) { S.n = +b.getAttribute('data-ppre'); $('pnr').value = S.n; }
      paint();
    });
    paint();
  };
})();
