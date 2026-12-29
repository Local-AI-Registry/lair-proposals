/* Shared deal terms: defaults, limits and how they render into the agreement and pages. */
(function () {
  var F = [
    // key, label, unit, default, min, max, group, plain-English help
    ['title', 'Title', 'text', 'Practice Growth Partner', null, null, 'main', ''],
    ['pct_lead', 'Monthly share', '%', 5, 0, 5, 'main', 'Their share of every payment from each client they bring in, every month it stays. Associate Practice Growth Partner 2.5%, Practice Growth Partner and Senior Practice Growth Partner 5%.'],
    ['bonus_team', '3-month bonus, our team closes', '$', 0, 0, 750, 'main', 'Paid once when a client they brought in is still paying on day 91, after the 90-day guarantee. Associate $250, Practice Growth Partner $500, Senior $750. 70% on a friends-and-family client.'],
    ['bonus_solo', '3-month bonus, they close on their own', '$', 0, 0, 2000, 'main', 'Same, for clients they closed on their own after passing the demo check. Associate $1,000, Practice Growth Partner $1,500, Senior $2,000.'],
    ['pct_meet', 'Extra if they close with Aneesh or Steve (older plans)', '%', 0, 0, 5, 'adv', 'They set up the meeting and were on it. Aneesh or Steve helped run the demo or close. Adds to the referral, so 10% total.'],
    ['pct_close', 'Extra if they close on their own (older plans)', '%', 0, 0, 5, 'adv', 'They booked it, ran the demo and got the signature with no help. Adds on top for the life of the account. The current levels use the closing bonus below instead.'],
    ['pct_intro', 'Closing bonus % (older plans)', '%', 0, 0, 25, 'adv', 'Older plans only. On deals they close, they get this % of the first months instead of the normal rate. The current levels use the 3-month bonus instead.'],
    ['intro_months', 'Closing bonus % lasts (older plans)', 'mo', 0, 0, 3, 'adv', 'Older plans only. How many of the client\u2019s first monthly payments the closing bonus % covers.'],
    ['intro_solo', 'Closing bonus % only on solo closes (older plans)', 'yn', 0, 0, 1, 'adv', 'Older plans only. On: the closing bonus % applies only to deals they close with no help from Aneesh or Steve.'],
    ['pct_lumis', 'Lumis brand deals', '%', 0, 0, 10, 'main', 'If they introduce a big brand that signs with Lumis Cognition, their % of what the brand pays.'],
    ['lumis_months', 'Lumis pay lasts', 'mo', 12, 0, 12, 'adv', 'How many months of the brand\u2019s payments their Lumis % applies to.'],
    ['reports_to', 'Their manager', 'text', 'Aneesh Patel, Co-founder and Chief Executive Officer, Lumis Cognition', null, null, 'adv', 'Who they report to, as written in the agreement.'],
    ['sign_coo', 'Eric signs for the company', 'yn', 0, 0, 1, 'adv', 'On: the agreement shows Eric Sim, Chief Operating Officer, as the company signer, countersigning after they sign. Off: Steve and Aneesh, signed on delivery.'],
    ['internal_role', 'Internal role name', 'text', '', null, null, 'adv', 'Optional. Adds "the Company designates internally as ..." to Section 1 and Schedule 1, e.g. AI Scout.'],
    ['disc_name', 'Their other business (agreed)', 'text', '', null, null, 'adv', 'Only if the wording was agreed with them. Fills in Section 11 and locks it. Business name, e.g. Acme Consulting LLC.'],
    ['disc_what', 'What that business does (agreed)', 'text', '', null, null, 'adv', 'Completes the sentence \u201cwhich \u2026\u201d in Section 11, e.g. coaches practices on pricing.'],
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
      if (f[2] === 'text') { o[f[0]] = String(v).trim().slice(0, 300) || f[3]; return; }
      v = Number(v); if (!isFinite(v)) return;
      o[f[0]] = Math.min(f[0] === 'pct_lead' && +t.kept === 1 ? 15 : f[5], Math.max(f[4], Math.round(v * 100) / 100));   // kept: pay agreed before this platform
    });
    if (+t.kept === 1) o.kept = 1;
    return o;
  }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function pct(n) { return (+n).toString() + '%'; }
  function tot(t) { return Math.round((t.pct_lead + t.pct_meet + t.pct_close) * 100) / 100; }
  function short(t) { t = clean(t); if (hasD91(t)) return pct(t.pct_lead) + ' · $' + t.bonus_team.toLocaleString('en-US') + ' / $' + t.bonus_solo.toLocaleString('en-US') + ' day 91' + (t.pct_lumis > 0 ? ' · Lumis ' + pct(t.pct_lumis) : ''); return (hasIntro(t) ? pct(t.pct_intro) + ' x' + t.intro_months + 'mo · ' : '') + [t.pct_lead, t.pct_meet ? t.pct_lead + t.pct_meet : 0, t.pct_close ? tot(t) : 0].filter(function (x, i) { return i === 0 || x; }).join(' / ') + '%' + (t.pct_lumis > 0 ? ' · Lumis ' + pct(t.pct_lumis) : ''); }
  function hasIntro(t) { return t.pct_intro > 0 && t.intro_months > 0; }
  /* 3-month bonus: the current plan. One-time cash when a client is still paying on day 91. Levels and promotion rules below. */
  var LEVELS = [
    { title: 'Associate Practice Growth Partner', pct: 2.5, team: 250, solo: 1000 },
    { title: 'Practice Growth Partner', pct: 5, team: 500, solo: 1500, need: '10 Stayers and Sales Training 101 completed' },
    { title: 'Senior Practice Growth Partner', pct: 5, team: 750, solo: 2000, need: '20 Stayers, at least 5 of them closed on their own' }
  ];
  function hasD91(t) { return t.bonus_team > 0 || t.bonus_solo > 0; }
  function lvlOf(t) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].title === t.title) return i; return -1; }
  function d91Line(t) { return money(t.bonus_team) + ' on day 91' + (t.bonus_solo > 0 ? ', or ' + money(t.bonus_solo) + ' if you closed it' : ''); }
  function lairLine(t) { t = clean(t); if (hasD91(t)) return pct(t.pct_lead) + ' + 3-month bonus'; var up = t.pct_meet || t.pct_close ? 'up to ' : ''; return hasIntro(t) ? pct(t.pct_intro) + ', then ' + up + pct(tot(t)) : (up ? 'Up to ' : '') + pct(tot(t)); }
  function lairSub(t) { t = clean(t); var parts = [];
    if (hasD91(t)) return pct(t.pct_lead) + ' of every month the client pays, for as long as it pays. Plus ' + d91Line(t) + '.';
    if (!t.pct_meet && !t.pct_close) return (hasIntro(t) ? pct(t.pct_intro) + ' of the first ' + mo(t.intro_months) + ' on deals you close' + solo(t) + '. ' + pct(t.pct_lead) + ' on everything else, every month it stays, for as long as it\u00a0pays.' : pct(t.pct_lead) + ' of every month the business stays, for as long as it\u00a0pays.');
    if (t.pct_lead > 0) parts.push(pct(t.pct_lead) + ' when you refer');
    if (t.pct_meet > 0) parts.push(pct(t.pct_lead + t.pct_meet) + ' when you close with Aneesh or Steve');
    if (t.pct_close > 0) parts.push(pct(tot(t)) + ' when you close on your own');
    return (hasIntro(t) ? pct(t.pct_intro) + ' of the first ' + mo(t.intro_months) + ' on deals you close' + solo(t) + '. Then ' : '') + (parts.length ? parts.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' : '') + ' Every month the business\u00a0stays.'; }
  function lumisSub(t) { t = clean(t); return t.lumis_months >= 12 ? 'Of first-year cash when a brand you introduce\u00a0signs.' : 'Of the first ' + t.lumis_months + ' months of cash when a brand you introduce\u00a0signs.'; }
  function solo(t) { return t.intro_solo ? ' on your own' : ''; }
  function mo(n) { return n === 1 ? 'month' : n + ' months'; }


  /* One rep's own plan, for the compensation page: no other level's numbers. */
  function plan(t, k) {
    var r = t.pct_lead, d = hasD91(t), mo = BASE * r / 100, ins = 'display:inline;font:inherit;font-weight:700;color:var(--ink)';
    var bt = d ? money(t.bonus_team) : '', bs = d && t.bonus_solo > 0 ? money(t.bonus_solo) : '';
    var life = BASE / 0.03, stay = Math.pow(0.97, 3), lt = life * r / 100 + stay * t.bonus_team, ls = life * r / 100 + stay * t.bonus_solo;
    var rnd = function (v) { return '~' + money(Math.round(v / 100) * 100); };
    switch (k) {
      case 'pct': return pct(r);
      case 'sub': return 'Your level: <b>' + esc(t.title) + '</b>. ' + esc(lairSub(t)) + (t.pct_lumis > 0 ? ' Plus a cut of the big enterprise deals you open&nbsp;up.' : '');
      case 'card': return '<b>' + pct(r) + '</b><h3>' + esc(t.title) + '</h3><p>Of every month the client pays.*' + (d ? ' Plus <b style="' + ins + '">' + bt + '</b> on day 91' + (bs ? ', or <b style="' + ins + '">' + bs + '</b> if you closed&nbsp;it' : '') + '.' : hasIntro(t) ? ' ' + esc(lairSub(t)) : '') + '</p><div class="eg"><span>A $5,000 a month account pays you <b style="' + ins + '">' + money(mo) + '</b> a month, <b style="' + ins + '">' + money(mo * 12) + '</b> a&nbsp;year.</span></div>';
      case 'lane': return pct(r) + ' every month' + (d ? ', plus a 3-month&nbsp;bonus' : '');
      case 'mock_tag': return d && bs ? 'One account, you close it' : 'One account';
      case 'mock_lbl': return d ? '3-month bonus' : hasIntro(t) ? pct(t.pct_intro) + ' \u00b7 months 1 to ' + t.intro_months : 'Month 1';
      case 'mock_coin': return d ? (bs || bt) : hasIntro(t) ? money(BASE * t.pct_intro / 100) : money(mo);
      case 'mock_mo': return pct(r) + ' \u00b7 ' + money(mo) + ' every month';
      case 'mock_y1': return 'Year 1: ' + money(mo * 12 + (d ? t.bonus_solo || t.bonus_team : hasIntro(t) ? BASE * (t.pct_intro - r) / 100 * t.intro_months : 0));
      case 'mock_y2': return 'Each year after: ' + money(mo * 12);
      case 'mock_note': return d && bs ? 'If our team closes it, the 3-month bonus is ' + bt + '&nbsp;instead.' : 'Paid every month the client&nbsp;stays.';
      case 'ts_level': return esc(t.title);
      case 'ts_share': return pct(r) + ' of cash collected every month from each account you bring in, for as long as the client pays while you are on the&nbsp;team';
      case 'ts_bonus': return d ? 'One-time cash bonus for each client still paying on day 91 with no refund requested: ' + bt + (bs ? ', or ' + bs + ' if you closed it on your own after passing the demo check' : '') + '. Friends-and-family pricing pays 70%. Never taken back once&nbsp;paid' : '';
      case 'ts_life': return d ? rnd(lt) + (bs ? ' / ' + rnd(ls) : '') : rnd(life * r / 100);
      case 'ts_pct': return d ? '~' + (lt / life * 100).toFixed(1) + '%' + (bs ? ' to ~' + (ls / life * 100).toFixed(1) + '%' : '') : pct(r);
    }
    return '';
  }
  function esc(v) { return String(v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* Fill the agreement and any page spans with these terms. */
  function apply(t, root) {
    t = clean(t); root = root || document;
    root.querySelectorAll('[data-term]').forEach(function (el) {
      var k = el.getAttribute('data-term'); if (!(k in t)) return;
      el.textContent = el.getAttribute('data-fmt') === 'money' ? Math.round(t[k]).toLocaleString('en-US') : t[k];
    });
    var q = function (k) { return root.querySelector('[data-term-block="' + k + '"]'); };
    var T = tot(t);
    if (q('comm_h')) q('comm_h').textContent = hasD91(t) ? 'A. Sales Commission: ' + pct(T) + ' Residual, Uncapped, Plus 3-Month Bonus' : 'A. Sales Commission: ' + (hasIntro(t) ? pct(t.pct_intro) + ' Closing Bonus, Then ' : '') + (t.pct_meet || t.pct_close ? 'Up to ' : '') + pct(T) + ' Residual, Uncapped';
    if (q('comm_p')) q('comm_p').innerHTML = (!t.pct_meet && !t.pct_close) ? '<p>The Contractor earns ' + pct(t.pct_lead) + ' of Gross Subscription Revenue actually collected by the Company from each Attributed Client, for every month the Company collects payment from that client. There is no cap on total commissions earned.</p>' : '<p>For each Attributed Client, the Contractor earns a share of Gross Subscription Revenue actually collected by the Company from that client, for every month the Company collects payment from that client, based on the Contractor\u2019s role in the sale as recorded in the Lead Tracker:</p><ul><li><b>Referral (' + pct(t.pct_lead) + '):</b> the Contractor introduces the client and holds credit under Section 4.</li>' + (t.pct_meet > 0 ? '<li><b>Assisted close (' + pct(t.pct_lead + t.pct_meet) + '):</b> the Contractor introduces the client and works the sale through the client\u2019s signature and first payment together with the Company\u2019s sales leadership.</li>' : '') + (t.pct_close > 0 ? '<li><b>Independent close (' + pct(T) + '):</b> the Contractor introduces the client, leads the demonstration and obtains the client\u2019s signature and first payment without the Company\u2019s sales leadership on the sale.</li>' : '') + '</ul><p>Only the highest applicable share applies to each client. There is no cap on total commissions earned.</p>';
    if (q('comm_p') && hasIntro(t)) q('comm_p').innerHTML += '<p><b>Closing Bonus:</b> For the first ' + mo(t.intro_months) + ' the Company collects payment from an Attributed Client, the Contractor earns ' + pct(t.pct_intro) + ' of Gross Subscription Revenue collected from that client, in place of the share above, for each Attributed Client for which the Contractor leads the demonstration and obtains the client\u2019s signature and first payment' + (t.intro_solo ? ' without the Company\u2019s sales leadership on the sale' : '') + '. The share above applies from the following month on.</p>';
    if (q('comm_p') && hasD91(t)) {
      var li = lvlOf(t), up = li >= 0 ? LEVELS.slice(li + 1) : [];
      q('comm_p').innerHTML += '<p><b>3-Month Bonus:</b> For each Attributed Client that has paid for its first three months of service and is on a paid subscription on the 91st day after the Company first collects payment from it, with no refund requested (a \u201cStayer\u201d), the Company will pay the Contractor a one-time bonus in the next monthly payout of ' + money(t.bonus_team) + (t.bonus_solo > 0 ? ', or ' + money(t.bonus_solo) + ' if the Contractor closed the client on their own' : '') + '. A client is \u201cclosed on their own\u201d when the Contractor, having passed the Company\u2019s demonstration review, led the demonstration and obtained the client\u2019s signature without the Company\u2019s sales leadership taking part in the sale. These amounts apply to a client paying the Base Plan rate of ' + money(BASE) + ' per month. For a client paying a different monthly fee in its first three months, including the Friends-and-Family Rate, the amount is multiplied by that monthly fee divided by ' + money(BASE) + '. A 3-Month Bonus, once paid, is not reversed by a later refund, chargeback or cancellation.</p>' +
        (up.length ? '<p><b>Levels:</b> The Contractor starts as ' + t.title + '. When the Contractor\u2019s Attributed Clients include ' + up[0].need + ', the Company will promote the Contractor to ' + up[0].title + ', effective with the next monthly payout, and will confirm that level\u2019s monthly share and 3-Month Bonus in writing. The new monthly share applies to all of the Contractor\u2019s Attributed Clients from that payout on, and the 3-Month Bonus amount is set by the Contractor\u2019s level on the client\u2019s 91st day.</p>' : '');
    }
    if (q('comm_ex')) q('comm_ex').innerHTML = '<b>Arithmetic Example:</b> At current pricing, ' + pct(T) + ' equals ' + money(BASE * T / 100) + ' per month for a Base Plan account and ' + money(FF * T / 100) + ' per month for an account at the Friends-and-Family Rate' + (t.pct_meet || t.pct_close ? ', for an independent close. A referral alone (' + pct(t.pct_lead) + ') equals ' + money(BASE * t.pct_lead / 100) + ' per month for a Base Plan account.' : '.') + (hasIntro(t) ? ' During the first ' + mo(t.intro_months) + ', the Closing Bonus of ' + pct(t.pct_intro) + ' equals ' + money(BASE * t.pct_intro / 100) + ' per month for a Base Plan account.' : '') + (hasD91(t) ? ' The 3-Month Bonus is ' + money(t.bonus_team) + (t.bonus_solo > 0 ? ', or ' + money(t.bonus_solo) + ' for a client closed on their own,' : '') + ' for a Base Plan Stayer, and ' + money(t.bonus_team * FF / BASE) + (t.bonus_solo > 0 ? ' or ' + money(t.bonus_solo * FF / BASE) : '') + ' at the Friends-and-Family Rate.' : '') + ' These figures are arithmetic examples only, not promises, guarantees, or projections of the Contractor\u2019s earnings.';
    var L = q('lumis');
    if (L) L.innerHTML = t.pct_lumis > 0 && t.lumis_months > 0
      ? '<h4>Lumis Cognition Introductions: ' + pct(t.pct_lumis) + '</h4><p>If the Contractor introduces a brand or manufacturer that signs an engagement with Lumis Cognition LLC, an affiliate of the Company, and the introduction is recorded in the Lead Tracker before the engagement is signed, the Contractor earns ' + pct(t.pct_lumis) + ' of fees Lumis Cognition actually collects from that client during the first ' + mo(t.lumis_months) + ' of the engagement. Sections 4, 5 and 6 apply to these introductions in the same way they apply to Attributed Clients.</p>'
      : '';
    root.querySelectorAll('[data-term-txt]').forEach(function (el) {
      var k = el.getAttribute('data-term-txt');
      el.textContent = k === 'lair' ? lairLine(t) : k === 'lairsub' ? lairSub(t) : k === 'lumis' ? pct(t.pct_lumis) : k === 'lumissub' ? lumisSub(t) : k === 'title' ? t.title : el.textContent;
    });
    root.querySelectorAll('[data-term-plan]').forEach(function (el) { var v = plan(t, el.getAttribute('data-term-plan')); if (el instanceof SVGElement) el.textContent = v; else el.innerHTML = v; });
    root.querySelectorAll('[data-term-plan-row]').forEach(function (el) { el.hidden = !plan(t, el.getAttribute('data-term-plan-row')); });
    root.querySelectorAll('[data-term-hide-zero]').forEach(function (el) { el.hidden = !(t[el.getAttribute('data-term-hide-zero')] > 0); });
  }
  window.OBTerms = { fields: F, defaults: defaults, max: max, clean: clean, short: short, apply: apply, lairLine: lairLine, levels: LEVELS, hasD91: function (t) { return hasD91(clean(t)); }, total: function (t) { return tot(clean(t)); } };
})();
