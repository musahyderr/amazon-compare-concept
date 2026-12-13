// The three AI surfaces on the compare page: Ask drawer (A), Review detective (B), Your day on it (C).
(function () {
  const C = window.CATALOG, R = window.ROWS, AI = window.AI, T = window.STORE;
  const { esc, fmt, name, img, $ } = T;
  let drawer, msgs, busy = false, dayText = AI.PRESETS['College day'];

  const md = (s) => s.split(/\n\n+/).map((para) => `<p>${esc(para).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}</p>`).join('');

  // ---------------- A. Ask drawer ----------------
  function mount() {
    const fab = document.createElement('button');
    fab.className = 'btn-ai fab'; fab.innerHTML = T.ICONS.ai + ' Ask AI'; fab.onclick = open;
    drawer = document.createElement('aside'); drawer.className = 'drawer'; drawer.setAttribute('aria-label', 'AI compare assistant');
    drawer.innerHTML = `<div class="dh"><span class="dh-ico">${T.ICONS.ai}</span><div><b>Compare assistant</b><span class="small muted">Uses only the specs and reviews on this page.</span></div><button class="x" aria-label="Close">×</button></div>
      <div class="msgs" aria-live="polite"></div><div class="dsug"></div>
      <form class="dform"><input placeholder="Ask, e.g. best for coding under 45k?" aria-label="Ask a question"><button class="btn-ai" aria-label="Send">Ask</button></form>`;
    document.body.append(fab, drawer);
    msgs = $('.msgs', drawer);
    $('.x', drawer).onclick = close;
    $('form', drawer).onsubmit = (e) => { e.preventDefault(); const i = $('input', drawer); const q = i.value.trim(); if (q) { i.value = ''; send(q); } };
    $('.dsug', drawer).onclick = (e) => { const b = e.target.closest('button'); if (b) send(b.textContent); };
    msgs.onclick = (e) => { const b = e.target.closest('[data-cite]'); if (b) window.COMPARE.highlight([b.dataset.cite]); };
    document.addEventListener('tray:change', refreshSuggestions);
  }

  function refreshSuggestions() {
    const list = window.COMPARE.items();
    if (!drawer || list.length < 2) return;
    $('.dsug', drawer).innerHTML = AI.suggestions(list).map((s) => `<button>${esc(s)}</button>`).join('');
  }

  function open() {
    const list = window.COMPARE.items();
    if (list.length < 2) { T.toast('Add at least 2 items to ask about them.'); return; }
    drawer.classList.add('open'); document.body.classList.add('drawer-open');
    if (!msgs.children.length) bubble('a', md(`Ask about these ${list.length} ${C.labelFor(list)}. Sources light up in the table.`));
    refreshSuggestions();
    setTimeout(() => $('input', drawer).focus(), 250);
  }
  function close() { drawer.classList.remove('open'); document.body.classList.remove('drawer-open'); }

  function bubble(who, html) {
    const d = document.createElement('div'); d.className = 'msg ' + who; d.innerHTML = html; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d;
  }

  function send(q) {
    if (busy) return; busy = true;
    bubble('u', esc(q));
    const list = window.COMPARE.items();
    const ans = AI.ask(q, list);
    const d = bubble('a', '<span class="typing">Checking the specs</span>');
    const words = ans.text.split(/(\s+)/);
    let i = 0;
    setTimeout(function tick() {
      i = Math.min(words.length, i + 4);
      d.innerHTML = md(words.slice(0, i).join('')) ;
      d.lastElementChild && d.lastElementChild.classList.add('typing');
      msgs.scrollTop = msgs.scrollHeight;
      if (i < words.length) return setTimeout(tick, 28);
      d.innerHTML = md(ans.text);
      const cites = ans.rows.map((id) => R.row(id)).filter((r) => r && !r.hide);
      if (cites.length) d.insertAdjacentHTML('beforeend', `<div class="cites">Sources: ${cites.map((r) => `<button data-cite="${r.id}">${esc(r.label)}</button>`).join('')}</div>`);
      if (ans.kind === 'incomparable') {
        const m = q.toLowerCase().match(/fridge|refrigerator|tablet|laptop|phone|tv/);
        if (m) d.insertAdjacentHTML('beforeend', `<div class="cites"><a class="btn-w" style="display:inline-block;margin-top:4px" href="index.html?k=${m[0] === 'fridge' ? 'refrigerator' : m[0]}">Search ${m[0] === 'fridge' ? 'refrigerators' : m[0] + 's'} ›</a></div>`);
      }
      if (ans.rows.length) window.COMPARE.highlight(ans.rows);
      busy = false;
    }, 450);
  }

  // ---------------- B. Review detective ----------------
  function owners(el, list) {
    const r = AI.compareReviews(list);
    const cols = list.length;
    const cell = (fn) => r.all.map((a, i) => fn(a, i)).join('');
    el.innerHTML = `<div class="aicard"><h3>AI summary of reviews</h3><div style="font-size:15px">${esc(r.summary) || 'Owners feel much the same about these.'}</div>
        <div class="disclaim">From ${r.all.map((a) => `${a.n} ${esc(a.product.brand)}`).join(' and ')} reviews (sample data).</div></div>
      <div class="tscroll"><table class="otable"><thead><tr><th class="lab"></th>${list.map((p) => `<th style="text-align:center">${img(p, 90)}<div class="small" style="font-weight:700">${esc(name(p))}</div></th>`).join('')}</tr></thead><tbody>
        <tr><th class="lab">Can you trust the rating?</th>${cell((a) => `<td>${a.flags.length ? a.flags.map((f) => `<div class="warn">${esc(f[0].toUpperCase() + f.slice(1))}</div>`).join('') : '<span class="ok">No warning signs</span>'}<div class="small muted" style="margin-top:4px">${a.verified} of ${a.n} analysed reviews are verified purchases</div></td>`)}</tr>
        <tr><th class="lab">Owners vs the spec sheet</th>${cell((a) => `<td>${a.mismatch.length ? a.mismatch.map((m) => `<div class="warn">${esc(m)}</div>`).join('') : '<span class="ok">Matches the listing</span>'}</td>`)}</tr>
        <tr><th class="lab">Star spread</th>${cell((a) => `<td>${[5, 4, 3, 2, 1].map((s, i) => `<div class="hist"><span>${s} ★</span><div class="bar"><i style="width:${a.n ? (a.dist[i] / a.n) * 100 : 0}%"></i></div><span>${a.dist[i]}</span></div>`).join('')}</td>`)}</tr>
        ${r.head.map((h) => `<tr><th class="lab">${esc(h.label)}${h.winner ? `<div class="small" style="color:var(--best);font-weight:400">Owners prefer ${esc(h.winner.brand)}</div>` : ''}</th>${h.cells.map((c, i) => `<td class="${h.winner === list[i] ? 'win' : ''}">
            ${c.mentions ? `<b>${Math.round(c.share * 100)}% positive</b> <span class="muted small">(${c.pos} of ${c.mentions} mentions)</span><div class="bar"><i style="width:${c.share * 100}%;background:${c.share >= 0.7 ? '#067d62' : c.share >= 0.5 ? '#d49b00' : '#cc0c39'}"></i></div>
            ${c.posQuote ? `<div class="q p">“${esc(c.posQuote)}”</div>` : ''}${c.negQuote ? `<div class="q n">“${esc(c.negQuote)}”</div>` : ''}` : '<span class="muted small">Not mentioned in reviews</span>'}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>`;
    void cols;
  }

  // ---------------- C. Your day on it ----------------
  function day(el, list) {
    const plan = AI.parseDay(dayText);
    const sims = list.map((p) => AI.simulateDay(p, plan));
    const v = AI.dayVerdict(sims);
    const total = plan.acts.reduce((s, a) => s + a.hours, 0);
    el.innerHTML = `<div class="aicard"><h3>Your day on it</h3><div>Describe a typical day. Each one is simulated through it.</div>
        <form class="dayin" id="dayForm"><input id="dayText" value="${esc(dayText)}" aria-label="Describe your day"><button class="btn-ai">Simulate my day</button></form>
        <div class="chips">${Object.keys(AI.PRESETS).map((k) => `<button data-preset="${esc(k)}">${esc(k)}</button>`).join('')}</div>
        <div class="understood">${plan.acts.length ? `I understood: ${plan.acts.map((a) => `<span>${esc(AI.ACTS[a.key].label)} · ${a.hours}h</span>`).join('')} starting ${v.fmt(plan.start)}, ${total}h in total.` : '<span>I couldn\'t find any activities. Try "2h coding, 3h browsing".</span>'}</div></div>
      ${plan.acts.length ? `<div class="aicard" style="background:#fff"><h3 style="color:var(--ink)">${esc(v.head)}</h3><ul style="margin:6px 0 0;padding-left:18px">${v.parts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="daylegend"><span><i style="background:#2e8b57"></i>Runs smoothly</span><span><i style="background:#d49b00"></i>Usable, some waiting</span><span><i style="background:#c7362f"></i>Laggy</span><span><i style="background:#8a8f94"></i>Battery dead, needs charger</span><span>Battery % shown under each bar</span></div>
      ${sims.map((s) => {
        const deadPct = s.deadAt !== null ? ((s.deadAt - plan.start) / total) * 100 : null;
        return `<div class="dayrow"><div style="display:flex;gap:8px;align-items:center">${img(s.product, 60)}<b class="small">${esc(name(s.product))}</b></div>
          <div><div class="timeline">${s.segs.map((g) => `<div class="seg ${g.feel}" style="flex:${g.hours}" title="${esc(g.label)}: ${g.feel}, ${g.b0}% → ${g.b1}%">${esc(g.label)}</div>`).join('')}
            ${deadPct !== null ? `<div style="position:absolute;left:${deadPct}%;right:0;top:0;bottom:0" class="seg dead" title="Battery dead"></div><div class="dead-mark" style="left:${deadPct}%"></div>` : ''}</div>
            <div class="batt">${s.segs.map((g) => `<span style="flex:${g.hours}">${g.b0}%</span>`).join('')}<span>${s.battLeft}%</span></div>
            <div class="hours"><span>${v.fmt(plan.start)}</span><span>${v.fmt(plan.start + total)}</span></div></div>
          <div class="small">${s.deadAt !== null ? `<b style="color:var(--deal)">Dead at ${v.fmt(s.deadAt)}</b>` : `<b style="color:var(--best)">${s.battLeft}% left</b>`}<br>${s.bagKg} kg with charger${s.laggy.length ? `<br><span style="color:var(--deal)">Laggy: ${esc(s.laggy.join(', ').toLowerCase())}</span>` : ''}</div></div>`;
      }).join('')}
      <div class="disclaim">Estimate from battery size, processor and typical power use.</div>` : ''}`;
    $('#dayForm', el).onsubmit = (e) => { e.preventDefault(); dayText = $('#dayText', el).value; day(el, list); };
    el.querySelectorAll('[data-preset]').forEach((b) => (b.onclick = () => { dayText = AI.PRESETS[b.dataset.preset]; day(el, list); }));
  }

  window.AIUI = { mount, open, close, owners, day };
})();
