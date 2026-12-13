// Local "AI" engine for the prototype. In production this would be the store's assistant model;
// here every answer is computed only from the specs and reviews on the page, and cites the rows it used.
(function (root) {
  const isNode = typeof module !== 'undefined';
  const C = isNode ? require('./catalog.js') : root.CATALOG;
  const R = isNode ? require('./rows.js') : root.ROWS;
  const S = isNode ? require('../../js/score.js') : root.SCORE;
  const { inr } = R;
  const name = (p) => `${p.brand} ${p.model}`;
  const list = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  // ---------------- A. Ask ----------------
  const OTHER_CATS = [
    [/\b(fridge|fridges|refrigerators?)\b/, 'fridge', 'a fridge'],
    [/\b(tablet|tablets|ipad)\b/, 'tablet', 'a tablet'],
    [/\b(laptops?|notebook)\b/, 'laptop', 'a laptop'],
    [/\b(phones?|mobiles?|smartphones?)\b/, 'other', 'a phone'],
    [/\b(tv|television)\b/, 'other', 'a TV'],
    [/\b(washing machine|ac|air conditioner|microwave)\b/, 'other', 'an appliance'],
  ];
  const UNLISTED = [
    [/thunderbolt/, 'Thunderbolt'], [/touch ?screen|touch screen|\btouch\b/, 'a touchscreen'], [/wi-?fi ?6|wifi/, 'the Wi-Fi version'],
    [/hdmi/, 'HDMI'], [/usb-?c|type-?c/, 'USB-C'], [/webcam|camera/, 'the webcam quality'], [/ethernet|lan port/, 'an Ethernet port'],
    [/sd card|card reader/, 'an SD card reader'], [/bluetooth/, 'Bluetooth'], [/speaker|audio|sound/, 'speaker quality'],
  ];
  const USES = [
    [/\b(cod(e|ing)|programm(ing|er)|developer|software|python|java)\b/, 'coding'],
    [/\b(gam(e|es|ing)|valorant|gta|fortnite|bgmi)\b/, 'gaming'],
    [/\b(college|student|study|studies|school|exam)\b/, 'college'],
    [/\b(office|excel|meetings?|business|work from home|wfh)\b/, 'office'],
    [/\b(edit(ing)?|photoshop|premiere|lightroom|davinci|design(er)?|video editing)\b/, 'creative'],
  ];
  const ATTRS = [
    [/\b(discs?|blu-?ray|physical games?)\b/, ['disc']],
    [/\b(delivery|deliver|arrives?|ship|shipping|stock)\b/, ['delivery']],
    [/\b(haptics?|vibration|triggers?)\b/, ['haptics']],
    [/\b(comfort|comfortable|grip|hands?)\b/, ['topic-comfort']],
    [/\b(4k|fps|picture)\b/, ['cRes']],
    [/\b(battery|charge|charging|backup)\b/, ['battery', 'ctrlBattery', 'topic-battery']],
    [/\b(weight|light|lightest|heavy|carry|portable|travel|commute)\b/, ['weight', 'cWeight', 'battery']],
    [/\b(storage|space|ssd|gb storage|files)\b/, ['storage', 'cStorage']],
    [/\b(ram|memory|multitask(ing)?|tabs)\b/, ['ram']],
    [/\b(screen|display|bright(ness)?|dim|resolution|colou?rs?)\b/, ['res', 'panel', 'hz', 'topic-display']],
    [/\b(processor|cpu|fast(est)?(?!\s+(delivery|shipping))|speed|performance|slow|lag)\b/, ['cpu', 'cpuYear', 'perf']],
    [/\b(graphics|gpu|rtx|nvidia)\b/, ['gpu']],
    [/\b(heat|hot|fan|noise|noisy|quiet)\b/, ['topic-heat', 'topic-noise']],
    [/\b(emi|offers?|bank|card|exchange|cashback|real price|pay)\b/, ['yourPrice']],
    [/\b(cheap(est)?|price|cost|expensive|value|worth)\b/, ['yourPrice', 'price']],
    [/\b(sellers?|sold by|authori[sz]ed|official)\b/, ['sellerAuth', 'seller', 'warranty']],
    [/\b(renewed|refurbished|used|open box)\b/, ['condition']],
    [/\b(reviews?|ratings?|trust|fake|genuine)\b/, ['trusted', 'rating']],
    [/\b(return(s|ed)?|refund|replacement)\b/, ['returnDays', 'returns']],
    [/\b(ms office|office 20)/, ['office']],
    [/\b(fingerprint|biometric)\b/, ['fingerprint']],
    [/\b(keyboard|backlit|typing)\b/, ['keyboard', 'backlit']],
    [/\b(warranty)\b/, ['warranty', 'sellerAuth', 'compWarranty']],
    [/\b(capacity|litres?|liters?|family)\b/, ['capacity']],
    [/\b(electricity|energy|power use|bill|star rating)\b/, ['stars', 'kwh']],
    [/\b(frost|defrost)\b/, ['frost']],
  ];
  const USE_ROWS = { performance: ['cpu', 'ram'], graphics: ['gpu'], portability: ['weight', 'battery'], display: ['res', 'panel', 'hz'], storage: ['storage'], trust: ['trusted'], value: ['price'] };

  function parseBudget(q) {
    let m = q.match(/(\d{1,3}(?:\.\d)?)\s*k\b/);
    if (m) return Math.round(parseFloat(m[1]) * 1000);
    m = q.match(/(\d{1,2}),?(\d{3})\b/) || q.match(/\b(\d{5,6})\b/);
    if (m) return parseInt(m[0].replace(/,/g, ''), 10);
    m = q.match(/(\d+(?:\.\d+)?)\s*(lakh|lac)\b/);
    if (m) return Math.round(parseFloat(m[1]) * 100000);
    return 0;
  }

  function rowLine(id, items) {
    const r = R.row(id); if (!r) return null;
    const usable = items.filter((p) => R.applies(r, p));
    if (!usable.length) return null;
    const vals = usable.map((p) => r.get(p));
    if (vals.every((v) => v === 'Yes' || v === '—')) {
      const haves = usable.filter((_, i) => vals[i] === 'Yes');
      return `**${r.label}:** ${!haves.length ? 'none of them' : haves.length === usable.length ? 'all of them' : `only ${list(haves.map(name))}`}.`;
    }
    const win = R.winners(r, usable);
    if (!win) return usable.length > 1 && !R.differs(r, usable) ? `**${r.label}:** same on all (${r.get(usable[0])}).` : `**${r.label}:** ${list(usable.map((p) => `${name(p)} ${r.get(p)}`))}.`;
    const best = usable.filter((_, i) => win[i]);
    const rest = usable.filter((_, i) => !win[i]).sort((a, b) => (r.num && r.better ? (r.better === 'high' ? r.num(b) - r.num(a) : r.num(a) - r.num(b)) : 0));
    return `**${r.label}:** ${list(best.map((p) => `${name(p)} (${r.get(p)})`))} ${best.length > 1 ? 'beat' : 'beats'} ${list(rest.map((p) => `${name(p)} (${r.get(p)})`))}.`;
  }

  function ask(question, items) {
    const q = ' ' + question.toLowerCase() + ' ';
    const rows = new Set(), lines = [];
    const cats = new Set(items.map((p) => p.category));
    const computing = items.filter((p) => C.groupOf(p) === 'computing');
    const groupHere = C.groupOf(items[0]);
    const here = C.labelFor(items);

    if (!question.trim()) return { kind: 'answer', text: 'Ask about these products, e.g. "best for coding under 45k".', rows: [] };

    // 0. An accessory next to a device: they go together, they are not alternatives.
    if (C.relation(items) === 'bundle') {
      const accs = items.filter(C.isAccessory), devs = items.filter((p) => !C.isAccessory(p));
      const out = [`**${list(accs.map(name))} ${accs.length > 1 ? 'are accessories' : 'is an accessory'}, not an alternative to the ${list(devs.map(name))}.**`];
      accs.forEach((a) => {
        const ok = devs.filter((d) => a.worksWith.includes(d.id)), no = devs.filter((d) => !a.worksWith.includes(d.id));
        out.push(`${name(a)}: ${[ok.length ? `works with ${list(ok.map(name))}` : '', no.length ? `does not work with ${list(no.map(name))}` : ''].filter(Boolean).join('; ')}.`);
      });
      devs.filter((d) => d.controllersIncluded).forEach((d) => out.push(`${name(d)} already comes with ${d.controllersIncluded} controller.`));
      devs.forEach((d) => { const fits = accs.filter((a) => a.worksWith.includes(d.id)); if (fits.length) out.push(`${name(d)} + ${list(fits.map(name))}: ${inr(d.price + fits.reduce((s, a) => s + a.price, 0))} together.`); });
      return { kind: 'bundle', text: out[0] + '\n\n' + out.slice(1).join('\n'), rows: [] };
    }

    // 1. Something that can't be compared with what's on the page.
    for (const [re, cat, label] of OTHER_CATS) {
      if (!re.test(q) || cats.has(cat)) continue;
      const otherGroup = cat === 'other' ? 'other' : C.GROUP[cat];
      if (otherGroup === groupHere) { lines.push(`No ${cat} in this comparison yet. Add one from search; it shares most specs with these ${here}.`); continue; }
      ['price', 'trusted', 'warranty', 'returnDays'].forEach((id) => rows.add(id));
      const cheapest = [...items].sort((a, b) => a.price - b.price)[0];
      const trusted = [...items].sort((a, b) => S.trustRating(b) - S.trustRating(a))[0];
      return {
        kind: 'incomparable', rows: [...rows],
        text: `**${label[0].toUpperCase() + label.slice(1)} and ${here} can't be compared on specs.**\n\n` +
          `Shared basics only: cheapest is ${name(cheapest)} (${inr(cheapest.price)}), best trusted rating is ${name(trusted)} (${S.trustRating(trusted).toFixed(1)}).\n\n` +
          `To compare ${label.replace(/^an? /, '')}s, tick Compare on them in search. This list stays saved.`,
      };
    }

    // 2. Features no seller listed: say so, never guess.
    for (const [re, label] of UNLISTED) {
      if (!re.test(q)) continue;
      const word = label.replace(/^(an?|the) /, '').split(' ')[0].toLowerCase();
      const mentioned = items.filter((p) => p.title.toLowerCase().includes(word));
      const missing = items.filter((p) => !mentioned.includes(p));
      const L = label.replace(/^(an?|the) /, ''); 
      lines.push(`**${L[0].toUpperCase() + L.slice(1)}:** ${[mentioned.length ? `mentioned in the ${list(mentioned.map(name))} listing` : '', missing.length ? `not listed for ${list(missing.map(name))}` : ''].filter(Boolean).join('; ')}. ${missing.length ? "I won't guess; check with the seller." : ''}`.trim());
    }

    // 3. Use + budget: rank with the fit score, and say so when nothing fits well.
    let use = null; for (const [re, u] of USES) if (re.test(q)) { use = u; break; }
    const budget = parseBudget(q);
    if ((use || budget) && computing.length) {
      const u = use || 'college';
      const ranked = S.rankFit(computing, u, budget);
      const inBudget = ranked.filter((r) => !r.overBudget);
      const top = inBudget[0] || ranked[0];
      const runner = ranked.find((r) => r !== top);
      const what = `${use ? S.USES[u].label.toLowerCase() : 'everyday use'}${budget ? ` under ${inr(budget)}` : ''}`;
      if (budget && !inBudget.length) lines.unshift(`**None of these fit ${inr(budget)}.** Cheapest is ${name([...computing].sort((a, b) => a.price - b.price)[0])}. Use "Replace with…" to try a cheaper one.`);
      else if (top.score >= 55) lines.unshift(`**${name(top.laptop)} is the best fit for ${what}.**`);
      else if (top.score >= 40) lines.unshift(`**${name(top.laptop)} is the better fit for ${what}, but not a strong one.**`);
      else lines.unshift(`**Neither is a good fit for ${what}.** ${name(top.laptop)} is the less bad option; expect slowdowns.`);
      const pts = [`Fit score: ${ranked.map((r) => `${name(r.laptop)} ${r.score}/100`).join(', ')}.`];
      if (runner) {
        const edges = top.parts.map((p) => ({ ...p, gap: (p.value - runner.parts.find((x) => x.key === p.key).value) * p.weight }))
          .filter((p) => p.gap > 0).sort((a, b) => b.gap - a.gap).slice(0, 2);
        edges.forEach((e) => USE_ROWS[e.key].forEach((id) => rows.add(id)));
        if (edges.length) pts.push(`Ahead on ${list(edges.map((e) => e.label.toLowerCase()))}.`);
      }
      if (top.warnings.length) pts.push(`Watch out: ${top.warnings.slice(0, 2).join('; ').toLowerCase()}.`);
      const over = ranked.filter((r) => r.overBudget);
      if (budget && over.length && inBudget.length) pts.push(`Over budget: ${list(over.map((r) => `${name(r.laptop)} (${inr(r.laptop.price)})`))}.`);
      lines.splice(1, 0, pts.join('\n'));
      rows.add('price');
    } else if (use && !computing.length) {
      lines.push(`These ${here} aren't rated for ${use}; here are their specs.`);
    }

    // 4. Specific attributes.
    for (const [re, ids] of ATTRS) {
      if (!re.test(q)) continue;
      ids.forEach((id) => {
        const r = R.row(id);
        if (!r || !items.some((p) => R.applies(r, p))) return;
        if (rows.has(id) && (use || budget)) return;
        // "Your price" only means something once the shopper has picked a card, exchange or EMI.
        if (id === 'yourPrice' && r.hide) {
          if (/\b(emi|offers?|bank|card|exchange|cashback|real price|pay)\b/.test(q) && !lines.some((l) => l.startsWith('Pick your card')))
            lines.push('Pick your card, exchange and EMI in the **Your price** bar, and I\'ll compare what you would really pay.');
          return;
        }
        const line = rowLine(id, items); if (line && !lines.includes(line)) { lines.push(line); rows.add(id); }
      });
    }

    // 5. Nothing specific: the biggest differences.
    if (!lines.length) {
      const g = R.glance(items);
      g.forEach((d) => rows.add(d.row));
      lines.push('**Biggest differences:**\n' + g.map((d) => `${d.label}: ${items.map((p, i) => `${name(p)} ${d.values[i]}`).join(' vs ')}`).join('\n'));
      if (computing.length) lines.push('Tell me your use and budget for a pick, e.g. "coding under 45k".');
    }

    if (cats.has('tablet') && cats.has('laptop') && !lines.some((l) => /keyboard/i.test(l))) lines.push('Note: the tablet has no built-in keyboard.');
    if (new Set(items.map((p) => p.family)).size === 1) lines.push('These are versions of the same model.');

    return { kind: 'answer', text: lines.join('\n\n'), rows: [...rows] };
  }

  function suggestions(items) {
    const g = C.groupOf(items[0]);
    if (C.relation(items) === 'bundle') return ['Do they work together?', 'Is a controller in the box?', 'What do they cost together?'];
    if (g === 'gaming') return ['Which has a disc drive?', 'Which is more trusted?', 'Which has the better battery?'];
    if (g === 'fridge') return ['Which uses less electricity?', 'Which is better for a family of 4?', 'Compare with a laptop'];
    return ['Best for coding under 45k?', 'Which has the better battery?', 'Can I trust the ratings?', 'Does it have Thunderbolt?', 'Compare with a fridge'];
  }

  // ---------------- B. Review detective ----------------
  function analyseReviews(p) {
    const rv = C.reviewsFor(p);
    const topics = {};
    Object.keys(p.topics).forEach((t) => (topics[t] = { pos: 0, neg: 0, posQuote: null, negQuote: null }));
    rv.forEach((r) => Object.entries(r.topics).forEach(([t, s]) => {
      const o = topics[t]; if (!o) return;
      if (s > 0) { o.pos++; o.posQuote = o.posQuote || r.text; } else { o.neg++; o.negQuote = o.negQuote || r.text; }
    }));
    const flags = [];
    const n = rv.length;
    const byDate = {}; rv.forEach((r) => (byDate[r.date] = (byDate[r.date] || 0) + 1));
    const maxDay = Math.max(...Object.values(byDate));
    if (n >= 2 && maxDay / n >= 0.6) flags.push(`${maxDay} of ${n} reviews were posted on the same day`);
    const verified = rv.filter((r) => r.verified).length;
    if (n && verified / n < 0.7) flags.push(`only ${verified} of ${n} reviews are verified purchases`);
    if (p.reviews < 30) flags.push(`only ${p.reviews} ratings in total`);
    const unverified5 = rv.filter((r) => !r.verified && r.stars === 5).length;
    if (unverified5 >= 2) flags.push(`${unverified5} five-star reviews come from unverified buyers`);
    if (p.returnsHigh) flags.push('marked as a frequently returned item');
    // Where owners disagree with the spec sheet.
    const mismatch = [];
    const disp = topics.display;
    if (disp && disp.neg >= 3 && disp.neg / (disp.pos + disp.neg) >= 0.5) mismatch.push(`Specs say ${p.res} ${p.panel}, but ${disp.neg} owners say the screen is dim or dull`);
    const perf = topics.performance;
    if (perf && perf.neg >= 1 && /2026/.test(p.model) && C.CPUS[p.cpu] && C.CPUS[p.cpu].year <= 2020) mismatch.push(`Sold as a 2026 model, but owners report slowness, which fits its ${C.CPUS[p.cpu].year} processor`);
    const dist = [5, 4, 3, 2, 1].map((s) => rv.filter((r) => r.stars === s).length);
    return { product: p, n, topics, flags, mismatch, dist, verified };
  }

  function compareReviews(items) {
    const all = items.map(analyseReviews);
    const topicKeys = Object.keys(items[0].topics).filter((t) => items.every((p) => t in p.topics));
    const head = topicKeys.map((t) => {
      const cells = all.map((a) => { const o = a.topics[t], m = o.pos + o.neg; return { ...o, mentions: m, share: m ? o.pos / m : null }; });
      const ranked = cells.map((c, i) => ({ c, i })).filter((x) => x.c.mentions >= 2).sort((a, b) => b.c.share - a.c.share);
      const winner = ranked.length >= 2 && ranked[0].c.share > ranked[1].c.share ? items[ranked[0].i] : null;
      return { topic: t, label: R.TOPIC_LABEL[t], cells, winner };
    });
    const wins = {}; head.forEach((h) => h.winner && (wins[h.winner.id] = (wins[h.winner.id] || []).concat(h.label.toLowerCase())));
    const worst = head.flatMap((h) => h.cells.map((c, i) => ({ h, c, p: items[i] }))).filter((x) => x.c.neg >= 2).sort((a, b) => b.c.neg - a.c.neg)[0];
    const summary = [
      ...Object.entries(wins).map(([id, ts]) => `Owners are happier with the ${name(C.byId(id))} on ${list(ts)}.`),
      worst ? `Biggest complaint: ${worst.h.label.toLowerCase()} on the ${name(worst.p)} (${worst.c.neg} of ${all[items.indexOf(worst.p)].n} reviews).` : '',
      ...all.filter((a) => a.flags.length).map((a) => `Be careful with the ${name(a.product)}'s rating: ${a.flags[0]}.`),
    ].filter(Boolean).join(' ');
    return { all, head, summary };
  }

  // ---------------- C. Your day on it ----------------
  const ACTS = {
    docs:      { label: 'Notes & documents', watts: 5,  demand: 10, re: /\b(notes?|docs?|word|excel|assignments?|typing|study|college|class(es)?|office|work|school)\b/ },
    browsing:  { label: 'Browsing',          watts: 7,  demand: 22, re: /\b(brows(e|ing)|chrome|research|internet|social|instagram)\b/ },
    calls:     { label: 'Video calls',       watts: 11, demand: 32, re: /\b(calls?|meet|zoom|teams|meetings?|online class|lectures?)\b/ },
    streaming: { label: 'Streaming video',   watts: 6,  demand: 12, re: /\b(netflix|youtube|movies?|stream(ing)?|watch(ing)?|series|prime video|hotstar)\b/ },
    coding:    { label: 'Coding',            watts: 11, demand: 48, re: /\b(cod(e|ing)|programming|vs ?code|compil(e|ing)|develop(ing|ment))\b/ },
    editing:   { label: 'Photo/video editing', watts: 26, demand: 66, re: /\b(edit(ing)?|premiere|photoshop|lightroom|davinci|render(ing)?)\b/ },
    gaming:    { label: 'Gaming',            watts: 40, demand: 70, graphics: true, re: /\b(gam(e|es|ing)|valorant|gta|fortnite|bgmi|play(ing)?)\b/ },
  };
  const ORDER = ['gaming', 'editing', 'coding', 'calls', 'streaming', 'browsing', 'docs'];
  const PRESETS = {
    'College day': 'college 9-4, 2h coding, 2 hours netflix at night',
    'Developer': '3h coding, 1h meetings, 2h coding, 1h browsing',
    'Work from home': '2h meetings, 4h excel, 1h browsing',
    'Gamer evening': '1h browsing, 3 hours gaming',
    'Creator': '2h editing, 1h browsing, 1h youtube',
  };

  function parseDay(text) {
    const acts = []; let start = null;
    text.toLowerCase().split(/,|;|\bthen\b|\band\b|\n/).forEach((seg) => {
      seg = seg.trim(); if (!seg) return;
      const key = ORDER.find((k) => ACTS[k].re.test(seg)); if (!key) return;
      let hours = null;
      const h = seg.match(/(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours)\b/);
      const range = seg.match(/\b(\d{1,2})(?::\d{2})?\s*(am|pm)?\s*(?:-|–|to)\s*(\d{1,2})(?::\d{2})?\s*(am|pm)?/);
      if (h) hours = parseFloat(h[1]);
      else if (range) {
        let a = +range[1], b = +range[3];
        if (range[2] === 'pm' && a < 12) a += 12;
        if (b <= a) b += 12;
        hours = b - a; if (start === null) start = a;
      }
      if (hours === null) hours = key === 'streaming' ? 2 : 1;
      acts.push({ key, hours: Math.min(hours, 12) });
    });
    return { acts, start: start === null ? 9 : start };
  }

  function efficiency(p) {
    const c = p.cpu || '';
    if (c === 'm2') return 0.6;
    if (p.category === 'tablet') return 0.55;
    if (/h|hs$/.test(c.split('-')[1] || '')) return 1.35;
    if (c === 'r3-3200u') return 1.15;
    if (c === 'n4500') return 0.85;
    return 1;
  }

  function simulateDay(p, plan) {
    const d = S.dims(p), eff = efficiency(p), dgpu = C.GPUS[p.gpu] && C.GPUS[p.gpu].dedicated;
    let t = plan.start, batt = 100, deadAt = null;
    const segs = plan.acts.map(({ key, hours }) => {
      const a = ACTS[key];
      const watts = a.watts * eff + (dgpu && !a.graphics ? 1.5 : 0);
      const perHour = (watts / p.batteryWh) * 100;
      const from = t, b0 = batt;
      const ability = a.graphics ? d.graphics * 1.1 : d.performance;
      const feel = ability >= a.demand + 10 ? 'smooth' : ability >= a.demand - 8 ? 'okay' : 'laggy';
      const need = perHour * hours;
      if (deadAt === null && need > batt) deadAt = t + batt / perHour;
      batt = Math.max(0, batt - need); t += hours;
      return { key, label: a.label, hours, from, to: t, b0: Math.round(b0), b1: Math.round(batt), feel };
    });
    const charger = dgpu || /h|hs$/.test((p.cpu || '').split('-')[1] || '') ? 0.55 : p.category === 'tablet' ? 0.15 : 0.3;
    return { product: p, segs, end: t, deadAt, battLeft: Math.round(batt), bagKg: +(p.weightKg + charger).toFixed(2), laggy: segs.filter((s) => s.feel === 'laggy').map((s) => s.label) };
  }

  function dayVerdict(sims) {
    const fmt = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); const ap = hh >= 12 ? 'pm' : 'am'; return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${ap}`; };
    const survivors = sims.filter((s) => s.deadAt === null && !s.laggy.length).sort((a, b) => b.battLeft - a.battLeft || a.bagKg - b.bagKg);
    const parts = sims.map((s) => `${name(s.product)}: ${s.deadAt !== null ? `battery runs out around ${fmt(s.deadAt)}` : `${s.battLeft}% left at the end`}${s.laggy.length ? `, laggy during ${list(s.laggy.map((x) => x.toLowerCase()))}` : ''}, ${s.bagKg} kg in your bag with charger.`);
    const head = survivors.length ? `${name(survivors[0].product)} lasts your whole day with no lag.` : 'None of these lasts your whole day without a charger and without lag.';
    return { head, parts, fmt };
  }

  const api = { ask, suggestions, parseBudget, analyseReviews, compareReviews, ACTS, PRESETS, parseDay, simulateDay, dayVerdict };
  if (isNode) module.exports = api; else root.AI = api;
})(this);
