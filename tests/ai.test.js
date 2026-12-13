const test = require('node:test');
const assert = require('node:assert');
const C = require('../v2/js/catalog.js');
const R = require('../v2/js/rows.js');
const AI = require('../v2/js/ai.js');
const P = (...ids) => ids.map(C.byId);

test('every row renders for every product without throwing', () => {
  for (const p of C.PRODUCTS) for (const r of R.ROWS) assert.ok(R.cell(r, p).text, `${r.id} ${p.id}`);
});

test('rows that do not apply say so', () => {
  const [lap, tab] = P('acer-a3', 'len-tabp12');
  assert.strictEqual(R.cell(R.row('office'), tab).text, "Doesn't apply");
  assert.strictEqual(R.cell(R.row('capacity'), lap).text, "Doesn't apply");
});

test('glance finds real differences for the screenshot pair', () => {
  const g = R.glance(P('acer-a3', 'hp-15')).map((d) => d.row);
  assert.strictEqual(g.length, 3);
  assert.ok(g.includes('storage') || g.includes('cpuYear') || g.includes('cpu'));
});

test('price gap lists what the extra money buys', () => {
  const [gap] = R.priceGap(P('acer-a3', 'hp-15'));
  assert.strictEqual(gap.extra, 5550);
  assert.ok(gap.gains.some((r) => r.id === 'storage'));
});

test('budget parsing', () => {
  assert.strictEqual(AI.parseBudget('coding under 45k'), 45000);
  assert.strictEqual(AI.parseBudget('budget 60,000'), 60000);
  assert.strictEqual(AI.parseBudget('1 lakh'), 100000);
  assert.strictEqual(AI.parseBudget('16 gb ram'), 0);
});

test('ask: use + budget picks a laptop and cites rows', () => {
  const a = AI.ask('best for coding under 45k?', P('acer-a3', 'hp-15', 'len-slim3'));
  assert.match(a.text, /fit for coding under ₹45,000/);
  assert.ok(a.rows.includes('price'));
});

test('ask: fridge vs laptop is refused and compares shared rows only', () => {
  const a = AI.ask('compare with a fridge', P('acer-a3', 'hp-15'));
  assert.strictEqual(a.kind, 'incomparable');
  assert.deepStrictEqual(a.rows.sort(), ['price', 'returnDays', 'trusted', 'warranty'].sort());
});

test('ask: unlisted feature is not guessed', () => {
  const a = AI.ask('does it have thunderbolt?', P('acer-a3', 'hp-15'));
  assert.match(a.text, /not listed/i);
});

test('ask: attribute answer names the winner', () => {
  const a = AI.ask('which has the better battery?', P('acer-a3', 'hp-15'));
  assert.match(a.text, /HP 15 \(2026\) \(41 Wh\) beats/);
  assert.ok(a.rows.includes('battery'));
});

test('ask: empty-ish question gives an overview', () => {
  const a = AI.ask('which one?', P('acer-a3', 'hp-15'));
  assert.match(a.text, /Biggest differences/);
});

test('review detective flags the 3-review Acer and the dim HP screen', () => {
  const acer = AI.analyseReviews(C.byId('acer-a3'));
  assert.ok(acer.flags.some((f) => f.includes('same day')));
  const hp = AI.analyseReviews(C.byId('hp-15'));
  assert.strictEqual(hp.topics.display.neg, 6);
  assert.ok(hp.mismatch.length >= 1);
  const cmp = AI.compareReviews(P('acer-a3', 'hp-15'));
  assert.ok(cmp.summary.length > 20);
});

test('generated reviews are deterministic', () => {
  assert.deepStrictEqual(C.reviewsFor(C.byId('dell-3530')), C.reviewsFor(C.byId('dell-3530')));
});

test('day parser understands ranges, hours and defaults', () => {
  const d = AI.parseDay('college 9-4, 2h coding, netflix at night');
  assert.strictEqual(d.start, 9);
  assert.deepStrictEqual(d.acts.map((a) => [a.key, a.hours]), [['docs', 7], ['coding', 2], ['streaming', 2]]);
});

test('day sim: gaming laptop dies earlier than MacBook on a college day', () => {
  const plan = AI.parseDay(AI.PRESETS['College day']);
  const mac = AI.simulateDay(C.byId('mba-m2'), plan);
  const tuf = AI.simulateDay(C.byId('asus-tuf'), plan);
  assert.strictEqual(mac.deadAt, null);
  assert.ok(tuf.battLeft < mac.battLeft);
  const celeron = AI.simulateDay(C.byId('asus-go14'), AI.parseDay('3h coding'));
  assert.ok(celeron.laggy.includes('Coding'));
});

test('ask: a weak fit is not called "best"', () => {
  const a = AI.ask('Best for coding under 45k?', P('hp-victus', 'acer-a3'));
  assert.match(a.text, /Neither is a good fit/);
  assert.match(a.text, /Over budget: HP Victus 15/);
});

test('ask: answers stay short', () => {
  for (const q of ['best for coding under 45k?', 'which has the better battery?', 'compare with a fridge', 'does it have thunderbolt?', 'which one?']) {
    const words = AI.ask(q, P('acer-a3', 'hp-15')).text.split(/\s+/).length;
    assert.ok(words <= 70, `${q}: ${words} words`);
  }
});

test('relation: accessory next to its device is a bundle, like for like is a comparison', () => {
  const ids = (...a) => a.map(C.byId);
  assert.strictEqual(C.relation(ids('ps5-disc', 'dualsense')), 'bundle');
  assert.strictEqual(C.relation(ids('ps5-disc', 'xbox-x')), 'compare');
  assert.strictEqual(C.relation(ids('dualsense', 'xbox-ctrl')), 'compare');
  assert.strictEqual(C.relation(ids('acer-a3', 'hp-15')), 'compare');
});

test('ask: PS5 + controller says accessory, checks compatibility and totals the price', () => {
  const a = AI.ask('which is better?', ['ps5-disc', 'xbox-x', 'dualsense'].map(C.byId));
  assert.strictEqual(a.kind, 'bundle');
  assert.match(a.text, /accessory, not an alternative/);
  assert.match(a.text, /does not work with Microsoft Xbox Series X/);
  assert.match(a.text, /₹60,490|₹60,480/);
});

test('hidden rows never reach the table or the key differences', () => {
  const list = ['acer-a3', 'hp-15', 'len-slim3'].map(C.byId);
  const shown = R.visibleRows(list).map((r) => r.id);
  for (const id of ['discount', 'rating', 'cores', 'perf']) assert.ok(!shown.includes(id), id);
  assert.ok(R.glance(list, 6).every((d) => !R.row(d.row).hide));
});

test('features a product lacks show a dash, not "No"', () => {
  assert.strictEqual(R.cell(R.row('office'), C.byId('acer-a3')).text, '—');
  assert.strictEqual(R.cell(R.row('disc'), C.byId('ps5-digital')).text, '—');
});

test('ask: "fastest delivery" is about delivery, not the processor', () => {
  const a = AI.ask('fastest delivery?', ['acer-a3', 'asus-tuf'].map(C.byId));
  assert.deepStrictEqual(a.rows, ['delivery']);
  assert.match(AI.ask('which has a disc drive?', ['ps5-disc', 'ps5-digital'].map(C.byId)).text, /only Sony PlayStation 5 Slim \(Disc\)/);
});
