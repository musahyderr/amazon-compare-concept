// Compare page: verdict, compact pinned headers with badges and red flags, key differences first,
// all specs on demand, owner summary. Accessories next to a device get a "these go together" view.
(function () {
  const C = window.CATALOG, S = window.SCORE, R = window.ROWS, T = window.STORE, O = window.OFFERS;
  const { esc, fmt, name, img, stars, $ } = T;
  const st = { tab: 'compare', allOpen: false, diffOnly: true, hl: new Set(), notes: [] };
  let root;

  const items = () => T.ids().map(C.byId);
  const isComputing = (list) => list.every((p) => C.groupOf(p) === 'computing');
  const paying = () => !O.isDefault(R.getPay());
  const priceOf = (p) => (paying() ? R.your(p).final : p.price);

  function init() {
    // A shared link can carry the payment choice: &pay=hdfc,working,nc6 (card, exchange, EMI).
    const payParam = new URLSearchParams(location.search).get('pay');
    if (payParam) {
      const [bank, exchange, emi] = payParam.split(',');
      const ok = (v, set) => (v && set[v] ? v : 'none');
      T.setPay({ bank: ok(bank, window.OFFERS.BANKS), exchange: ok(exchange, window.OFFERS.EXCHANGE), emi: ok(emi, window.OFFERS.EMI) });
    }
    R.setPay(T.pay());
    const params = new URLSearchParams(location.search);
    const raw = (params.get('ids') || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (raw.length) {
      const known = raw.filter((id) => C.byId(id));
      const unknown = raw.length - known.length;
      const uniq = [...new Set(known)];
      const g = uniq.length ? C.groupOf(C.byId(uniq[0])) : T.state.active;
      const same = uniq.filter((id) => C.groupOf(C.byId(id)) === g);
      const other = uniq.filter((id) => C.groupOf(C.byId(id)) !== g);
      if (unknown) st.notes.push(['warn', `${unknown} item${unknown > 1 ? 's in this link are' : ' in this link is'} no longer available and ${unknown > 1 ? 'were' : 'was'} skipped.`]);
      if (other.length) st.notes.push(['warn', `${other.map((id) => esc(name(C.byId(id)))).join(', ')} can't be compared with ${C.GROUP_LABEL[g]}, so ${other.length > 1 ? 'they were' : 'it was'} left out. <a href="compare.html?ids=${other.join(',')}">Compare separately ›</a>`]);
      if (same.length > T.MAX) st.notes.push(['warn', `Compare holds up to ${T.MAX} items; the rest were left out.`]);
      const prev = T.tray(g);
      T.state.trays[g] = same.slice(0, T.MAX).map((id) => prev.find((x) => x.id === id) || { id, addedPrice: C.byId(id).prevPrice || C.byId(id).price });
      T.state.active = g;
      localStorage.setItem('v2-trays', JSON.stringify(T.state.trays)); localStorage.setItem('v2-active', g);
    }
    const first = items()[0];
    document.body.insertAdjacentHTML('afterbegin', T.header(first ? first.category : 'laptop'));
    root = document.createElement('main'); root.className = 'cwrap'; document.body.appendChild(root);
    document.addEventListener('tray:change', () => { history.replaceState(null, '', T.compareUrl(T.ids())); render(); });
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    render();
    if (window.AIUI) window.AIUI.mount();
  }

  // ---------- judgement ----------
  function flagsFor(p) {
    const w = C.groupOf(p) === 'computing' ? S.warnings(p, null) : (p.reviews < 30 ? [`Only ${p.reviews} ratings`] : []);
    if (p.returnsHigh) w.push('Frequently returned');
    // Seller problems first: they decide whether warranty and returns work at all.
    const sell = [];
    if (p.returns === 'none') sell.push('Not returnable');
    if (!p.seller.auth) sell.push('Seller not brand-authorised');
    if (p.condition !== 'New') sell.push(p.condition);
    return [...sell, ...w];
  }
  // Flags serious enough that we won't praise or recommend an item without saying so.
  const SERIOUS = /Frequently returned|Low rating|not brand-authorised|Not returnable|Renewed/;
  const seriousFlags = (p) => flagsFor(p).filter((f) => SERIOUS.test(f));

  function pick(list) {
    if (isComputing(list)) {
      // Value is judged on the price this shopper would actually pay.
      const r = S.rankFit(list.map((p) => ({ ...p, price: priceOf(p) })), 'everyday', 0).map((x) => ({ p: C.byId(x.laptop.id), score: x.score }));
      return safest(r);
    }
    const r = [...list].sort((a, b) => S.trustRating(b) - S.trustRating(a) || priceOf(a) - priceOf(b));
    return safest(r.map((p) => ({ p, score: null })));
  }
  // Never recommend an item we also warn about while a clean one exists.
  // If every item has a serious flag, pick the best but say what to check.
  function safest(ranked) {
    const clean = ranked.filter((x) => !seriousFlags(x.p).length);
    const top = clean[0] || ranked[0];
    return { p: top.p, score: top.score, ranked: [top, ...ranked.filter((x) => x !== top)], caution: clean.length ? [] : seriousFlags(top.p) };
  }

  function reasonsFor(p, list) {
    const rows = R.ROWS.filter((r) => r.key && !r.hide && r.short && list.every((q) => R.applies(r, q)));
    return rows.map((r) => ({ r, w: R.winners(r, list) })).filter((x) => x.w && x.w[list.indexOf(p)])
      .sort((a, b) => b.r.w - a.r.w).slice(0, 3)
      .map((x) => (x.r.id === 'price' ? 'lowest price' : x.r.id === 'yourPrice' ? `lowest price for you` : x.r.id === 'trusted' ? `${p.rating}★ from ${fmt(p.reviews)} ratings` : x.r.short(p)));
  }

  function badges(list) {
    const map = new Map(list.map((p) => [p.id, []]));
    if (list.length < 2) return map;
    // A praise badge never goes to an item the page also warns about: that would contradict the verdict.
    const serious = (p) => seriousFlags(p).length > 0;
    const top = (fn, label, dir = 'max') => {
      const vals = list.map(fn), t = dir === 'max' ? Math.max(...vals) : Math.min(...vals);
      const idx = vals.map((v, i) => (v === t ? i : -1)).filter((i) => i >= 0);
      if (idx.length === 1 && !serious(list[idx[0]])) map.get(list[idx[0]].id).push(label);
    };
    if (isComputing(list)) { top((p) => S.valueDim({ ...p, price: priceOf(p) }), 'Best value'); top((p) => S.dims(p).performance, 'Fastest'); }
    else top(priceOf, 'Lowest price', 'min');
    top((p) => S.trustRating(p), 'Most trusted');
    return map;
  }

  // ---------- pieces ----------
  function notes(list) {
    const n = [...st.notes];
    const cats = new Set(list.map((p) => p.category));
    if (list.length > 1 && new Set(list.map((p) => p.family)).size === 1) n.push(['', 'Versions of the same model: only differences shown.']);
    if (cats.has('tablet') && cats.has('laptop')) n.push(['', 'Tablet vs laptops: specs that only apply to one say "Doesn\'t apply".']);
    if (list.some((p) => p.sponsored)) n.push(['', 'Sponsored items are labelled and never scored higher.']);
    return n.map(([c, h]) => `<div class="note ${c}">${h}</div>`).join('');
  }

  function verdict(list) {
    const pk = pick(list), p = pk.p;
    const caution = pk.caution.length > 0;
    const weak = caution || (pk.score !== null && pk.score < 45);
    const mine = new Set(flagsFor(p));
    const others = pk.ranked.filter((x) => x.p !== p).map((x) => {
      // Explain with a flaw the pick doesn't share; otherwise compare scores.
      const own = flagsFor(x.p).filter((f) => !mine.has(f));
      const why = own[0] || (x.score !== null && x.score !== pk.score ? `lower overall score (${x.score} vs ${pk.score})` : 'lower trusted rating');
      return `<span><b>${esc(name(x.p))}</b>: ${esc(why[0].toLowerCase() + why.slice(1))}</span>`;
    });
    return `<section class="verdict2 ${weak ? 'weak' : ''}">
      <a class="v-img" href="product.html?id=${p.id}">${img(p, 104)}</a>
      <div class="v-main"><div class="v-kicker">${caution ? 'No safe pick · best of these, but check first' : weak ? 'No clear winner · if you must choose' : 'Our pick for most people'}</div>
        <h2><a href="product.html?id=${p.id}">${esc(name(p))}</a> <span class="v-price">₹${fmt(priceOf(p))}${paying() ? ' for you' : ''}</span></h2>
        <div class="v-why">${reasonsFor(p, list).map((r) => `<span>${esc(r)}</span>`).join('')}${pk.caution.map((f) => `<span class="v-flag">Check: ${esc(f.toLowerCase())}</span>`).join('')}</div>
        ${others.length ? `<div class="v-not">Not picked: ${others.join('<span class="dot">·</span>')}</div>` : ''}</div>
      <div class="v-acts"><button class="btn-y" data-cart="${p.id}">Add to cart</button>
        <button class="btn-ai" data-askai>${T.ICONS.ai} Ask AI</button></div></section>`;
  }

  function head(list) {
    const bmap = badges(list), pk = pick(list).p;
    return `<tr><th class="lab">${list.length < T.MAX ? `<select class="ph-add" data-addsel aria-label="Add an item"><option value="">+ Add an item</option>${T.similar(list[0], list.map((p) => p.id), 6).map((q) => `<option value="${q.id}">${esc(name(q))} · ₹${fmt(q.price)}</option>`).join('')}</select>` : ''}</th>
      ${list.map((p) => {
        const tags = [...(p === pk && !pick(list).caution.length ? ['Our pick'] : []), ...bmap.get(p.id)];
        const flags = flagsFor(p);
        return `<td class="phead2">
          <div class="ph"><a href="product.html?id=${p.id}">${img(p, 60)}</a><div class="ph-t">
            ${p.sponsored ? '<div class="sponsored">Sponsored</div>' : ''}
            <a class="ph-n" href="product.html?id=${p.id}" title="${esc(p.title)}">${esc(name(p))}</a>${T.amzLink(p, 'On Amazon.in')}
            <div class="small">${stars(p.rating)} <span class="muted">${fmt(p.reviews)}</span></div>
            <div class="ph-p">₹${fmt(priceOf(p))}${paying() && priceOf(p) !== p.price ? ` <s class="ph-list">₹${fmt(p.price)}</s>` : ''}</div></div></div>
          ${tags.length || flags.length ? `<div class="ph-tags">${tags.map((t) => `<span class="pill ${t === 'Our pick' ? 'pick' : ''}">${t}</span>`).join('')}${flags.slice(0, 3).map((f) => `<span class="pill flag">${esc(f)}</span>`).join('')}</div>` : ''}
          <div class="ph-acts"><button class="btn-y sm" data-cart="${p.id}">Add to cart</button>
            <select class="ph-sel" data-replace="${p.id}" aria-label="Change ${esc(name(p))}"><option value="">Change</option>${T.similar(p, list.map((q) => q.id), 5).map((q) => `<option value="${q.id}">${esc(name(q))} · ₹${fmt(q.price)}</option>`).join('')}</select>
            ${list.length > 2 ? `<button class="linkbtn" data-rm="${p.id}">Remove</button>` : ''}</div></td>`;
      }).join('')}</tr>`;
  }

  function rowHtml(r, list) {
    const win = R.winners(r, list);
    const cells = list.map((p, i) => {
      const c = R.cell(r, p);
      const cls = c.na ? 'na' : c.missing ? 'miss' : win && win[i] ? 'best' : '';
      const barH = !c.na && !c.missing && r.bar ? `<div class="bar"><i style="width:${r.bar(p)}%;background:${r.bar(p) >= 70 ? '#067d62' : r.bar(p) >= 50 ? '#d49b00' : '#cc0c39'}"></i></div>` : '';
      let extra = barH;
      if (r.id === 'yourPrice') {
        const y = R.your(p);
        extra = `<div class="ybreak">${y.steps.map((st) => `<span>${st.amount < 0 ? '−' : '+'}₹${fmt(Math.abs(st.amount))} ${esc(st.label)}</span>`).join('')}${y.notes.map((n) => `<span class="ynote">${esc(n)}</span>`).join('')}</div>`;
      }
      return `<td class="${cls}">${esc(c.text)}${extra}</td>`;
    }).join('');
    return `<tr data-row="${r.id}" class="${st.hl.has(r.id) ? 'hl' : ''}"><th class="lab">${esc(r.label)}${r.tip ? `<span class="tip" tabindex="0" data-tip="${esc(r.tip)}">i</span>` : ''}${st.hl.has(r.id) ? '<span class="aipill">AI source</span>' : ''}</th>${cells}</tr>`;
  }

  function sections(list) {
    const cols = list.length + 1;
    const all = R.visibleRows(list);
    const keyIds = [...(paying() ? ['yourPrice'] : []), ...R.glance(list, paying() ? 5 : 6).map((d) => d.row)];
    const topicRows = all.filter((r) => r.topic && list.every((p) => R.applies(r, p)))
      .map((r) => ({ r, spread: Math.max(...list.map(r.num)) - Math.min(...list.map(r.num)) })).sort((a, b) => b.spread - a.spread).slice(0, 3).map((x) => x.r);
    const shown = new Set([...keyIds, ...topicRows.map((r) => r.id)]);
    const rest = all.filter((r) => !shown.has(r.id) && !r.topic);
    if ([...st.hl].some((id) => rest.some((r) => r.id === id))) st.allOpen = true;
    const restShown = rest.filter((r) => !st.diffOnly || st.hl.has(r.id) || R.differs(r, list));
    const sec = (title, extra = '') => `<tr class="sec"><td colspan="${cols}"><span class="sec-t">${title}</span>${extra}</td></tr>`;
    let html = sec('Key differences') + (keyIds.length ? keyIds.map((id) => rowHtml(R.row(id), list)).join('') : `<tr><td colspan="${cols}" class="muted">These are nearly identical on the key specs.</td></tr>`);
    html += sec('All specs', `<button class="linkbtn" data-allspecs>${st.allOpen ? 'Hide' : `Show all ${rest.length}`}</button>${st.allOpen ? `<label class="switch sm"><input type="checkbox" id="diffOnly" ${st.diffOnly ? 'checked' : ''}> Only differences</label>` : ''}`);
    if (st.allOpen) {
      let g = '';
      html += restShown.map((r) => { let o = ''; if (r.g !== g) { g = r.g; o += `<tr class="grp"><td colspan="${cols}">${esc(g)}</td></tr>`; } return o + rowHtml(r, list); }).join('');
    }
    if (topicRows.length) html += sec('What owners say', '<button class="linkbtn" data-tab="owners">See full review analysis ›</button>') + topicRows.map((r) => rowHtml(r, list)).join('');
    return html;
  }

  function compareTab(list) {
    return `<div class="tscroll"><table class="ctable"><colgroup><col class="lc">${list.map(() => '<col class="pc">').join('')}</colgroup>
      <thead>${head(list)}</thead><tbody>${sections(list)}</tbody></table></div>
      <div class="legend small muted"><span class="key-best"></span>Better value <span class="tip" style="cursor:default">i</span> explains a spec <span class="dash">—</span> not included</div>`;
  }

  // ---------- accessories: "these go together" ----------
  function bundle(list) {
    const devs = list.filter((p) => !C.isAccessory(p)), accs = list.filter(C.isAccessory);
    const accWord = C.CAT_LABEL[accs[0].category].toLowerCase().replace(/s$/, '');
    const devWord = C.CAT_LABEL[devs[0].category].toLowerCase().replace(/s$/, '');
    const cards = devs.map((d) => {
      const fits = accs.filter((a) => a.worksWith.includes(d.id));
      const total = d.price + fits.reduce((s, a) => s + a.price, 0);
      return `<div class="bcard"><div class="bhead">${img(d, 96)}<div><a class="ph-n" href="product.html?id=${d.id}">${esc(name(d))}</a><div class="ph-p">₹${fmt(d.price)}</div>
          ${d.controllersIncluded ? `<div class="small muted">${d.controllersIncluded} controller already in the box</div>` : ''}</div></div>
        ${accs.map((a) => { const ok = fits.includes(a); return `<div class="brow">${img(a, 44)}<div class="bname">${esc(name(a))}<div class="small muted">₹${fmt(a.price)}</div></div><span class="compat ${ok ? 'ok' : 'no'}">${ok ? 'Works with it' : 'Not compatible'}</span></div>`; }).join('')}
        <div class="btotal">${fits.length ? `<span>Together <b>₹${fmt(total)}</b></span><button class="btn-y" data-cartall="${[d.id, ...fits.map((a) => a.id)].join(',')}">Add ${fits.length + 1} to cart</button>` : `<span class="muted">None of these ${accWord}s work with it.</span>`}</div></div>`;
    }).join('');
    const sameAcc = [...new Set([...accs.map((a) => a.id), ...C.PRODUCTS.filter((q) => C.isAccessory(q) && q.worksWith.some((id) => devs.some((d) => d.id === id))).map((q) => q.id)])].slice(0, T.MAX);
    const sameDev = [...new Set([...devs.map((d) => d.id), ...T.similar(devs[0], devs.map((d) => d.id), 2).map((q) => q.id)])].slice(0, T.MAX);
    return `<div style="margin:6px 0"><a href="index.html?k=console">‹ Back to results</a></div>
      <div class="chead"><h1>These go together</h1><button class="btn-w" data-copy>${T.ICONS.link} Copy link</button></div>
      <div class="note"><b>A ${accWord} is an accessory for a ${devWord}, not an alternative to it</b>, so they aren't compared spec by spec. Here's whether they work together and what they cost.</div>
      <div class="bgrid">${cards}</div>
      <div class="instead"><b>Want to compare like for like?</b>
        ${sameAcc.length >= 2 ? `<a class="btn-w" href="compare.html?ids=${sameAcc.join(',')}">Compare ${accWord}s</a>` : ''}
        ${sameDev.length >= 2 ? `<a class="btn-w" href="compare.html?ids=${sameDev.join(',')}">Compare ${devWord}s</a>` : ''}</div>`;
  }

  // ---------- render ----------
  function render() {
    const list = items();
    if (list.length === 0) {
      root.innerHTML = `<div class="empty"><h1 style="font-weight:400">Your comparison is empty</h1><p class="muted">Tick <b>Add to Compare</b> on 2 or 3 products in search results.</p><a class="btn-y" style="padding:9px 20px" href="index.html?k=laptop">Browse laptops</a></div>`;
      return;
    }
    if (list.length === 1) {
      const p = list[0];
      root.innerHTML = `<div style="margin:6px 0"><a href="index.html?k=${p.category}">‹ Back to results</a></div>${notes(list)}
        <div class="empty" style="padding:30px"><div>${img(p, 180)}</div><h2 style="font-weight:400">${esc(name(p))} · ₹${fmt(p.price)}</h2><p>Add at least one more item to compare. The closest matches:</p>
        <div class="simrow" style="max-width:800px;margin:0 auto">${T.similar(p, [p.id], 3).map((q) => `<div class="simcard">${img(q, 140)}<div class="nm">${esc(name(q))}</div><div>₹${fmt(q.price)}</div><button class="btn-y" data-add="${q.id}" style="margin-top:6px">+ Add to compare</button></div>`).join('')}</div></div>`;
      return;
    }
    if (C.relation(list) === 'bundle') { root.innerHTML = notes(list) + bundle(list); return; }
    const catLabel = C.labelFor(list);
    root.innerHTML = `<div style="margin:6px 0"><a href="index.html?k=${list[0].category}">‹ Back to results</a></div>
      <div class="chead"><h1>Compare ${esc(catLabel)}</h1><button class="btn-w" data-copy>${T.ICONS.link} Copy link</button></div>
      ${notes(list)}${verdict(list)}${T.payBar(list)}
      <div class="ctabs" role="tablist"><button data-tab="compare" class="${st.tab === 'compare' ? 'on' : ''}">Compare</button>
        <button data-tab="owners" class="${st.tab === 'owners' ? 'on' : ''}">Review analysis<span class="ai">AI</span></button></div>
      <div id="tabBody"></div>`;
    const tb = $('#tabBody', root);
    if (st.tab === 'compare') tb.innerHTML = compareTab(list);
    else window.AIUI.owners(tb, list);
  }

  function onClick(e) {
    const t = e.target.closest('[data-tab],[data-copy],[data-askai],[data-allspecs],[data-cartall]');
    if (!t) return;
    const d = t.dataset;
    if (d.tab) { st.tab = d.tab; render(); $('.ctabs', root) && window.scrollTo({ top: $('.ctabs', root).getBoundingClientRect().top + window.scrollY - 10, behavior: 'smooth' }); }
    else if ('copy' in d) { (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(() => T.toast('Link copied.'), () => T.toast(location.href)); }
    else if ('askai' in d) window.AIUI.open();
    else if ('allspecs' in d) { st.allOpen = !st.allOpen; render(); }
    else if (d.cartall) d.cartall.split(',').forEach((id) => T.addToCart(C.byId(id)));
  }
  function onChange(e) {
    const t = e.target;
    if (t.id === 'diffOnly') { st.diffOnly = t.checked; render(); }
    else if (t.dataset.pay) { T.setPay({ [t.dataset.pay]: t.value }); render(); }
    else if (t.dataset.replace && t.value) T.replace(t.dataset.replace, t.value);
    else if ('addsel' in t.dataset && t.value) T.add(t.value);
  }

  // Called by the AI: light up the rows an answer used and bring them into view.
  function highlight(rowIds) {
    st.hl = new Set(rowIds.filter((id) => R.row(id) && !R.row(id).hide));
    st.tab = 'compare';
    render();
    const first = [...st.hl].map((id) => root.querySelector(`tr[data-row="${id}"]`)).filter(Boolean)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
    if (first) window.scrollTo({ top: first.getBoundingClientRect().top + window.scrollY - 200, behavior: 'smooth' });
  }

  window.COMPARE = { init, items, highlight, render };
})();
