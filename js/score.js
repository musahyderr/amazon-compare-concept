// Scoring helpers shared by all compare views. Pure functions (testable in Node).
(function (root) {
  const D = typeof module !== 'undefined' ? require('./data.js') : root.DATA;
  const { CPUS, GPUS, LAPTOPS } = D;

  const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
  const lerp = (v, a, b) => clamp(((v - a) / (b - a)) * 100);

  // Bayesian average: few reviews pull the rating toward the store-wide mean.
  const PRIOR_MEAN = 3.9, PRIOR_WEIGHT = 20;
  const trustRating = (l) => (PRIOR_WEIGHT * PRIOR_MEAN + l.rating * l.reviews) / (PRIOR_WEIGHT + l.reviews);
  const confidence = (n) => (n < 30 ? 'low' : n < 300 ? 'medium' : 'high');

  const cpu = (l) => CPUS[l.cpu];
  const gpu = (l) => GPUS[l.gpu];

  function dims(l) {
    const performance = clamp(cpu(l).score * 0.8 + (Math.min(l.ramGB, 32) / 32) * 20 + (l.ramType === 'DDR5' || l.ramType === 'LPDDR5' ? 3 : 0));
    const graphics = gpu(l).score;
    const portability = Math.round(0.65 * lerp(l.weightKg, 2.5, 1.2) + 0.35 * lerp(l.batteryWh, 30, 90));
    const resBase = l.res === 'HD' ? 30 : l.res === 'FHD' ? 60 : 80;
    const display = clamp(resBase + (l.hz >= 120 ? 12 : 0) + (l.panel === 'OLED' ? 15 : l.panel === 'IPS' ? 8 : 0));
    const storage = l.storageGB >= 1024 ? 100 : l.storageGB >= 512 ? 70 : 40;
    const trust = Math.round(lerp(trustRating(l), 3.0, 4.7));
    return { performance: Math.round(performance), graphics, portability, display, storage, trust };
  }

  // Overall "power" used on the value map (y axis).
  const power = (l) => { const d = dims(l); return Math.round(0.75 * d.performance + 0.25 * d.graphics); };

  // Fair-price line: least-squares fit of power against price across the catalog.
  function fairLine(list = LAPTOPS) {
    const xs = list.map((l) => l.price), ys = list.map(power);
    const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
    let num = 0, den = 0;
    xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
    const slope = num / den, intercept = my - slope * mx;
    return { slope, intercept, at: (price) => intercept + slope * price };
  }
  // Positive = more power than its price predicts (a deal); negative = overpriced.
  const dealScore = (l, line = fairLine()) => Math.round(power(l) - line.at(l.price));

  function valueDim(l) {
    const all = LAPTOPS.map((x) => power(x) / (x.price / 1000));
    const max = Math.max(...all), min = Math.min(...all);
    return Math.round(((power(l) / (l.price / 1000) - min) / (max - min)) * 100);
  }

  const USES = {
    everyday: { label: 'Most people', w: { performance: 0.3, trust: 0.35, value: 0.2, portability: 0.15 } },
    college: { label: 'College & everyday', w: { performance: 0.2, portability: 0.3, value: 0.3, trust: 0.15, display: 0.05 } },
    coding:  { label: 'Coding',             w: { performance: 0.4, storage: 0.15, portability: 0.15, value: 0.15, trust: 0.15 } },
    office:  { label: 'Office work',        w: { performance: 0.15, portability: 0.3, value: 0.3, trust: 0.2, display: 0.05 } },
    gaming:  { label: 'Gaming',             w: { graphics: 0.45, performance: 0.25, display: 0.15, value: 0.1, trust: 0.05 } },
    creative:{ label: 'Photo & video editing', w: { performance: 0.3, graphics: 0.2, display: 0.25, storage: 0.15, trust: 0.1 } },
  };
  const DIM_LABELS = { performance: 'Performance', graphics: 'Graphics', portability: 'Portability', display: 'Display', storage: 'Storage', trust: 'Review trust', value: 'Value for money' };

  function warnings(l, use) {
    const w = [];
    if (cpu(l).year <= 2020) w.push(`Old processor (${cpu(l).year})`);
    if (l.reviews < 30) w.push(`Only ${l.reviews} rating${l.reviews === 1 ? '' : 's'}`);
    if (l.rating < 3.5 && l.reviews >= 10) w.push(`Low rating (${l.rating})`);
    if (use === 'coding' && l.ramGB < 16) w.push('8 GB RAM is tight for coding');
    if (use === 'gaming' && !gpu(l).dedicated) w.push('No graphics card for gaming');
    if (use === 'creative' && l.res === 'HD') w.push('Low-resolution screen for editing');
    if (l.storageGB < 512 && (use === 'creative' || use === 'coding')) w.push(`Only ${l.storageGB} GB storage`);
    return w;
  }

  function fit(l, use, budget) {
    const d = { ...dims(l), value: valueDim(l) };
    const weights = USES[use].w;
    let score = 0;
    const parts = Object.entries(weights).map(([k, wt]) => { score += d[k] * wt; return { key: k, label: DIM_LABELS[k], value: d[k], weight: wt }; });
    let overBudget = false;
    if (budget && l.price > budget) {
      overBudget = true;
      score *= Math.max(0.4, 1 - ((l.price - budget) / budget) * 1.5);
    }
    if (use === 'office' && l.office) score += 3;
    return { laptop: l, score: Math.round(clamp(score)), parts, overBudget, warnings: warnings(l, use) };
  }

  function rankFit(list, use, budget) {
    return list.map((l) => fit(l, use, budget)).sort((a, b) => b.score - a.score);
  }

  // Plain-language reason the winner beats the runner-up.
  function verdict(ranked, use) {
    if (!ranked.length) return '';
    const [a, b] = ranked;
    const name = (r) => `${r.laptop.brand} ${r.laptop.model}`;
    if (!b) return `${name(a)} scores ${a.score}/100 for ${USES[use].label.toLowerCase()}.`;
    const edges = a.parts
      .map((p) => ({ ...p, gap: (p.value - b.parts.find((q) => q.key === p.key).value) * p.weight }))
      .filter((p) => p.gap > 0).sort((x, y) => y.gap - x.gap).slice(0, 2).map((p) => p.label.toLowerCase());
    const why = edges.length ? ` mainly on ${edges.join(' and ')}` : '';
    return `For ${USES[use].label.toLowerCase()}, pick the ${name(a)} (${a.score}/100). It beats the ${name(b)} (${b.score}/100)${why}.`;
  }

  const api = { clamp, trustRating, confidence, dims, power, fairLine, dealScore, valueDim, USES, DIM_LABELS, warnings, fit, rankFit, verdict, cpu, gpu };
  if (typeof module !== 'undefined') module.exports = api; else root.SCORE = api;
})(this);
