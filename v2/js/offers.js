// "Your real price": list price after coupon, exchange, card offer and the hidden cost of EMI.
// Order follows typical bank-offer terms: the card discount is worked out on the price AFTER coupon and exchange.
// All offers here are SAMPLE data for the concept.
(function (root) {
  const BANKS = {
    none: { label: 'No card offer' },
    hdfc: { label: 'HDFC Bank credit card', short: 'HDFC card', pct: 10, cap: 3000, min: 30000 },
    sbi: { label: 'SBI credit card (EMI only)', short: 'SBI card', flat: 2500, min: 40000, emiOnly: true },
    icici: { label: 'Amazon Pay ICICI card', short: 'ICICI cashback', pct: 5, later: true },
  };
  const EXCHANGE = {
    none: { label: 'Nothing to exchange', share: 0 },
    working: { label: 'Old laptop, working', share: 1 },
    broken: { label: 'Old laptop, not working', share: 0.3 },
  };
  const EMI = {
    none: { label: 'Pay in full' },
    nc6: { label: 'No-cost EMI, 6 months', months: 6, noCost: true },
    std12: { label: 'Standard EMI, 12 months', months: 12 },
  };
  const RATE = 0.16; // yearly bank interest on card EMI (sample)
  const GST = 0.18; // GST is charged on EMI interest, even on "no-cost" EMI

  const DEFAULT = { bank: 'none', exchange: 'none', emi: 'none' };
  const round = Math.round;

  // Total interest over n months on amount a, reducing-balance EMI.
  function interest(a, n) {
    const r = RATE / 12, emi = (a * r * (1 + r) ** n) / ((1 + r) ** n - 1);
    return emi * n - a;
  }

  function realPrice(p, choice = DEFAULT) {
    const c = { ...DEFAULT, ...choice };
    const o = p.offers || {};
    const steps = [], notes = [];
    let amt = p.price;
    if (o.coupon) { amt -= o.coupon; steps.push({ label: 'Coupon', amount: -o.coupon }); }

    const ex = EXCHANGE[c.exchange];
    if (ex.share) {
      if (o.exchangeMax) { const v = round(o.exchangeMax * ex.share); amt -= v; steps.push({ label: 'Exchange', amount: -v }); }
      else notes.push('No exchange offer on this item');
    }

    const plan = EMI[c.emi];
    const b = BANKS[c.bank];
    let later = 0;
    if (c.bank !== 'none') {
      const eligible = (o.banks || []).includes(c.bank);
      if (!eligible) notes.push(`No ${b.short} offer on this item`);
      else if (b.emiOnly && !plan.months) notes.push(`${b.short} offer needs EMI`);
      else if (b.min && amt < b.min) notes.push(`${b.short} offer needs ₹${b.min.toLocaleString('en-IN')}+`);
      else {
        const off = b.flat || round(Math.min(amt * b.pct / 100, b.cap || Infinity));
        if (b.later) { later = off; } else { amt -= off; steps.push({ label: b.short, amount: -off }); }
      }
    }

    if (plan.months) {
      const i = interest(amt, plan.months);
      const noCost = plan.noCost && o.noCostEmi;
      if (plan.noCost && !o.noCostEmi) notes.push('No-cost EMI not offered; normal interest applies');
      const extra = round(noCost ? i * GST : i * (1 + GST));
      amt += extra;
      steps.push({ label: noCost ? 'GST on EMI interest' : 'EMI interest + GST', amount: extra });
    }
    if (later) { amt -= later; steps.push({ label: `${BANKS[c.bank].short} (paid back later)`, amount: -later }); }
    const final = round(amt);
    return { list: p.price, final, saved: p.price - final, steps, notes, changed: steps.length > 0 };
  }

  const isDefault = (c) => !c || Object.keys(DEFAULT).every((k) => (c[k] || 'none') === 'none');

  const api = { BANKS, EXCHANGE, EMI, DEFAULT, RATE, GST, realPrice, interest, isDefault };
  if (typeof module !== 'undefined') module.exports = api; else root.OFFERS = api;
})(typeof window !== 'undefined' ? window : globalThis);
