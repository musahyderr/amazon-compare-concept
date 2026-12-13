// Store shell + three compare views. App.init(mode): mode = 'duel' | 'fit' | 'map' | 'all'.
(function () {
  const { LAPTOPS } = window.DATA;
  const S = window.SCORE;
  const MAX = 4;
  const $ = (sel, el = document) => el.querySelector(sel);
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byId = (id) => LAPTOPS.find((l) => l.id === id);
  const name = (l) => `${l.brand} ${l.model}`;

  const state = {
    mode: 'all',
    sel: [],
    view: 'list',
    sort: 'featured',
    brands: new Set(),
    tab: 'fit',
    use: 'college',
    budget: 60000,
    diffOnly: false,
  };

  function loadSel() {
    try { state.sel = (JSON.parse(localStorage.getItem('cmp-sel')) || []).filter(byId).slice(0, MAX); }
    catch { state.sel = []; }
  }
  const saveSel = () => localStorage.setItem('cmp-sel', JSON.stringify(state.sel));

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.style.display = 'block';
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.style.display = 'none'), 1800);
  }

  function toggle(id) {
    if (state.sel.includes(id)) state.sel = state.sel.filter((x) => x !== id);
    else if (state.sel.length >= MAX) { toast(`You can compare up to ${MAX} laptops. Remove one first.`); return; }
    else state.sel.push(id);
    saveSel(); renderAll();
  }

  // ---------- visuals ----------
  function laptopSvg(color, w = 200) {
    const h = Math.round(w * 0.7);
    return `<svg width="${w}" height="${h}" viewBox="0 0 200 140" aria-hidden="true">
      <defs><linearGradient id="g${color.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#ffffff" stop-opacity=".35"/></linearGradient></defs>
      <rect x="30" y="8" width="140" height="92" rx="6" fill="#2b2f36"/>
      <rect x="36" y="14" width="128" height="80" rx="3" fill="url(#g${color.slice(1)})"/>
      <path d="M12 104 H188 L176 126 H24 Z" fill="#c8ccd2"/><rect x="84" y="104" width="32" height="5" rx="2" fill="#a9aeb6"/>
    </svg>`;
  }
  function stars(r) {
    const full = Math.round(r * 2) / 2;
    let s = '';
    for (let i = 1; i <= 5; i++) s += i <= full ? '★' : i - 0.5 === full ? '⯪' : '☆';
    return `<span class="stars" title="${r} out of 5">${s}</span>`;
  }
  const confChip = (n) => { const c = S.confidence(n); return `<span class="chip ${c}">${c === 'low' ? 'Few reviews' : c === 'medium' ? 'Some reviews' : 'Well reviewed'}</span>`; };
  const bar = (v, color) => `<div class="minibar"><i style="width:${v}%;${color ? 'background:' + color : ''}"></i></div>`;
  const scoreColor = (v) => (v >= 70 ? 'var(--good)' : v >= 45 ? 'var(--warn)' : 'var(--bad)');

  // ---------- shell ----------
  const PAGES = [['duel.html', 'duel', '1 · Spec duel'], ['fit.html', 'fit', '2 · Fit score'], ['map.html', 'map', '3 · Value map'], ['combined.html', 'all', '4 · All three combined']];

  function shell() {
    document.body.innerHTML = `
      <header class="top"><div class="logo">Shop<span>Lens</span></div>
        <form class="search" onsubmit="return false"><input value="laptop" aria-label="Search"><button>Search</button></form>
        <div class="cart">🛒 Cart</div></header>
      <div class="concept"><span><b>Concept prototype</b>: a proposed compare feature for online laptop shopping. Sample data, not affiliated with any retailer.</span>
        <nav><a href="index.html">Overview</a>${PAGES.map(([h, m, t]) => `<a href="${h}" class="${m === state.mode ? 'on' : ''}">${t}</a>`).join('')}</nav></div>
      <div class="page"><aside class="side" id="side"></aside><main id="main"></main></div>
      <div class="tray" id="tray"></div>
      <div class="overlay" id="overlay"><div class="sheet" id="sheet"></div></div>
      <div class="toast" id="toast"></div>`;
    renderSide();
    $('#overlay').addEventListener('click', (e) => { if (e.target.id === 'overlay') closeSheet(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  }

  function renderSide() {
    const brands = [...new Set(LAPTOPS.map((l) => l.brand))].sort();
    $('#side').innerHTML = `<h4>Brand</h4>${brands.map((b) => `<label><input type="checkbox" data-brand="${b}" ${state.brands.has(b) ? 'checked' : ''}> ${b}</label>`).join('')}
      <h4 style="margin-top:14px">Delivery</h4><label><input type="checkbox" checked disabled> Free delivery</label>`;
    $('#side').onchange = (e) => {
      const b = e.target.dataset.brand; if (!b) return;
      e.target.checked ? state.brands.add(b) : state.brands.delete(b); renderMain();
    };
  }

  function visible() {
    let list = LAPTOPS.filter((l) => !state.brands.size || state.brands.has(l.brand));
    const sorters = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, rating: (a, b) => S.trustRating(b) - S.trustRating(a) };
    if (sorters[state.sort]) list = [...list].sort(sorters[state.sort]);
    return list;
  }

  function card(l) {
    const on = state.sel.includes(l.id);
    const off = Math.round((1 - l.price / l.mrp) * 100);
    return `<article class="card ${on ? 'sel' : ''}">
      <div class="img">${laptopSvg(l.color)}</div>
      <div class="body">
        <h3>${esc(l.title)}</h3>
        <div>${l.rating} ${stars(l.rating)} <span class="rcount">(${l.reviews.toLocaleString('en-IN')})</span> ${l.reviews < 30 ? confChip(l.reviews) : ''}</div>
        <div class="muted">${l.bought} bought in past month</div>
        <div class="price">${inr(l.price)}</div>
        <div class="mrp">M.R.P: <s>${inr(l.mrp)}</s> (${off}% off)</div>
        <div style="margin-top:6px">FREE delivery <b>Thu, 17 Dec</b></div>
        <div class="actions">
          <button class="btn" data-cart="${l.id}">Add to cart</button>
          <label class="cmp ${on ? 'on' : ''}"><input type="checkbox" data-cmp="${l.id}" ${on ? 'checked' : ''}> ${on ? 'Added to compare' : 'Compare'}</label>
        </div>
      </div></article>`;
  }

  function renderMain() {
    const list = visible();
    const showToggle = state.mode === 'all';
    const showMap = state.mode === 'map' || (state.mode === 'all' && state.view === 'map');
    const main = $('#main');
    main.innerHTML = `
      <div class="bar"><span class="count">1-${list.length} of ${list.length} results for <b>"laptop"</b></span>
        <span style="display:flex;gap:10px;align-items:center">
          ${showToggle ? `<span class="seg"><button data-view="list" class="${state.view === 'list' ? 'on' : ''}">☰ List</button><button data-view="map" class="${state.view === 'map' ? 'on' : ''}">◉ Value map</button></span>` : ''}
          <select id="sort"><option value="featured">Sort: Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Rating (trusted)</option></select>
        </span></div>
      ${state.mode === 'all' && state.view === 'list' ? `<div class="hint"><span>Not sure where to start? See all ${list.length} laptops on one chart and spot the good deals.</span><button class="btn dark" data-view="map">Open value map</button></div>` : ''}
      ${showMap ? '<div id="mapSlot"></div>' : ''}
      ${showMap && state.mode === 'all' ? '' : list.map(card).join('')}`;
    $('#sort').value = state.sort;
    $('#sort').onchange = (e) => { state.sort = e.target.value; renderMain(); };
    if (showMap) renderMap($('#mapSlot'), list);
  }

  function renderTray() {
    const t = $('#tray');
    t.classList.toggle('show', state.sel.length > 0);
    const items = state.sel.map(byId);
    const slots = items.map((l) => `<div class="slot">${laptopSvg(l.color, 46)}<div><b>${esc(name(l))}</b><small>${inr(l.price)}</small></div><button class="x" data-rm="${l.id}" title="Remove">×</button></div>`);
    for (let i = items.length; i < MAX; i++) slots.push('<div class="slot empty">+ Add a laptop</div>');
    const label = state.mode === 'map' ? 'Highlighted on map' : state.mode === 'fit' ? `Which suits me? (${items.length})` : `Compare (${items.length})`;
    t.innerHTML = `<b style="white-space:nowrap">Compare</b><div class="slots">${slots.join('')}</div>
      <button class="btn ghost" data-clear>Clear</button>
      ${state.mode === 'map' ? '' : `<button class="btn" data-open ${items.length < 2 ? 'disabled title="Pick at least 2"' : ''}>${label}</button>`}`;
  }

  // ---------- sheet (overlay) ----------
  function openSheet() { $('#overlay').classList.add('show'); document.body.style.overflow = 'hidden'; renderSheet(); }
  function closeSheet() { $('#overlay').classList.remove('show'); document.body.style.overflow = ''; }

  function renderSheet() {
    if (!$('#overlay').classList.contains('show')) return;
    const items = state.sel.map(byId);
    if (items.length < 2) { closeSheet(); return; }
    const tabs = state.mode === 'all'
      ? `<div class="tabs"><button data-tab="fit" class="${state.tab === 'fit' ? 'on' : ''}">Best for me</button><button data-tab="duel" class="${state.tab === 'duel' ? 'on' : ''}">Spec duel</button></div>` : '';
    const view = state.mode === 'all' ? state.tab : state.mode;
    $('#sheet').innerHTML = `<div class="sheet-head"><h2>Comparing ${items.length} laptops</h2>${tabs}<button class="close" data-close aria-label="Close">×</button></div><div class="sheet-body" id="sheetBody"></div>`;
    if (view === 'duel') renderDuel($('#sheetBody'), items); else renderFit($('#sheetBody'), items);
  }

  // ---------- 1. SPEC DUEL ----------
  const yesNo = (v) => (v ? 'Yes' : 'No');
  const resNum = (l) => (l.res === 'HD' ? 1 : l.res === 'FHD' ? 2 : 3);
  const ROWS = [
    { g: 'Price & reviews', label: 'Price', get: (l) => inr(l.price), num: (l) => l.price, better: 'low', key: true },
    { g: 'Price & reviews', label: 'Discount', get: (l) => `${Math.round((1 - l.price / l.mrp) * 100)}% off ${inr(l.mrp)}` },
    { g: 'Price & reviews', label: 'Star rating', get: (l) => `${l.rating}★ from ${l.reviews.toLocaleString('en-IN')} reviews` },
    { g: 'Price & reviews', label: 'Trusted rating', hint: 'Adjusted for how many reviews it has', get: (l) => `${S.trustRating(l).toFixed(1)}★ ${confChip(l.reviews)}`, num: (l) => S.trustRating(l), better: 'high', key: true, short: (l) => `${S.trustRating(l).toFixed(1)}★ trusted rating` },
    { g: 'Performance', label: 'Processor', get: (l) => S.cpu(l).name, num: (l) => S.cpu(l).score, better: 'high', key: true, short: (l) => S.cpu(l).name },
    { g: 'Performance', label: 'Processor released', get: (l) => String(S.cpu(l).year), num: (l) => S.cpu(l).year, better: 'high' },
    { g: 'Performance', label: 'Cores', get: (l) => String(S.cpu(l).cores), num: (l) => S.cpu(l).cores, better: 'high' },
    { g: 'Performance', label: 'RAM', get: (l) => `${l.ramGB} GB ${l.ramType}`, num: (l) => l.ramGB + (/DDR5|Unified/.test(l.ramType) ? 0.5 : 0), better: 'high', key: true, short: (l) => `${l.ramGB} GB ${l.ramType} RAM` },
    { g: 'Performance', label: 'Graphics', get: (l) => S.gpu(l).name, num: (l) => S.gpu(l).score, better: 'high', key: true, short: (l) => S.gpu(l).name },
    { g: 'Performance', label: 'Performance score', hint: 'Approximate, 0-100', get: (l) => `${S.dims(l).performance}/100${bar(S.dims(l).performance)}`, num: (l) => S.dims(l).performance, better: 'high' },
    { g: 'Storage', label: 'SSD storage', get: (l) => (l.storageGB >= 1024 ? '1 TB' : `${l.storageGB} GB`), num: (l) => l.storageGB, better: 'high', key: true, short: (l) => `${l.storageGB >= 1024 ? '1 TB' : l.storageGB + ' GB'} storage` },
    { g: 'Display', label: 'Screen size', get: (l) => `${l.screen}"` },
    { g: 'Display', label: 'Resolution', get: (l) => l.res, num: resNum, better: 'high', key: true, short: (l) => `${l.res} screen` },
    { g: 'Display', label: 'Panel', get: (l) => l.panel, num: (l) => ({ TN: 1, IPS: 2, OLED: 3 }[l.panel]), better: 'high', key: true, short: (l) => `${l.panel} panel` },
    { g: 'Display', label: 'Refresh rate', get: (l) => `${l.hz} Hz`, num: (l) => l.hz, better: 'high', key: true, short: (l) => `${l.hz} Hz screen` },
    { g: 'Portability', label: 'Weight', get: (l) => `${l.weightKg} kg`, num: (l) => l.weightKg, better: 'low', key: true, short: (l) => `${l.weightKg} kg` },
    { g: 'Portability', label: 'Battery', get: (l) => `${l.batteryWh} Wh`, num: (l) => l.batteryWh, better: 'high', key: true, short: (l) => `${l.batteryWh} Wh battery` },
    { g: 'Software & extras', label: 'Operating system', get: (l) => l.os },
    { g: 'Software & extras', label: 'MS Office included', get: (l) => yesNo(l.office), num: (l) => +l.office, better: 'high', key: true, short: () => 'MS Office' },
    { g: 'Software & extras', label: 'Fingerprint unlock', get: (l) => yesNo(l.fingerprint), num: (l) => +l.fingerprint, better: 'high', key: true, short: () => 'fingerprint unlock' },
    { g: 'Software & extras', label: 'Backlit keyboard', get: (l) => yesNo(l.backlit), num: (l) => +l.backlit, better: 'high', key: true, short: () => 'backlit keyboard' },
    { g: 'Software & extras', label: 'Warranty', get: (l) => `${l.warrantyYrs} year` },
    { g: 'What buyers say', label: 'Buyers like', get: (l) => `<ul>${l.pros.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` },
    { g: 'What buyers say', label: 'Buyers dislike', get: (l) => `<ul>${l.cons.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` },
    ...['performance', 'battery', 'display', 'build', 'heat'].map((t) => ({
      g: 'What buyers say', label: `${t === 'heat' ? 'Heat & noise' : t[0].toUpperCase() + t.slice(1)} (positive)`, hint: '% of reviews mentioning it positively',
      get: (l) => `${l.topics[t]}%${bar(l.topics[t], scoreColor(l.topics[t]))}`, num: (l) => l.topics[t], better: 'high',
    })),
  ];

  const isBetter = (r, a, b) => (r.better === 'high' ? r.num(a) > r.num(b) : r.num(a) < r.num(b));

  function gapSummary(items) {
    const sorted = [...items].sort((a, b) => a.price - b.price);
    const base = sorted[0];
    const keyRows = ROWS.filter((r) => r.key && r.short && r.num);
    return sorted.slice(1).map((o) => {
      const gains = keyRows.filter((r) => isBetter(r, o, base));
      const losses = keyRows.filter((r) => isBetter(r, base, o));
      const fmt = (r, x, y) => (r.short(x) === r.short(y) || /Office|fingerprint|backlit/.test(r.short(x)) ? r.short(x) : `${r.short(x)} (vs ${r.short(y)})`);
      return `<div class="row"><b>For ${inr(o.price - base.price)} more, the ${esc(name(o))}</b> over the ${esc(name(base))}:<br>
        ${gains.length ? `<span class="gain">✚ Gets ${gains.map((r) => fmt(r, o, base)).join(', ')}</span>` : '<span class="muted">Gets nothing extra on the key specs.</span>'}
        ${losses.length ? `<br><span class="loss">− Gives up ${losses.map((r) => fmt(r, base, o)).join(', ')}</span>` : ''}</div>`;
    }).join('');
  }

  function renderDuel(el, items) {
    const cols = items.length;
    const rows = ROWS.filter((r) => !state.diffOnly || new Set(items.map((l) => r.get(l).replace(/<[^>]+>/g, ''))).size > 1);
    let lastG = '';
    const body = rows.map((r) => {
      let out = '';
      if (r.g !== lastG) { out += `<tr class="group"><td colspan="${cols + 1}">${r.g}</td></tr>`; lastG = r.g; }
      let best = null;
      if (r.num && r.better) {
        const vals = items.map(r.num);
        const target = r.better === 'high' ? Math.max(...vals) : Math.min(...vals);
        if (new Set(vals).size > 1) best = vals.map((v) => v === target);
      }
      out += `<tr><th class="lab">${r.label}${r.hint ? `<div class="muted" style="font-size:11.5px">${r.hint}</div>` : ''}</th>${items.map((l, i) => `<td class="${best && best[i] ? 'best' : ''}">${r.get(l)}</td>`).join('')}</tr>`;
      return out;
    }).join('');
    const warnRow = items.map((l) => { const w = S.warnings(l, null); return `<td>${w.map((x) => `<div class="warnbox">⚠ ${esc(x)}</div>`).join('') || '<span class="muted">No red flags</span>'}</td>`; }).join('');
    el.innerHTML = `
      ${state.mode === 'all' ? '<div class="hint"><span>Not sure which matters for you?</span><button class="btn dark" data-tab="fit">See which suits you</button></div>' : ''}
      <div class="gap"><h4>💡 What the price difference buys you</h4>${gapSummary(items)}</div>
      <div class="toolbar"><label class="cmp ${state.diffOnly ? 'on' : ''}"><input type="checkbox" id="diffOnly" ${state.diffOnly ? 'checked' : ''}> Show only differences</label>
        <span class="legend-best">✓ Best in row</span><span class="muted">${rows.length} of ${ROWS.length} rows shown</span></div>
      <table class="duel"><tbody>
        <tr class="head"><th class="lab"></th>${items.map((l) => `<td>${laptopSvg(l.color, 120)}<h4>${esc(name(l))}</h4><div class="price" style="font-size:20px">${inr(l.price)}</div>
          <div class="actions" style="justify-content:center"><button class="btn" data-cart="${l.id}">Add to cart</button><button class="btn ghost" data-rm="${l.id}">Remove</button></div></td>`).join('')}</tr>
        <tr><th class="lab">Watch out for</th>${warnRow}</tr>
        ${body}
      </tbody></table>`;
    $('#diffOnly', el).onchange = (e) => { state.diffOnly = e.target.checked; renderSheet(); };
  }

  // ---------- 2. FIT SCORE ----------
  const TOPIC_FOR = { college: 'battery', coding: 'performance', office: 'battery', gaming: 'heat', creative: 'display' };

  function renderFit(el, items) {
    const budget = state.budget >= 150000 ? 0 : state.budget;
    const ranked = S.rankFit(items, state.use, budget);
    const topic = TOPIC_FOR[state.use];
    // Is there a better laptop the shopper hasn't picked?
    const best = S.rankFit(LAPTOPS, state.use, budget).find((r) => !state.sel.includes(r.laptop.id));
    const showTip = best && best.score > ranked[0].score;
    el.innerHTML = `
      <div class="prefs">
        <div><h4>What will you mostly use it for?</h4><div class="uses">${Object.entries(S.USES).map(([k, u]) => `<button data-use="${k}" class="${k === state.use ? 'on' : ''}">${u.label}</button>`).join('')}</div></div>
        <div class="budget"><h4>Your budget</h4><b id="budgetLabel">${budget ? 'Up to ' + inr(budget) : 'No limit'}</b>
          <input type="range" id="budget" min="20000" max="150000" step="1000" value="${state.budget}"></div>
      </div>
      <div class="verdict">✅ ${esc(S.verdict(ranked, state.use))}</div>
      ${ranked.map((r, i) => {
        const l = r.laptop;
        return `<div class="fitrow ${i === 0 ? 'first' : ''}">
          <div class="rank">#${i + 1}</div>
          <div>${laptopSvg(l.color, 120)}<div><b>${esc(name(l))}</b></div><div>${inr(l.price)} ${r.overBudget ? '<span class="chip low">Over budget</span>' : ''}</div></div>
          <div>${r.parts.sort((a, b) => b.weight - a.weight).map((p) => `<div class="part"><span>${p.label} <span class="muted">· ${Math.round(p.weight * 100)}%</span></span>${bar(p.value, scoreColor(p.value))}<b>${p.value}</b></div>`).join('')}
            <div class="muted" style="margin-top:8px">Buyers on ${topic === 'heat' ? 'heat & noise' : topic}: <b style="color:${scoreColor(l.topics[topic])}">${l.topics[topic]}% positive</b> · ${l.rating}★ from ${l.reviews.toLocaleString('en-IN')} ${confChip(l.reviews)}</div>
            ${r.warnings.map((w) => `<div class="warnbox">⚠ ${esc(w)}</div>`).join('')}</div>
          <div><div class="ring" style="border:8px solid ${scoreColor(r.score)}">${r.score}</div><div class="muted" style="text-align:center;margin-top:4px">fit score</div></div>
        </div>`;
      }).join('')}
      ${showTip ? `<div class="tip"><span>💡 Better match not in your list: <b>${esc(name(best.laptop))}</b> scores <b>${best.score}</b> for ${S.USES[state.use].label.toLowerCase()} at ${inr(best.laptop.price)}.</span>
        ${state.sel.length < MAX ? `<button class="btn dark" data-add="${best.laptop.id}">Add to compare</button>` : '<span class="muted">Remove one to add it</span>'}</div>` : ''}
      ${state.mode === 'all' ? '<div class="hint" style="margin-top:14px"><span>Want every spec side by side?</span><button class="btn dark" data-tab="duel">Open spec duel</button></div>' : ''}`;
    const range = $('#budget', el);
    range.oninput = (e) => { const v = +e.target.value; $('#budgetLabel', el).textContent = v >= 150000 ? 'No limit' : 'Up to ' + inr(v); };
    range.onchange = (e) => { state.budget = +e.target.value; renderSheet(); };
  }

  // ---------- 3. VALUE MAP ----------
  function renderMap(slot, list) {
    const W = 900, H = 440, P = { l: 56, r: 20, t: 20, b: 46 };
    const line = S.fairLine();
    const xMin = 15000, xMax = Math.ceil(Math.max(...LAPTOPS.map((l) => l.price)) / 10000) * 10000 + 5000;
    const x = (p) => P.l + ((p - xMin) / (xMax - xMin)) * (W - P.l - P.r);
    const y = (v) => H - P.b - (v / 100) * (H - P.t - P.b);
    const rad = (n) => 6 + Math.min(16, Math.sqrt(n) / 3.5);
    const fill = (d) => (d > 5 ? 'var(--good)' : d < -5 ? 'var(--bad)' : '#8a97a3');
    const op = (n) => ({ low: 0.3, medium: 0.6, high: 0.85 }[S.confidence(n)]);
    const lx1 = xMin, lx2 = xMax;
    const ticksX = []; for (let p = 20000; p <= xMax; p += 20000) ticksX.push(p);
    const sorted = [...list].sort((a, b) => b.reviews - a.reviews); // big dots underneath
    const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Price versus power chart">
      <polygon points="${x(lx1)},${y(Math.min(100, line.at(lx1)))} ${x(lx2)},${y(Math.min(100, line.at(lx2)))} ${x(lx2)},${P.t} ${x(lx1)},${P.t}" fill="#e6f6ee" opacity=".6"/>
      <polygon points="${x(lx1)},${y(Math.max(0, line.at(lx1)))} ${x(lx2)},${y(Math.max(0, line.at(lx2)))} ${x(lx2)},${H - P.b} ${x(lx1)},${H - P.b}" fill="#fdecef" opacity=".55"/>
      ${[0, 25, 50, 75, 100].map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="#e3e7eb"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#5d6b78">${v}</text>`).join('')}
      ${ticksX.map((p) => `<text x="${x(p)}" y="${H - P.b + 18}" text-anchor="middle" font-size="11" fill="#5d6b78">₹${p / 1000}k</text>`).join('')}
      <line x1="${x(lx1)}" y1="${y(line.at(lx1))}" x2="${x(lx2)}" y2="${y(line.at(lx2))}" stroke="#5d6b78" stroke-dasharray="6 5" stroke-width="1.5"/>
      <text x="${x(lx2) - 6}" y="${y(line.at(lx2)) - 8}" text-anchor="end" font-size="11.5" fill="#5d6b78">fair price line</text>
      <text x="${P.l + 10}" y="${P.t + 16}" font-size="12" font-weight="700" fill="#1d9a5b">↖ More power for the money</text>
      <text x="${W - P.r - 10}" y="${H - P.b - 10}" text-anchor="end" font-size="12" font-weight="700" fill="#d1435b">Paying more for less power ↘</text>
      <text x="${(W + P.l) / 2}" y="${H - 6}" text-anchor="middle" font-size="12" fill="#18212b">Price →</text>
      <text x="14" y="${(H - P.b) / 2}" font-size="12" fill="#18212b" transform="rotate(-90 14 ${(H - P.b) / 2})" text-anchor="middle">Power score →</text>
      ${sorted.map((l) => {
        const d = S.dealScore(l, line), on = state.sel.includes(l.id);
        return `<circle class="dot" data-dot="${l.id}" cx="${x(l.price)}" cy="${y(S.power(l))}" r="${rad(l.reviews)}" fill="${fill(d)}" fill-opacity="${op(l.reviews)}" stroke="${on ? '#ff7a45' : '#fff'}" stroke-width="${on ? 4 : 1.5}"/>
          ${on ? `<text x="${x(l.price)}" y="${y(S.power(l)) - rad(l.reviews) - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#18212b">${esc(name(l))}</text>` : ''}`;
      }).join('')}
    </svg>`;
    const picks = state.sel.map(byId);
    slot.innerHTML = `<div class="mapwrap map">
      <h3>Value map: every result on one chart</h3>
      <div class="muted">Higher = more powerful. Further left = cheaper. Dots above the dashed line give more power than their price suggests. <b>Click dots to pick laptops.</b></div>
      ${svg}
      <div class="maplegend"><span><i style="background:var(--good)"></i>Good deal</span><span><i style="background:#8a97a3"></i>Fairly priced</span><span><i style="background:var(--bad)"></i>Overpriced for its power</span>
        <span>Bigger dot = more reviews</span><span>Faded dot = too few reviews to trust</span></div>
      <div class="tooltip" id="tip"></div>
      ${picks.length ? `<div class="picks">${picks.map((l) => { const d = S.dealScore(l, line); return `<div class="pick"><b>${esc(name(l))}</b><div>${inr(l.price)} · power ${S.power(l)}/100</div>
          <div class="deal" style="color:${fill(d)}">${d > 5 ? `Good deal: ${d} points above fair` : d < -5 ? `Overpriced: ${-d} points below fair` : 'Fairly priced'}</div>
          <div class="muted">${l.rating}★ from ${l.reviews.toLocaleString('en-IN')} ${confChip(l.reviews)}</div></div>`; }).join('')}</div>` : ''}
      ${state.mode === 'all' && picks.length >= 2 ? '<div class="hint" style="margin-top:12px"><span>Got your shortlist?</span><button class="btn" data-open>Compare these ' + picks.length + '</button></div>' : ''}
    </div>`;
    const wrap = $('.mapwrap', slot), tip = $('#tip', slot);
    wrap.onmousemove = (e) => {
      const id = e.target.dataset && e.target.dataset.dot;
      if (!id) { tip.style.display = 'none'; return; }
      const l = byId(id), d = S.dealScore(l, line), box = wrap.getBoundingClientRect();
      tip.innerHTML = `<b>${esc(name(l))}</b><br>${inr(l.price)} · power ${S.power(l)}/100<br>${d > 5 ? 'Good deal' : d < -5 ? 'Overpriced' : 'Fairly priced'} (${d > 0 ? '+' : ''}${d})<br>${l.rating}★ · ${l.reviews.toLocaleString('en-IN')} reviews`;
      tip.style.display = 'block';
      tip.style.left = Math.min(e.clientX - box.left + 14, box.width - 250) + 'px';
      tip.style.top = e.clientY - box.top + 14 + 'px';
    };
    wrap.onmouseleave = () => (tip.style.display = 'none');
  }

  // ---------- events ----------
  function onClick(e) {
    const t = e.target.closest('[data-cart],[data-rm],[data-clear],[data-open],[data-close],[data-tab],[data-use],[data-add],[data-view],[data-dot]');
    if (!t) return;
    const d = t.dataset;
    if (d.cart) toast(`Added ${name(byId(d.cart))} to cart (demo)`);
    else if (d.rm) { toggle(d.rm); }
    else if ('clear' in d) { state.sel = []; saveSel(); renderAll(); }
    else if ('open' in d) openSheet();
    else if ('close' in d) closeSheet();
    else if (d.tab) { state.tab = d.tab; renderSheet(); $('#overlay').scrollTop = 0; }
    else if (d.use) { state.use = d.use; renderSheet(); }
    else if (d.add) toggle(d.add);
    else if (d.view) { state.view = d.view; renderMain(); }
    else if (d.dot) toggle(d.dot);
  }
  function onChange(e) { if (e.target.dataset.cmp) toggle(e.target.dataset.cmp); }

  function renderAll() { renderMain(); renderTray(); renderSheet(); }

  window.App = {
    init(mode) {
      state.mode = mode; loadSel(); shell();
      document.addEventListener('click', onClick);
      document.addEventListener('change', onChange);
      renderAll();
    },
  };
})();
