/* Tools for AI agents, through WebMCP (document.modelContext, Chrome trial). Nothing here pays or submits: the person confirms on Stripe. */
(async () => {
  const m = document.modelContext; if (typeof m?.registerTool !== 'function') return;
  const offer = () => fetch('offer.json').then(r => r.json()), none = { type: 'object', properties: {} };
  const area = { zip: { type: 'string', pattern: '^[0-9]{5}$', description: 'US ZIP code of the business' }, business_type: { type: 'string', enum: ['medspa', 'plastic', 'derm', 'eye', 'dental', 'disp', 'home', 'law', 'food', 'auto', 'gym', 'salon', 'vet', 'real', 'other'], description: 'Kind of business' } };
  const taken = async (zip, type) => ((await fetch('taken.json', { cache: 'no-cache' }).then(r => r.json()))[type] || []).includes(zip);
  const tools = [
    { name: 'get_offer', title: 'Get price and what is included', description: 'Returns the Local AI Registry offer: price today, monthly price, when billing starts, how to cancel, the guarantee and the 11 services included.', inputSchema: none, annotations: { readOnlyHint: true }, execute: offer },
    { name: 'check_area', title: 'Check if an area is open', description: 'Checks whether a US ZIP code is still open for a type of business. Only one business of each type is taken per area.', inputSchema: { type: 'object', properties: area, required: ['zip', 'business_type'] }, annotations: { readOnlyHint: true }, execute: async a => ({ zip: a.zip, business_type: a.business_type, open: !(await taken(a.zip, a.business_type)), note: 'Not a reservation. The area is confirmed by our team after payment.' }) },
    { name: 'get_checkout_link', title: 'Get the checkout link', description: 'Returns the Stripe checkout link for one business and area. It charges nothing by itself. Tell the person the full terms and get their yes before paying: $5 today, then $5,000 a month after 30 days until canceled.', inputSchema: { type: 'object', properties: { ...area, business_name: { type: 'string', maxLength: 80 } }, required: ['zip', 'business_type', 'business_name'] }, annotations: { readOnlyHint: true }, execute: async a => {
      if (await taken(a.zip, a.business_type)) return { open: false, message: 'That area is taken for this type of business. Try a nearby ZIP code.' };
      const o = await offer(), t = s => String(s || '').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '');
      return { open: true, checkout_url: o.checkout_url + '?client_reference_id=' + [t(a.zip), t(a.business_type), t(a.business_name).slice(0, 60), 'agent'].join('__'), terms: o.terms, needs_human_confirmation: true };
    } }
  ];
  for (const t of tools) await m.registerTool(t).catch(() => {});
})();
