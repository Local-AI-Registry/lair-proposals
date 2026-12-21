/* Shared deal terms: defaults, limits and how they render into the agreement and pages. */
(function () {
  var F = [
    // key, label, unit, default, min, max, group, plain-English help
    ['title', 'Title', 'text', 'Practice Growth Partner', null, null, 'main', ''],
    ['pct_lead', 'Base rate', '%', 5, 0, 5, 'main', 'Their share of every payment from each client they bring in, every month it stays. Associate Practice Growth Partner 2.5%, Practice Growth Partner and Senior Practice Growth Partner 5%.'],
    ['pct_meet', 'Extra if they close with Aneesh or Steve (older plans)', '%', 0, 0, 5, 'main', 'They set up the meeting and were on it. Aneesh or Steve helped run the demo or close. Adds to the referral, so 10% total.'],
    ['pct_close', 'Extra if they close on their own (older plans)', '%', 0, 0, 5, 'main', 'They booked it, ran the demo and got the signature with no help. Adds on top for the life of the account. The current levels use the closing bonus below instead.'],
    ['pct_intro', 'Closing bonus', '%', 0, 0, 25, 'main', 'On deals they close, they get this % of the first months instead of the normal rate. Senior: 10% (5% plus a 5% bonus).'],
    ['intro_months', 'Closing bonus lasts', 'mo', 0, 0, 3, 'main', 'How many of the client\u2019s first monthly payments the closing bonus covers. Senior: 3, the 90-day guarantee period.'],
    ['intro_solo', 'Closing bonus only when they close on their own', 'yn', 0, 0, 1, 'main', 'On: the bonus applies only to deals they close with no help from Aneesh or Steve. A referral we close pays the base rate. Senior plan.'],
    ['pct_lumis', 'Lumis brand deals', '%', 0, 0, 10, 'main', 'If they introduce a big brand that signs with Lumis Cognition, their % of what the brand pays.'],
    ['lumis_months', 'Lumis pay lasts', 'mo', 12, 0, 12, 'adv', 'How many months of the brand\u2019s payments their Lumis % applies to.'],
    ['reports_to', 'Their manager', 'text', 'Aneesh Patel, Co-founder and Chief Executive Officer, Lumis Cognition', null, null, 'adv', 'Who they report to, as written in the agreement.'],
    ['lead_days', 'A lead stays theirs for', 'days', 60, 30, 60, 'adv', 'If nobody logs a call, email or meeting with a lead for this long, the lead opens up and anyone can claim it.'],
    ['dispute_days', 'Time to question a payout', 'days', 30, 10, 30, 'adv', 'How long they have to flag a payout they think is wrong.'],
    ['refund_days', 'Refund take-back window', 'days', 90, 0, 90, 'adv', 'If a client is refunded within this many days of paying, the commission on that payment comes back out of their next payout.'],
    ['notice_days', 'Notice to walk away', 'days', 30, 0, 30, 'adv', 'Days of written notice either side gives to end the agreement for any reason.'],
    ['cure_days', 'Time to fix a problem', 'days', 10, 0, 10, 'adv', 'If they break the agreement, how many days they get to fix it before we can end it.'],
    ['liab_months', 'Liability cap', 'mo', 12, 0, 12, 'adv', 'The most either side can owe the other for a claim, measured in months of their commissions.']
  ];
  var BASE = 5000, FF = 3500;
  function defaults() { var o = {}; F.forEach(function (f) { o[f[0]] = f[3]; }); return o; }
  function max() { var o = {}; F.forEach(function (f) { o[f[0]] = f[5] == null ? f[3] : f[5]; }); return o; }
  function clean(t) {
    var o = defaults(); t = t || {};
    F.forEach(function (f) {
      var v = t[f[0]]; if (v == null || v === '') return;
      if (f[2] === 'text') { o[f[0]] = String(v).trim().slice(0, 140) || f[3]; return; }
      v = Number(v); if (!isFinite(v)) return;
      o[f[0]] = Math.min(f[5], Math.max(f[4], Math.round(v * 100) / 100));
    });
    return o;
  }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function pct(n) { return (+n).toString() + '%'; }
  function tot(t) { return Math.round((t.pct_lead + t.pct_meet + t.pct_close) * 100) / 100; }
  function short(t) { t = clean(t); return (hasIntro(t) ? pct(t.pct_intro) + ' x' + t.intro_months + 'mo · ' : '') + [t.pct_lead, t.pct_meet ? t.pct_lead + t.pct_meet : 0, t.pct_close ? tot(t) : 0].filter(function (x, i) { return i === 0 || x; }).join(' / ') + '%' + (t.pct_lumis > 0 ? ' · Lumis ' + pct(t.pct_lumis) : ''); }
  function hasIntro(t) { return t.pct_intro > 0 && t.intro_months > 0; }
  function lairLine(t) { t = clean(t); var up = t.pct_meet || t.pct_close ? 'up to ' : ''; return hasIntro(t) ? pct(t.pct_intro) + ', then ' + up + pct(tot(t)) : (up ? 'Up to ' : '') + pct(tot(t)); }
  function lairSub(t) { t = clean(t); var parts = [];
    if (!t.pct_meet && !t.pct_close) return (hasIntro(t) ? pct(t.pct_intro) + ' of the first ' + mo(t.intro_months) + ' on deals you close' + solo(t) + '. ' + pct(t.pct_lead) + ' on everything else, every month it stays, for as long as it\u00a0pays.' : pct(t.pct_lead) + ' of every month the business stays, for as long as it\u00a0pays.');
    if (t.pct_lead > 0) parts.push(pct(t.pct_lead) + ' when you refer');
    if (t.pct_meet > 0) parts.push(pct(t.pct_lead + t.pct_meet) + ' when you close with Aneesh or Steve');
    if (t.pct_close > 0) parts.push(pct(tot(t)) + ' when you close on your own');
    return (hasIntro(t) ? pct(t.pct_intro) + ' of the first ' + mo(t.intro_months) + ' on deals you close' + solo(t) + '. Then ' : '') + (parts.length ? parts.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' : '') + ' Every month the business\u00a0stays.'; }
  function lumisSub(t) { t = clean(t); return t.lumis_months >= 12 ? 'Of first-year cash when a brand you introduce\u00a0signs.' : 'Of the first ' + t.lumis_months + ' months of cash when a brand you introduce\u00a0signs.'; }
  function solo(t) { return t.intro_solo ? ' on your own' : ''; }
  function mo(n) { return n === 1 ? 'month' : n + ' months'; }

  /* Fill the agreement and any page spans with these terms. */
  function apply(t, root) {
    t = clean(t); root = root || document;
    root.querySelectorAll('[data-term]').forEach(function (el) {
      var k = el.getAttribute('data-term'); if (!(k in t)) return;
      el.textContent = el.getAttribute('data-fmt') === 'money' ? Math.round(t[k]).toLocaleString('en-US') : t[k];
    });
    var q = function (k) { return root.querySelector('[data-term-block="' + k + '"]'); };
    var T = tot(t);
    if (q('comm_h')) q('comm_h').textContent = 'A. Sales Commission: ' + (hasIntro(t) ? pct(t.pct_intro) + ' Closing Bonus, Then ' : '') + (t.pct_meet || t.pct_close ? 'Up to ' : '') + pct(T) + ' Residual, Uncapped';
    if (q('comm_p')) q('comm_p').innerHTML = (!t.pct_meet && !t.pct_close) ? '<p>The Contractor earns ' + pct(t.pct_lead) + ' of Gross Subscription Revenue actually collected by the Company from each Attributed Client, for every month the Company collects payment from that client. There is no cap on total commissions earned.</p>' : '<p>For each Attributed Client, the Contractor earns a share of Gross Subscription Revenue actually collected by the Company from that client, for every month the Company collects payment from that client, based on the Contractor\u2019s role in the sale as recorded in the Lead Tracker:</p><ul><li><b>Referral (' + pct(t.pct_lead) + '):</b> the Contractor introduces the client and holds credit under Section 4.</li>' + (t.pct_meet > 0 ? '<li><b>Assisted close (' + pct(t.pct_lead + t.pct_meet) + '):</b> the Contractor introduces the client and works the sale through the client\u2019s signature and first payment together with the Company\u2019s sales leadership.</li>' : '') + (t.pct_close > 0 ? '<li><b>Independent close (' + pct(T) + '):</b> the Contractor introduces the client, leads the demonstration and obtains the client\u2019s signature and first payment without the Company\u2019s sales leadership on the sale.</li>' : '') + '</ul><p>Only the highest applicable share applies to each client. There is no cap on total commissions earned.</p>';
    if (q('comm_p') && hasIntro(t)) q('comm_p').innerHTML += '<p><b>Closing Bonus:</b> For the first ' + mo(t.intro_months) + ' the Company collects payment from an Attributed Client, the Contractor earns ' + pct(t.pct_intro) + ' of Gross Subscription Revenue collected from that client, in place of the share above, for each Attributed Client for which the Contractor leads the demonstration and obtains the client\u2019s signature and first payment' + (t.intro_solo ? ' without the Company\u2019s sales leadership on the sale' : '') + '. The share above applies from the following month on.</p>';
    if (q('comm_ex')) q('comm_ex').innerHTML = '<b>Arithmetic Example:</b> At current pricing, ' + pct(T) + ' equals ' + money(BASE * T / 100) + ' per month for a Base Plan account and ' + money(FF * T / 100) + ' per month for an account at the Friends-and-Family Rate' + (t.pct_meet || t.pct_close ? ', for an independent close. A referral alone (' + pct(t.pct_lead) + ') equals ' + money(BASE * t.pct_lead / 100) + ' per month for a Base Plan account.' : '.') + (hasIntro(t) ? ' During the first ' + mo(t.intro_months) + ', the Closing Bonus of ' + pct(t.pct_intro) + ' equals ' + money(BASE * t.pct_intro / 100) + ' per month for a Base Plan account.' : '') + ' These figures are arithmetic examples only, not promises, guarantees, or projections of the Contractor\u2019s earnings.';
    var L = q('lumis');
    if (L) L.innerHTML = t.pct_lumis > 0 && t.lumis_months > 0
      ? '<h4>Lumis Cognition Introductions: ' + pct(t.pct_lumis) + '</h4><p>If the Contractor introduces a brand or manufacturer that signs an engagement with Lumis Cognition LLC, an affiliate of the Company, and the introduction is recorded in the Lead Tracker before the engagement is signed, the Contractor earns ' + pct(t.pct_lumis) + ' of fees Lumis Cognition actually collects from that client during the first ' + mo(t.lumis_months) + ' of the engagement. Sections 4, 5 and 6 apply to these introductions in the same way they apply to Attributed Clients.</p>'
      : '';
    root.querySelectorAll('[data-term-txt]').forEach(function (el) {
      var k = el.getAttribute('data-term-txt');
      el.textContent = k === 'lair' ? lairLine(t) : k === 'lairsub' ? lairSub(t) : k === 'lumis' ? pct(t.pct_lumis) : k === 'lumissub' ? lumisSub(t) : k === 'title' ? t.title : el.textContent;
    });
    root.querySelectorAll('[data-term-hide-zero]').forEach(function (el) { el.hidden = !(t[el.getAttribute('data-term-hide-zero')] > 0); });
  }
  window.OBTerms = { fields: F, defaults: defaults, max: max, clean: clean, short: short, apply: apply, lairLine: lairLine, total: function (t) { return tot(clean(t)); } };
})();
