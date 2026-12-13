// Compare rows shared by the compare page and the AI (which cites them by id). Pure.
(function (root) {
  const isNode = typeof module !== 'undefined';
  const C = isNode ? require('./catalog.js') : root.CATALOG;
  const S = isNode ? require('../../js/score.js') : root.SCORE;
  const O = isNode ? require('./offers.js') : root.OFFERS;
  // The shopper's payment choice (card, exchange, EMI); set by the page, used by the "Your price" row.
  let PAY = { ...O.DEFAULT };
  const setPay = (c) => { PAY = { ...O.DEFAULT, ...c }; };
  const getPay = () => PAY;
  const your = (p) => O.realPrice(p, PAY);
  const warrantyText = (p) => {
    const t = p.warrantyYrs < 1 ? `${Math.round(p.warrantyYrs * 12)} months` : `${p.warrantyYrs} year${p.warrantyYrs > 1 ? 's' : ''}`;
    return `${t}, by ${p.warrantyBy === 'brand' ? p.brand : 'the seller'}${p.warrantyBy === 'brand' && !p.seller.auth ? ' (may be refused)' : ''}`;
  };
  const RETURNS = { replacement: (p) => `${p.returnDays}-day replacement only`, refund: (p) => `${p.returnDays}-day return for refund`, none: () => 'Not returnable' };

  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const yn = (v) => (v ? 'Yes' : '—'); // a dash, not "No", for features a product doesn't have
  const COMP = ['laptop', 'tablet'];
  const GAME = ['console', 'controller'];
  const ALL = ['laptop', 'tablet', 'fridge', 'console', 'controller'];
  const cpu = (p) => C.CPUS[p.cpu], gpu = (p) => C.GPUS[p.gpu];
  const resNum = (p) => (p.res === 'HD' ? 1 : p.res === 'FHD' ? 2 : 3);
  const TOPIC_LABEL = { performance: 'Speed', battery: 'Battery', display: 'Screen', build: 'Build quality', heat: 'Heat & noise', cooling: 'Cooling', noise: 'Noise', space: 'Space', power: 'Power use', comfort: 'Comfort' };

  // tip = plain-language explanation shown on hover. w = importance for "at a glance".
  const ROWS = [
    { id: 'yourPrice', g: 'Price & trust', label: 'Your price', cats: ALL, get hide() { return O.isDefault(PAY); },
      tip: 'After coupon, exchange and your card offer, plus the GST banks charge on EMI interest (even on "no-cost" EMI). Sample offers.',
      get: (p) => inr(your(p).final), num: (p) => -your(p).final, better: 'high', key: true, w: 4, short: (p) => `${inr(your(p).final)} for you` },
    { id: 'price', g: 'Price & trust', label: 'Price', cats: ALL, get: (p) => inr(p.price), num: (p) => p.price, better: 'low', key: true, w: 3, short: (p) => inr(p.price) },
    { id: 'discount', hide: true, g: 'Price & trust', label: 'Discount', cats: ALL, get: (p) => `${Math.round((1 - p.price / p.mrp) * 100)}% off M.R.P. ${inr(p.mrp)}`, tip: 'M.R.P. is the printed maximum price. Big discounts off a high M.R.P. are common; compare final prices instead.' },
    { id: 'rating', hide: true, g: 'Price & trust', label: 'Customer rating', cats: ALL, get: (p) => `${p.rating} out of 5 (${p.reviews.toLocaleString('en-IN')} ratings)` },
    { id: 'trusted', g: 'Price & trust', label: 'Trusted rating', cats: ALL, tip: 'The star rating adjusted for how many people rated it. 4.3★ from 3 ratings is weaker evidence than 4.0★ from 2,000.',
      get: (p) => `${S.trustRating(p).toFixed(1)} · ${S.confidence(p.reviews) === 'low' ? 'too few ratings' : S.confidence(p.reviews) === 'medium' ? 'some ratings' : 'well rated'}`,
      num: (p) => S.trustRating(p), better: 'high', key: true, w: 2.5, short: (p) => `${S.trustRating(p).toFixed(1)}★ trusted rating` },
    { id: 'returns', hide: true, g: 'Price & trust', label: 'Return history', cats: ALL, tip: 'Shown when an item is returned much more often than similar items.', get: (p) => (p.returnsHigh ? 'Frequently returned item' : 'Normal'), num: (p) => (p.returnsHigh ? 0 : 1), better: 'high' },
    { id: 'delivery', g: 'Price & trust', label: 'Delivery', cats: ALL, get: (p) => `${C.deliveryDate(p)}${p.stock !== 'In stock' ? ' · ' + p.stock : ''}`, num: (p) => -p.deliveryDays, better: 'high', key: true, w: 0.8, short: (p) => `delivery ${C.deliveryDate(p)}` },

    { id: 'seller', g: 'Seller & warranty', label: 'Sold by', cats: ALL, get: (p) => `${p.seller.name} · ${p.seller.rating}★`, num: (p) => p.seller.rating, better: 'high' },
    { id: 'sellerAuth', g: 'Seller & warranty', label: 'Brand-authorised seller', cats: ALL, tip: 'Brands only honour warranty for items bought from sellers they authorise. From other sellers, service can be refused.',
      get: (p) => yn(p.seller.auth), num: (p) => +p.seller.auth, better: 'high', key: true, w: 2.5, short: () => 'brand-authorised seller' },
    { id: 'warranty', g: 'Seller & warranty', label: 'Warranty', cats: ALL, tip: 'Brand warranty is serviced at brand service centres. Seller warranty means you deal with the seller.',
      get: warrantyText, num: (p) => p.warrantyYrs * (p.warrantyBy === 'brand' && p.seller.auth ? 1 : 0.4), better: 'high', key: true, w: 1.5, short: (p) => `${warrantyText(p).replace(/ \(.*\)/, '')} warranty` },
    { id: 'returnDays', g: 'Seller & warranty', label: 'Returns', cats: ALL, tip: 'Replacement only means you get the same item again, not your money back.',
      get: (p) => RETURNS[p.returns](p), num: (p) => (p.returns === 'none' ? 0 : p.returnDays + (p.returns === 'refund' ? 10 : 0)), better: 'high', key: true, w: 1, short: (p) => RETURNS[p.returns](p).toLowerCase() },
    { id: 'condition', g: 'Seller & warranty', label: 'Condition', cats: ALL, tip: 'Renewed items are used and restored; check the battery and warranty terms.',
      get: (p) => p.condition, num: (p) => (p.condition === 'New' ? 1 : 0), better: 'high', key: true, w: 2, short: (p) => p.condition.toLowerCase() },

    { id: 'cpu', g: 'Performance', label: 'Processor', cats: COMP, tip: 'The brain of the device. Newer and higher-tier processors (Ryzen 5/7, Core i5/i7) feel faster.', get: (p) => cpu(p).name, num: (p) => cpu(p).score, better: 'high', key: true, w: 2.5, short: (p) => cpu(p).name },
    { id: 'cpuYear', g: 'Performance', label: 'Processor released', cats: COMP, tip: 'A "2026" laptop can still use an old processor. Older chips are slower and miss newer features.', get: (p) => String(cpu(p).year), num: (p) => cpu(p).year, better: 'high', key: true, w: 2, spread: (mx, mn) => (mx - mn) / 4, short: (p) => `${cpu(p).year} processor` },
    { id: 'cores', hide: true, g: 'Performance', label: 'Processor cores', cats: COMP, tip: 'More cores help when many apps run at once.', get: (p) => String(cpu(p).cores), num: (p) => cpu(p).cores, better: 'high' },
    { id: 'ram', g: 'Performance', label: 'RAM (memory)', cats: COMP, tip: 'Memory for open apps and tabs. 8 GB is basic, 16 GB is comfortable. DDR5/LPDDR5 is faster than DDR4.', get: (p) => `${p.ramGB} GB ${p.ramType}`, num: (p) => p.ramGB + (/DDR5|Unified/.test(p.ramType) ? 0.5 : 0), better: 'high', key: true, w: 2, short: (p) => `${p.ramGB} GB ${p.ramType}` },
    { id: 'gpu', g: 'Performance', label: 'Graphics', cats: COMP, tip: 'Built-in graphics is fine for study and video. A dedicated NVIDIA RTX card is needed for serious gaming and 3D.', get: (p) => gpu(p).name, num: (p) => gpu(p).score, better: 'high', key: true, w: 1.5, short: (p) => gpu(p).name },
    { id: 'perf', hide: true, g: 'Performance', label: 'Performance score', cats: COMP, tip: 'Approximate overall speed, 0-100, from processor and memory.', get: (p) => `${S.dims(p).performance} / 100`, num: (p) => S.dims(p).performance, better: 'high', bar: (p) => S.dims(p).performance },

    { id: 'storage', g: 'Storage', label: 'Storage (SSD)', cats: COMP, tip: 'Space for files, apps and games. 256 GB fills up fast; 512 GB is comfortable.', get: (p) => (p.storageGB >= 1024 ? '1 TB' : `${p.storageGB} GB`), num: (p) => p.storageGB, better: 'high', key: true, w: 2, short: (p) => (p.storageGB >= 1024 ? '1 TB' : `${p.storageGB} GB`) + ' storage' },

    { id: 'screen', g: 'Display', label: 'Screen size', cats: COMP, get: (p) => `${p.screen}"` },
    { id: 'res', g: 'Display', label: 'Resolution', cats: COMP, tip: 'HD looks blurry; Full HD (FHD) is standard; higher (WUXGA, 3K, Retina) is sharper.', get: (p) => p.res, num: resNum, better: 'high', key: true, w: 1.5, short: (p) => `${p.res} screen` },
    { id: 'panel', g: 'Display', label: 'Panel type', cats: COMP, tip: 'TN panels look washed out from angles. IPS is good. OLED has the deepest colours.', get: (p) => p.panel, num: (p) => ({ TN: 1, IPS: 2, OLED: 3 }[p.panel]), better: 'high', key: true, w: 1, short: (p) => `${p.panel} panel` },
    { id: 'hz', g: 'Display', label: 'Refresh rate', cats: COMP, tip: '60 Hz is standard. 120-144 Hz makes scrolling and games look smoother.', get: (p) => `${p.hz} Hz`, num: (p) => p.hz, better: 'high', key: true, w: 1, short: (p) => `${p.hz} Hz` },

    { id: 'weight', g: 'Portability', label: 'Weight', cats: COMP, tip: 'Under 1.5 kg is easy to carry daily; over 2 kg is heavy in a bag.', get: (p) => `${p.weightKg} kg`, num: (p) => p.weightKg, better: 'low', key: true, w: 1.5, short: (p) => `${p.weightKg} kg` },
    { id: 'battery', g: 'Portability', label: 'Battery size', cats: COMP, tip: 'Watt-hours (Wh). Bigger usually lasts longer, but efficient chips matter too.', get: (p) => `${p.batteryWh} Wh`, num: (p) => p.batteryWh, better: 'high', key: true, w: 1.5, short: (p) => `${p.batteryWh} Wh battery` },

    { id: 'os', g: 'Software & extras', label: 'Operating system', cats: COMP, tip: 'Windows 11 Pro adds business features like BitLocker encryption; Home is enough for most people.', get: (p) => p.os },
    { id: 'office', g: 'Software & extras', label: 'MS Office included', cats: ['laptop'], tip: 'A lifetime Office licence is worth several thousand rupees.', get: (p) => yn(p.office), num: (p) => +p.office, better: 'high', key: true, w: 1, short: () => 'MS Office' },
    { id: 'keyboard', g: 'Software & extras', label: 'Keyboard', cats: COMP, get: (p) => (p.category === 'tablet' ? 'Sold separately' : 'Built in'), num: (p) => (p.category === 'tablet' ? 0 : 1), better: 'high' },
    { id: 'backlit', g: 'Software & extras', label: 'Backlit keyboard', cats: ['laptop'], tip: 'Lit keys for typing in the dark.', get: (p) => yn(p.backlit), num: (p) => +p.backlit, better: 'high', key: true, w: 0.5, short: () => 'backlit keyboard' },
    { id: 'fingerprint', g: 'Software & extras', label: 'Fingerprint unlock', cats: COMP, get: (p) => yn(p.fingerprint), num: (p) => +p.fingerprint, better: 'high', key: true, w: 0.5, short: () => 'fingerprint unlock' },

    { id: 'capacity', g: 'Capacity', label: 'Capacity', cats: ['fridge'], tip: '180-250 L suits 2-4 people.', get: (p) => `${p.capacityL} L`, num: (p) => p.capacityL, better: 'high', key: true, w: 2, short: (p) => `${p.capacityL} L` },
    { id: 'doors', g: 'Capacity', label: 'Type', cats: ['fridge'], get: (p) => p.doors },
    { id: 'frost', g: 'Features', label: 'Frost free', cats: ['fridge'], tip: 'Frost-free models never need manual defrosting.', get: (p) => yn(p.frostFree), num: (p) => +p.frostFree, better: 'high', key: true, w: 1.5, short: () => 'frost free' },
    { id: 'inverter', g: 'Features', label: 'Inverter compressor', cats: ['fridge'], tip: 'Quieter and uses less power.', get: (p) => yn(p.inverter), num: (p) => +p.inverter, better: 'high', key: true, w: 1, short: () => 'inverter compressor' },
    { id: 'stars', g: 'Running cost', label: 'Energy rating', cats: ['fridge'], get: (p) => `${p.energyStars} star`, num: (p) => p.energyStars, better: 'high', key: true, w: 1.5, short: (p) => `${p.energyStars}-star energy` },
    { id: 'kwh', g: 'Running cost', label: 'Power use per year', cats: ['fridge'], get: (p) => `${p.annualKWh} kWh`, num: (p) => p.annualKWh, better: 'low', key: true, w: 1, short: (p) => `${p.annualKWh} kWh/yr` },
    { id: 'compWarranty', g: 'Running cost', label: 'Compressor warranty', cats: ['fridge'], get: (p) => `${p.compressorWarrantyYrs} years`, num: (p) => p.compressorWarrantyYrs, better: 'high' },

    { id: 'cStorage', g: 'Console', label: 'Storage', cats: ['console'], get: (p) => (p.storageGB >= 1024 ? '1 TB' : p.storageGB + ' GB'), num: (p) => p.storageGB, better: 'high', key: true, w: 1.5, short: (p) => (p.storageGB >= 1024 ? '1 TB' : p.storageGB + ' GB') + ' storage' },
    { id: 'disc', g: 'Console', label: 'Disc drive', cats: ['console'], tip: 'Lets you play game discs, which are often cheaper and can be resold.', get: (p) => yn(p.disc), num: (p) => +p.disc, better: 'high', key: true, w: 2, short: () => 'disc drive' },
    { id: 'cRes', g: 'Console', label: 'Max picture', cats: ['console'], get: (p) => `${p.res}, up to ${p.fps} fps`, num: (p) => p.fps, better: 'high' },
    { id: 'cIncluded', g: 'Console', label: 'Controllers in box', cats: ['console'], get: (p) => String(p.controllersIncluded) },
    { id: 'cWeight', g: 'Console', label: 'Weight', cats: ['console'], get: (p) => `${p.weightKg} kg`, num: (p) => p.weightKg, better: 'low', key: true, w: 0.5, short: (p) => `${p.weightKg} kg` },
    { id: 'worksWith', g: 'Controller', label: 'Works with', cats: ['controller'], get: (p) => p.worksWith.map((id) => C.byId(id).model.replace(/ \(.*\)/, '')).filter((v, i, a) => a.indexOf(v) === i).join(', ') },
    { id: 'ctrlBattery', g: 'Controller', label: 'Battery life', cats: ['controller'], get: (p) => `About ${p.batteryHrs} hours`, num: (p) => p.batteryHrs, better: 'high', key: true, w: 1.5, short: (p) => `${p.batteryHrs} h battery` },
    { id: 'connection', g: 'Controller', label: 'Connection', cats: ['controller'], get: (p) => p.connection },
    { id: 'haptics', g: 'Controller', label: 'Haptic feedback', cats: ['controller'], tip: 'Detailed vibration you can feel in your hands.', get: (p) => yn(p.haptics), num: (p) => +p.haptics, better: 'high', key: true, w: 1, short: () => 'haptic feedback' },
    ...['performance', 'battery', 'display', 'build', 'heat'].map((t) => ({ id: 'topic-' + t, topic: t, g: 'What owners say', label: TOPIC_LABEL[t], cats: { performance: [...COMP, 'console'], battery: [...COMP, 'controller'], display: COMP, build: [...COMP, ...GAME], heat: [...COMP, 'console'] }[t], tip: 'Share of owner reviews mentioning this positively.', get: (p) => `${p.topics[t]}% positive`, num: (p) => p.topics[t], better: 'high', bar: (p) => p.topics[t] })),
    ...['cooling', 'noise', 'space', 'power', 'comfort'].map((t) => ({ id: 'topic-' + t, topic: t, g: 'What owners say', label: TOPIC_LABEL[t], cats: { noise: ['fridge', 'console'], comfort: ['controller'] }[t] || ['fridge'], tip: 'Share of owner reviews mentioning this positively.', get: (p) => `${p.topics[t]}% positive`, num: (p) => p.topics[t], better: 'high', bar: (p) => p.topics[t] })),
  ];

  const row = (id) => ROWS.find((r) => r.id === id);
  const applies = (r, p) => r.cats.includes(p.category);
  const cell = (r, p) => {
    if (!applies(r, p)) return { text: "Doesn't apply", na: true };
    let v; try { v = r.get(p); } catch { v = undefined; }
    if (v === undefined || v === null || v === 'undefined') return { text: 'Not listed by seller', missing: true };
    return { text: v, num: r.num && r.num(p) };
  };
  const visibleRows = (items) => ROWS.filter((r) => !r.hide && items.some((p) => applies(r, p)));
  const differs = (r, items) => new Set(items.map((p) => cell(r, p).text)).size > 1;

  // Which item(s) win the row; null when not comparable or all equal.
  function winners(r, items) {
    if (!r.num || !r.better) return null;
    const vals = items.map((p) => (applies(r, p) ? r.num(p) : null));
    const real = vals.filter((v) => v !== null && !Number.isNaN(v));
    if (real.length < 2 || new Set(real).size < 2) return null;
    const t = r.better === 'high' ? Math.max(...real) : Math.min(...real);
    return vals.map((v) => v === t);
  }

  // The biggest differences, for "At a glance".
  function glance(items, n = 3) {
    const scored = ROWS.filter((r) => r.key && !r.hide && r.id !== 'price' && items.every((p) => applies(r, p))).map((r) => {
      const vals = items.map(r.num), mx = Math.max(...vals), mn = Math.min(...vals);
      const spread = mx === mn ? 0 : r.spread ? r.spread(mx, mn) : (mx - mn) / Math.max(Math.abs(mx), 1);
      return { r, score: Math.min(spread, 1) * r.w, vals };
    }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, n);
    return scored.map(({ r }) => {
      const win = winners(r, items);
      return { row: r.id, label: r.label, values: items.map((p) => r.get(p)), winner: win ? items[win.indexOf(true)] : null };
    });
  }

  // What the extra rupees buy, relative to the cheapest.
  function priceGap(items) {
    const sorted = [...items].sort((a, b) => a.price - b.price), base = sorted[0];
    const keyRows = ROWS.filter((r) => r.key && r.short && r.id !== 'price' && applies(r, base));
    return sorted.slice(1).map((o) => {
      const rs = keyRows.filter((r) => applies(r, o));
      const better = (r, a, b) => (r.better === 'high' ? r.num(a) > r.num(b) : r.num(a) < r.num(b));
      return { item: o, base, extra: o.price - base.price, gains: rs.filter((r) => better(r, o, base)), losses: rs.filter((r) => better(r, base, o)) };
    });
  }

  const api = { setPay, getPay, your, warrantyText, ROWS, row, applies, cell, visibleRows, differs, winners, glance, priceGap, TOPIC_LABEL, inr };
  if (isNode) module.exports = api; else root.ROWS = api;
})(this);
