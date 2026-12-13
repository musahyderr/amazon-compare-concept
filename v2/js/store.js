// Shared store chrome: header, compare tray (one list per product type), modals, helpers.
(function () {
  const C = window.CATALOG;
  const MAX = 3;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n) => Math.round(n).toLocaleString('en-IN');
  const name = (p) => `${p.brand} ${p.model}`;

  const ICONS = {
    ai: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11 2.5l1.8 5.2 5.2 1.8-5.2 1.8L11 16.5l-1.8-5.2L4 9.5l5.2-1.8zM18.5 14l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/></svg>',
    search: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="width:20px;height:20px"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="#111" stroke-width="2.4"/><path d="M15.5 15.5L21 21" stroke="#111" stroke-width="2.6" stroke-linecap="round"/></svg>',
    pin: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>',
    cart: '<svg viewBox="0 0 40 30" width="38" height="28" aria-hidden="true"><path d="M2 4h6l5 16h18l4-11H11" fill="none" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/><circle cx="15" cy="25" r="2.4" fill="#fff"/><circle cx="28" cy="25" r="2.4" fill="#fff"/></svg>',
    link: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  };

  // ---------- images ----------
  // Product picture: a real photo from img/<id>.jpg (or .png) when present, else the drawing.
  // Photos are kept out of git (they belong to the brands); drop your own in v2/img/.
  function img(p, w = 200) {
    const h = Math.round(w * (p.category === 'fridge' ? 1.1 : 0.75));
    const file = (window.PHOTOS || {})[p.id];
    if (!file) return drawing(p, w);
    return `<span class="pimg" style="width:${w}px;height:${h}px"><img src="img/${encodeURIComponent(file)}" alt="${esc(name(p))}" loading="lazy"></span>`;
  }

  function drawing(p, w = 200) {
    if (window.ART) { const a = window.ART.render(p, w); if (a) return a; }
    const g = 'g' + p.id.replace(/\W/g, '');
    const grad = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.color}"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient></defs>`;
    if (p.category === 'fridge') {
      const h = Math.round(w * 1.1);
      return `<svg width="${w * 0.6}" height="${h}" viewBox="0 0 120 220" aria-hidden="true">${grad}<rect x="10" y="5" width="100" height="210" rx="10" fill="url(#${g})" stroke="#9aa"/>${p.doors === 'Double door' ? '<line x1="10" y1="80" x2="110" y2="80" stroke="#889" stroke-width="2"/><rect x="96" y="30" width="5" height="34" rx="2" fill="#667"/><rect x="96" y="96" width="5" height="50" rx="2" fill="#667"/>' : '<rect x="96" y="60" width="5" height="60" rx="2" fill="#667"/>'}</svg>`;
    }
    if (p.category === 'console') {
      return `<svg width="${w}" height="${Math.round(w * 0.7)}" viewBox="0 0 200 140" aria-hidden="true">${grad}<path d="M70 10 Q100 0 130 10 L136 130 L64 130 Z" fill="url(#${g})" stroke="#aab" stroke-width="2"/><rect x="88" y="20" width="24" height="104" rx="6" fill="#1b1d22"/>${p.disc ? '<rect x="66" y="96" width="20" height="3" rx="1.5" fill="#889"/>' : ''}</svg>`;
    }
    if (p.category === 'controller') {
      return `<svg width="${w}" height="${Math.round(w * 0.7)}" viewBox="0 0 200 140" aria-hidden="true">${grad}<path d="M40 50 Q50 30 80 34 L120 34 Q150 30 160 50 L178 108 Q182 126 164 124 Q150 122 138 96 L62 96 Q50 122 36 124 Q18 126 22 108 Z" fill="url(#${g})" stroke="#556" stroke-width="2"/><circle cx="78" cy="78" r="11" fill="#333"/><circle cx="122" cy="78" r="11" fill="#333"/><circle cx="148" cy="56" r="4" fill="#556"/><circle cx="56" cy="56" r="4" fill="#556"/></svg>`;
    }
    if (p.category === 'tablet') {
      return `<svg width="${w}" height="${Math.round(w * 0.7)}" viewBox="0 0 200 140" aria-hidden="true">${grad}<rect x="22" y="12" width="156" height="112" rx="10" fill="#2b2f36"/><rect x="30" y="19" width="140" height="98" rx="4" fill="url(#${g})"/><rect x="150" y="96" width="34" height="6" rx="3" transform="rotate(-40 150 96)" fill="#444"/></svg>`;
    }
    return `<svg width="${w}" height="${Math.round(w * 0.7)}" viewBox="0 0 200 140" aria-hidden="true">${grad}
      <rect x="30" y="8" width="140" height="92" rx="6" fill="#2b2f36"/><rect x="36" y="14" width="128" height="80" rx="3" fill="url(#${g})"/>
      <path d="M12 104 H188 L176 126 H24 Z" fill="#c8ccd2"/><rect x="84" y="104" width="32" height="5" rx="2" fill="#a9aeb6"/></svg>`;
  }
  const stars = (r) => `<span class="stars" aria-label="${r} out of 5 stars">★★★★★<i style="width:${(r / 5) * 100}%">★★★★★</i></span>`;
  const price = (n, cls = '') => `<span class="price ${cls}"><sup>₹</sup>${fmt(n)}</span>`;
  const ratingLine = (p) => `<span class="small">${p.rating}</span> ${stars(p.rating)} <a href="product.html?id=${p.id}#reviews" class="small">${fmt(p.reviews)}</a>`;

  // ---------- header ----------
  function header(active) {
    const k = new URLSearchParams(location.search).get('k') || ({ fridge: 'refrigerator', tablet: 'tablet', console: 'console', controller: 'controller' }[active] || 'laptop');
    const cart = +(localStorage.getItem('v2-cart') || 0);
    return `<header class="hdr">
      <a class="blk logo" href="index.html">amazon<span class="tld">.in</span><span class="concept-tag">CONCEPT</span></a>
      <a class="blk hide-m" href="#"><small>Delivering to Mumbai 400001</small><b>${ICONS.pin} Update location</b></a>
      <form class="sbar" action="index.html"><select class="cat" aria-label="Category"><option>All</option><option>Electronics</option></select>
        <input name="k" value="${esc(k)}" aria-label="Search"><button aria-label="Go">${ICONS.search}</button></form>
      <a class="blk hide-m" href="#"><b>EN</b></a>
      <a class="blk hide-m" href="#"><small>Hello, sign in</small><b>Account &amp; Lists ▾</b></a>
      <a class="blk hide-m" href="#"><small>Returns</small><b>&amp; Orders</b></a>
      <a class="blk cartblk" href="#">${ICONS.cart}<span><span class="n" id="cartN">${cart}</span><b> Cart</b></span></a>
    </header>
    <nav class="subnav"><a href="#">☰ All</a><a href="index.html?k=laptop" class="${active === 'laptop' ? 'on' : ''}">Laptops</a><a href="index.html?k=tablet" class="${active === 'tablet' ? 'on' : ''}">Tablets</a>
      <a href="index.html?k=refrigerator" class="${active === 'fridge' ? 'on' : ''}">Refrigerators</a><a href="index.html?k=console" class="${active === 'console' || active === 'controller' ? 'on' : ''}">Gaming</a><a href="#">Today's Deals</a><a href="#">Mobiles</a><a href="#">Electronics</a><a href="#">Bestsellers</a><a href="compare.html">Your comparison</a></nav>`;
  }

  // ---------- toast & modal ----------
  function toast(msg) {
    let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.innerHTML = msg; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => (t.style.display = 'none'), 2200);
  }
  function modal(title, body, buttons) {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><h3>${title}</h3><div class="mb">${body}</div><div class="mf"></div></div>`;
    const close = () => bg.remove();
    buttons.forEach(([label, cls, fn]) => { const b = document.createElement('button'); b.className = cls; b.textContent = label; b.onclick = () => { close(); fn && fn(); }; $('.mf', bg).appendChild(b); });
    bg.onclick = (e) => { if (e.target === bg) close(); };
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    document.body.appendChild(bg);
    return { el: bg, close };
  }
  function addToCart(p) {
    const n = +(localStorage.getItem('v2-cart') || 0) + 1; localStorage.setItem('v2-cart', n);
    const c = $('#cartN'); if (c) c.textContent = n;
    toast(`<b style="color:var(--green)">Added to cart:</b> ${esc(name(p))}`);
  }

  // ---------- compare trays ----------
  function load() {
    try { const t = JSON.parse(localStorage.getItem('v2-trays')) || {}; for (const g in t) t[g] = t[g].filter((x) => C.byId(x.id)).slice(0, MAX); return t; }
    catch { return {}; }
  }
  const state = { trays: load(), active: localStorage.getItem('v2-active') || 'computing' };
  const save = () => { localStorage.setItem('v2-trays', JSON.stringify(state.trays)); localStorage.setItem('v2-active', state.active); emit(); };
  const emit = () => { renderTray(); document.dispatchEvent(new CustomEvent('tray:change')); };
  const tray = (g = state.active) => (state.trays[g] = state.trays[g] || []);
  const has = (id) => Object.values(state.trays).some((t) => t.some((x) => x.id === id));
  const ids = (g = state.active) => tray(g).map((x) => x.id);

  function push(p) {
    const g = C.groupOf(p);
    // Demo of price-drop tracking: an item with prevPrice was "added" at that price.
    tray(g).push({ id: p.id, addedPrice: p.prevPrice || p.price });
    state.active = g; save();
  }

  function add(id) {
    const p = C.byId(id); if (!p || has(id)) return;
    const g = C.groupOf(p);
    const cur = tray(state.active);
    if (g !== state.active && cur.length && !tray(g).length) {
      const curLabel = C.GROUP_LABEL[state.active], newLabel = C.GROUP_LABEL[g];
      modal(`Start a new comparison for ${newLabel}?`,
        `<p>A ${esc(C.CAT_LABEL[p.category].toLowerCase().replace(/s$/, ''))} can't be compared with ${curLabel} spec by spec.</p><p>We'll start a separate comparison for ${newLabel}. <b>Your ${curLabel} list (${cur.length}) stays saved</b>, and you can switch between them in the tray.</p>`,
        [['Cancel', 'btn-w', () => emit()], [`Start ${newLabel} comparison`, 'btn-y', () => push(p)]]);
      return;
    }
    if (tray(g).length >= MAX) {
      const m = modal(`Compare holds up to ${MAX} items`, `<p>Choose one to replace with <b>${esc(name(p))}</b>:</p>${tray(g).map((x) => { const q = C.byId(x.id); return `<button class="pick" data-swap="${q.id}">${img(q, 60)}<span>${esc(name(q))}<br><span class="muted small">₹${fmt(q.price)}</span></span></button>`; }).join('')}`, [['Cancel', 'btn-w', () => emit()]]);
      m.el.querySelectorAll('[data-swap]').forEach((b) => (b.onclick = () => { m.close(); replace(b.dataset.swap, id); }));
      return;
    }
    push(p);
  }
  function remove(id) { for (const g in state.trays) state.trays[g] = state.trays[g].filter((x) => x.id !== id); save(); }
  function replace(oldId, newId) {
    const p = C.byId(newId), g = C.groupOf(p);
    const t = tray(g), i = t.findIndex((x) => x.id === oldId);
    if (i < 0) return add(newId);
    t[i] = { id: newId, addedPrice: p.prevPrice || p.price }; state.active = g; save();
  }
  function toggle(id) { has(id) ? remove(id) : add(id); }
  function setActive(g) { state.active = g; save(); }
  function similar(p, exclude = [], n = 3) {
    return C.PRODUCTS.filter((q) => q.category === p.category && q.id !== p.id && !exclude.includes(q.id))
      .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, n);
  }
  const compareUrl = (list) => `compare.html?ids=${list.join(',')}`;

  function renderTray() {
    let el = $('#tray');
    if (!el) { el = document.createElement('div'); el.id = 'tray'; el.className = 'tray'; document.body.appendChild(el); }
    if (document.body.dataset.page === 'compare') { el.classList.remove('show'); return; }
    const groups = Object.keys(state.trays).filter((g) => state.trays[g].length);
    if (!tray().length && groups.length) state.active = groups[0];
    const items = tray().map((x) => ({ ...x, p: C.byId(x.id) }));
    el.classList.toggle('show', items.length > 0);
    document.body.classList.toggle('tray-up', items.length > 0);
    if (!items.length) { el.innerHTML = ''; return; }
    const tabs = groups.length > 1 ? `<div class="tg">${groups.map((g) => `<button data-group="${g}" class="${g === state.active ? 'on' : ''}">${C.GROUP_LABEL[g][0].toUpperCase() + C.GROUP_LABEL[g].slice(1)} (${state.trays[g].length})</button>`).join('')}</div>` : '';
    const slots = items.map(({ p, addedPrice }) => {
      const drop = addedPrice - p.price;
      return `<div class="tslot">${img(p, 56)}<div><div class="nm">${esc(name(p))}</div><b class="small">₹${fmt(p.price)}</b>${drop > 0 ? `<div class="drop">▼ ₹${fmt(drop)} since added</div>` : ''}</div><button class="rm" data-rm="${p.id}" aria-label="Remove ${esc(name(p))}">×</button></div>`;
    });
    for (let i = items.length; i < MAX; i++) slots.push('<div class="tslot empty">+ Add item</div>');
    const one = items.length === 1;
    const sug = one ? `<div class="sugg"><span class="muted">Add 1 more to compare. Similar:</span>${similar(items[0].p, ids()).map((q) => `<button data-add="${q.id}">+ ${esc(name(q))} · ₹${fmt(q.price)}</button>`).join('')}</div>` : '';
    el.innerHTML = `${tabs}<div class="row"><div class="ttl"><b>Compare ${C.labelFor(items.map((x) => x.p))}</b><span class="muted small">${items.length} of ${MAX} selected</span></div>
      <div class="tslots">${one ? sug : slots.join('')}</div>
      <button class="btn-w" data-clear>Clear</button>
      <a class="btn-y" style="padding:9px 22px;font-size:14px;${one ? 'opacity:.5;pointer-events:none' : ''}" href="${compareUrl(ids())}">Compare (${items.length})</a></div>`;
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-rm],[data-add],[data-clear],[data-group],[data-cart]');
    if (!t || t.closest('.modal')) return;
    const d = t.dataset;
    if (d.rm) remove(d.rm);
    else if (d.add) add(d.add);
    else if ('clear' in d) { state.trays[state.active] = []; save(); }
    else if (d.group) setActive(d.group);
    else if (d.cart) addToCart(C.byId(d.cart));
  });

  function explainBar(html, key) {
    if (localStorage.getItem('v2-hide-' + key)) return '';
    return `<div class="explain" id="explain-${key}"><span>${html}</span><button class="x" aria-label="Dismiss" onclick="localStorage.setItem('v2-hide-${key}',1);this.parentNode.remove()">×</button></div>`;
  }

  // Payment choice (card / exchange / EMI), shared by every page and saved between visits.
  const pay = () => { try { return { ...window.OFFERS.DEFAULT, ...JSON.parse(localStorage.getItem('v2-pay') || '{}') }; } catch (e) { return { ...window.OFFERS.DEFAULT }; } };
  function setPay(c) { const n = { ...pay(), ...c }; localStorage.setItem('v2-pay', JSON.stringify(n)); if (window.ROWS) window.ROWS.setPay(n); }
  function payBar(list) {
    const O = window.OFFERS, c = pay();
    const sel = (key, opts) => `<select data-pay="${key}" aria-label="${key}">${Object.entries(opts).map(([k, v]) => `<option value="${k}" ${c[key] === k ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>`;
    const ex = list.every((p) => window.CATALOG.groupOf(p) === 'computing');
    return `<div class="paybar"><b>Your price</b><span class="muted small">See what you'd really pay:</span>
      ${sel('bank', O.BANKS)}${ex ? sel('exchange', O.EXCHANGE) : ''}${sel('emi', O.EMI)}<span class="sample">Sample offers</span></div>`;
  }

  const amzLink = (p, label = 'See this on Amazon.in') => `<a class="amzlink" href="${window.CATALOG.amazonUrl(p)}" target="_blank" rel="noopener">${label} ↗</a>`;

  window.STORE = { amzLink, pay, setPay, payBar, ICONS, $, esc, fmt, name, img, stars, price, ratingLine, header, toast, modal, addToCart, add, remove, replace, toggle, has, ids, tray, state, similar, compareUrl, renderTray, explainBar, MAX, setActive };
})();
