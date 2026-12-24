/* Apple Pay and Google Pay on our own page. Stripe draws the button and takes the payment; we never see a card.
   If anything here isn't ready, the plain pay button stays and opens Stripe's page instead. */
window.Wallet = (() => {
  const KEY = 'pk_live_51TrPvrFs0IbGm40TqtKLw0fQs9TtwRM1wR1xSG0dZe5iEn1vVhGsUgQvGanCk4OvLssKuI8nZlvA44V6UC7AgX5d00l6Kz9GPQ'; // public by design
  const API = 'https://localairegistry.com/api/claim-checkout';
  const made = {}, secrets = {}; // one button per color (Stripe can't recolor one), both on the same checkout
  const script = () => window.Stripe ? Promise.resolve() : new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src: 'https://js.stripe.com/endive/stripe.js', onload: ok, onerror: no })));
  const make = async (ref, hooks, theme) => {
    const secret = await (secrets[ref] ||= fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reference: ref }), signal: AbortSignal.timeout?.(8000) })
      .then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => j.data.clientSecret).catch(e => { delete secrets[ref]; throw e; }));
    await script();
    const checkout = window.Stripe(KEY).initCheckoutElementsSdk({ clientSecret: secret }), never = 'never';
    const el = checkout.createExpressCheckoutElement({ buttonHeight: 55, buttonType: { applePay: 'subscribe', googlePay: 'subscribe' }, buttonTheme: { applePay: theme, googlePay: theme }, paymentMethods: { applePay: 'always', googlePay: 'always', link: never, paypal: never, amazonPay: never, klarna: never }, layout: { maxColumns: 1, maxRows: 1 } });
    // Don't add layout.overflow:'never' here: with maxRows set, Stripe never draws the button and reports no error.
    const w = { el, ok: false, hooks }, ready = m => { const has = x => x === true || x?.available === true; w.ok = !!m && (has(m.applePay) || has(m.googlePay)); w.hooks.show(w.ok); };
    el.on('availablepaymentmethodschange', e => ready(e.paymentMethods)); el.on('ready', e => ready(e.availablePaymentMethods));
    const a = await checkout.loadActions(); if (a.type !== 'success') throw 0;
    el.on('confirm', async e => { try { const res = await a.actions.confirm({ expressCheckoutConfirmEvent: e, redirect: 'if_required' }); res.type === 'success' ? w.hooks.paid() : w.hooks.fail(res.error?.message); } catch (x) { w.hooks.fail(); } });
    return w;
  };
  return { async mount(box, ref, hooks, theme = 'black') {
    const id = theme + ref;
    try { const w = await (made[id] ||= make(ref, hooks, theme)); w.hooks = hooks; if (!box.isConnected) return; try { w.el.unmount(); } catch (e) {} w.el.mount(box); if (w.ok) hooks.show(true); }
    catch (e) { delete made[id]; hooks.show(false); }
  } };
})();
