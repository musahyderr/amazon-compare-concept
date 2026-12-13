// Search results page and product page.
(function () {
  const C = window.CATALOG, S = window.SCORE, T = window.STORE;
  const { esc, fmt, name, img, price, ratingLine } = T;

  function catFromQuery(k) {
    k = (k || 'laptop').toLowerCase();
    if (/fridge|refrigerator/.test(k)) return 'fridge';
    if (/controller|dualsense|gamepad/.test(k)) return 'controller';
    if (/ps5|playstation|xbox|console|gaming/.test(k)) return 'console';
    if (/tablet|tab\b|ipad/.test(k)) return 'tablet';
    return 'laptop';
  }

  // ---------------- search ----------------
  function search() {
    const params = new URLSearchParams(location.search);
    const k = params.get('k') || 'laptop';
    const cat = catFromQuery(k);
    document.title = `Concept · Results for ${k}`;
    const f = { brands: new Set(), price: '', stars: 0, sort: 'featured' };
    document.body.insertAdjacentHTML('afterbegin', T.header(cat) + T.explainBar('<b>Concept:</b> tick <b>Add to Compare</b> on 2 or 3 products, then press <b>Compare</b> in the tray at the bottom. The compare page has an AI assistant, an owner-review analysis and a "your day" simulator.', 'search'));
    const main = document.createElement('div'); document.body.appendChild(main);
    // Gaming search shows consoles and their controllers together, as a store would.
    const all = C.PRODUCTS.filter((p) => (cat === 'console' ? C.groupOf(p) === 'gaming' : p.category === cat));
    const PR = { '': [0, 1e9], a: [0, 30000], b: [30000, 50000], c: [50000, 80000], d: [80000, 1e9] };

    function list() {
      let l = all.filter((p) => (!f.brands.size || f.brands.has(p.brand)) && p.price >= PR[f.price][0] && p.price < PR[f.price][1] && p.rating >= f.stars);
      const s = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rating: (a, b) => S.trustRating(b) - S.trustRating(a) }[f.sort];
      if (s) l = [...l].sort(s);
      else l = [...l].sort((a, b) => (b.sponsored ? 1 : 0) - (a.sponsored ? 1 : 0)); // featured: sponsored slot first, as stores do
      return l;
    }

    function card(p) {
      const on = T.has(p.id);
      const off = Math.round((1 - p.price / p.mrp) * 100);
      return `<div class="rcard ${on ? 'sel' : ''}"><a class="im" href="product.html?id=${p.id}">${img(p, 200)}</a><div class="bd">
        ${p.sponsored ? '<div class="sponsored">Sponsored ⓘ</div>' : ''}
        <h3><a href="product.html?id=${p.id}">${esc(p.title)}</a></h3>
        <div>${ratingLine(p)}</div>
        <div class="muted small">${p.bought} bought in past month</div>
        <div style="margin-top:6px">${price(p.price)} <span class="mrp">M.R.P:<s>₹${fmt(p.mrp)}</s></span> <span class="small">(${off}% off)</span></div>
        <div class="small" style="margin-top:4px">FREE delivery <b>Thu, 17 Dec</b></div>
        <div style="margin-top:10px;display:flex;align-items:center;flex-wrap:wrap"><button class="btn-y" data-cart="${p.id}">Add to cart</button>
          <label class="cmpbox ${on ? 'on' : ''}"><input type="checkbox" data-cmp="${p.id}" ${on ? 'checked' : ''}> ${on ? 'Added to Compare' : 'Add to Compare'}</label></div>
      </div></div>`;
    }

    function render() {
      const l = list();
      const brands = [...new Set(all.map((p) => p.brand))].sort();
      main.innerHTML = `<div class="srbar"><span>1-${l.length} of over 10,000 results for <b style="color:#c45500">"${esc(k)}"</b></span>
          <select id="sort" aria-label="Sort by"><option value="featured">Sort by: Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="rating">Avg. Customer Review</option></select></div>
        <div class="srwrap"><aside class="filters">
          <h5>Customer Reviews</h5>${[4, 3].map((s) => `<label><input type="radio" name="st" value="${s}" ${f.stars === s ? 'checked' : ''}>${T.stars(s)} &amp; Up</label>`).join('')}<label><input type="radio" name="st" value="0" ${!f.stars ? 'checked' : ''}>Any</label>
          <h5>Brands</h5>${brands.map((b) => `<label><input type="checkbox" data-brand="${b}" ${f.brands.has(b) ? 'checked' : ''}>${b}</label>`).join('')}
          <h5>Price</h5>${[['', 'Any price'], ['a', 'Under ₹30,000'], ['b', '₹30,000 - ₹50,000'], ['c', '₹50,000 - ₹80,000'], ['d', 'Over ₹80,000']].map(([v, t]) => `<label><input type="radio" name="pr" value="${v}" ${f.price === v ? 'checked' : ''}>${t}</label>`).join('')}
        </aside><section class="res"><h2>Results</h2><div class="muted">Check each product page for other buying options. Price and other details may vary based on product size and colour.</div>
          ${l.map(card).join('') || '<p>No results. Clear some filters.</p>'}</section></div>`;
      const sort = T.$('#sort'); sort.value = f.sort; sort.onchange = () => { f.sort = sort.value; render(); };
    }
    main.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.cmp) return T.toggle(t.dataset.cmp);
      if (t.dataset.brand) { t.checked ? f.brands.add(t.dataset.brand) : f.brands.delete(t.dataset.brand); render(); }
      if (t.name === 'st') { f.stars = +t.value; render(); }
      if (t.name === 'pr') { f.price = t.value; render(); }
    });
    document.addEventListener('tray:change', render);
    render(); T.renderTray();
  }

  // ---------------- product ----------------
  function bullets(p) {
    if (p.category === 'console') return [`${p.storageGB >= 1024 ? '1 TB' : p.storageGB + ' GB'} SSD storage`, p.disc ? 'Disc drive: plays game discs and Blu-ray' : 'Digital only: no disc drive', `Up to ${p.res} at ${p.fps} fps`, `${p.controllersIncluded} controller included`, `Weight ${p.weightKg} kg`];
    if (p.category === 'controller') return [`Works with ${p.worksWith.map((id) => C.byId(id).model).join(' and ')}`, `About ${p.batteryHrs} hours of battery`, `Connection: ${p.connection}`, p.haptics ? 'Haptic feedback and adaptive triggers' : 'Standard rumble'];
    if (p.category === 'fridge') return [`${p.capacityL} litres, ${p.doors.toLowerCase()}`, `${p.energyStars} star energy rating, about ${p.annualKWh} kWh a year`, p.frostFree ? 'Frost free: no manual defrosting' : 'Direct cool: needs manual defrosting', p.inverter ? 'Inverter compressor: quieter and efficient' : 'Standard compressor', `${p.compressorWarrantyYrs}-year compressor warranty`];
    const c = C.CPUS[p.cpu], g = C.GPUS[p.gpu];
    return [`Processor: ${c.name} (${c.cores} cores, released ${c.year})`, `Memory & storage: ${p.ramGB} GB ${p.ramType}, ${p.storageGB >= 1024 ? '1 TB' : p.storageGB + ' GB'} SSD`, `Display: ${p.screen}-inch ${p.res} ${p.panel}, ${p.hz} Hz`, `Graphics: ${g.name}`, `Weight ${p.weightKg} kg, ${p.batteryWh} Wh battery`, `${p.os}${p.office ? ', MS Office 2024 included' : ''}`];
  }

  // Buy box: your real price after the shopper's card, exchange and EMI choice.
  function buyPrice(p) {
    const O = window.OFFERS, y = O.realPrice(p, T.pay());
    const lines = y.steps.map((st) => `<div class="small">${st.amount < 0 ? '−' : '+'}₹${fmt(Math.abs(st.amount))} ${esc(st.label)}</div>`).join('');
    const notes = y.notes.map((n) => `<div class="small" style="color:#7a4b00">${esc(n)}</div>`).join('');
    return `${price(p.price)}${y.changed ? `<div style="margin-top:6px">Your price <span class="ybig">₹${fmt(y.final)}</span></div>${lines}` : ''}${notes}${T.payBar([p])}`;
  }
  // Seller, warranty and returns, with plain warnings where shoppers get burned.
  function sellBox(p) {
    const R = window.ROWS;
    const warn = [];
    if (!p.seller.auth) warn.push(`${esc(p.seller.name)} is not on ${esc(p.brand)}'s authorised seller list. ${p.warrantyBy === 'brand' ? 'The brand may refuse warranty service.' : ''}`);
    if (p.condition !== 'New') warn.push(`${esc(p.condition)}: used and restored. Warranty is from the seller.`);
    if (p.returns === 'none') warn.push('This item cannot be returned.');
    const ret = { replacement: `${p.returnDays}-day replacement only (no refund)`, refund: `${p.returnDays}-day return for refund`, none: 'Not returnable' }[p.returns];
    return `<div class="sellbox"><div>Sold by <a href="#">${esc(p.seller.name)}</a> · ${p.seller.rating}★${p.seller.auth ? ' · <b style="color:var(--best)">Brand-authorised</b>' : ''}</div>
      <div>Warranty: ${esc(R.warrantyText(p))}</div><div>Returns: ${ret}</div>${warn.map((w) => `<div class="warn">${w}</div>`).join('')}</div>`;
  }

  function product() {
    const p = C.byId(new URLSearchParams(location.search).get('id')) || C.PRODUCTS[0];
    document.title = p.title.slice(0, 60);
    document.body.insertAdjacentHTML('afterbegin', T.header(p.category));
    const main = document.createElement('div'); document.body.appendChild(main);
    function render() {
      const on = T.has(p.id), off = Math.round((1 - p.price / p.mrp) * 100);
      const sim = T.similar(p, [], 4);
      main.innerHTML = `<div class="crumbs">Electronics › ${p.category === 'fridge' ? 'Home Appliances' : C.groupOf(p) === 'gaming' ? 'Video Games' : 'Computers &amp; Accessories'} › ${C.CAT_LABEL[p.category]}</div>
        <div class="pdp"><div class="gal">${img(p, 360)}</div>
          <div><h1>${esc(p.title)}</h1><a href="#">Visit the ${esc(p.brand)} Store</a> · ${T.amzLink(p, 'See the real listings on Amazon.in')}
            <div style="margin:4px 0">${ratingLine(p)}</div><div class="muted small">${p.bought} bought in past month</div>
            ${p.returnsHigh ? '<div style="margin-top:6px"><span class="badge-ret">Frequently returned item</span></div>' : ''}<hr>
            <div><span class="off">-${off}%</span>${price(p.price)}</div><div class="mrp">M.R.P.:<s>₹${fmt(p.mrp)}</s></div><div class="small">Inclusive of all taxes</div><hr>
            <h3 style="margin:6px 0">About this item</h3><ul>${bullets(p).map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>
          <div class="buybox">${buyPrice(p)}<div class="small">FREE delivery <b>${C.deliveryDate(p)}</b></div><div class="instock">${esc(p.stock)}</div>
            <button class="btn-y full" data-cart="${p.id}">Add to Cart</button><button class="btn-o full">Buy Now</button>
            <button class="btn-w full" data-cmp="${p.id}" style="${on ? 'border-color:var(--ai);color:var(--ai);font-weight:700' : ''}">${on ? '✓ Added to compare' : '+ Add to compare'}</button>
            ${on && T.ids().length >= 2 ? `<a class="small" href="${T.compareUrl(T.ids())}">Compare ${T.ids().length} items now ›</a>` : ''}
            ${sellBox(p)}</div></div>
        <div class="similar"><h2>Compare with similar items</h2><p class="muted" style="margin-top:-8px">You choose what to compare: tick any of these, then press Compare.</p>
          <div class="simrow">${[p, ...sim].slice(0, 4).map((q) => `<div class="simcard"><a href="product.html?id=${q.id}">${img(q, 150)}</a><div class="nm"><a href="product.html?id=${q.id}" style="color:var(--ink)">${esc(q.title)}</a></div>
            <div>${ratingLine(q)}</div><div>${price(q.price, 'sm')}</div>
            <label class="cmpbox ${T.has(q.id) ? 'on' : ''}" style="margin:6px 0 0"><input type="checkbox" data-cmpc="${q.id}" ${T.has(q.id) ? 'checked' : ''}> ${q.id === p.id ? 'This item' : 'Add to Compare'}</label></div>`).join('')}</div>
          <div style="margin-top:12px"><a class="btn-y" style="padding:9px 22px" href="${T.compareUrl(Array.from(new Set([p.id, ...sim.slice(0, 2).map((q) => q.id)])))}">Compare this with the 2 most similar ›</a></div></div>`;
    }
    main.addEventListener('click', (e) => { const b = e.target.closest('button[data-cmp]'); if (b) T.toggle(b.dataset.cmp); });
    main.addEventListener('change', (e) => { if (e.target.dataset.cmpc) T.toggle(e.target.dataset.cmpc); else if (e.target.dataset.pay) { T.setPay({ [e.target.dataset.pay]: e.target.value }); render(); } });
    document.addEventListener('tray:change', render);
    render(); T.renderTray();
  }

  window.PAGES = { search, product };
})();
