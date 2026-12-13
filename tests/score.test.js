const test = require('node:test');
const assert = require('node:assert');
const S = require('../js/score.js');
const { LAPTOPS, CPUS, GPUS } = require('../js/data.js');
const byId = (id) => LAPTOPS.find((l) => l.id === id);

test('every laptop references a known cpu and gpu', () => {
  for (const l of LAPTOPS) { assert.ok(CPUS[l.cpu], l.id); assert.ok(GPUS[l.gpu], l.id); }
});

test('few reviews pull the rating toward the mean', () => {
  const acer = byId('acer-a3'); // 4.3 from 3 reviews
  assert.ok(S.trustRating(acer) < 4.0);
  assert.strictEqual(S.confidence(acer.reviews), 'low');
  assert.strictEqual(S.confidence(3900), 'high');
});

test('all dimension scores are within 0-100', () => {
  for (const l of LAPTOPS) for (const [k, v] of Object.entries({ ...S.dims(l), value: S.valueDim(l) })) {
    assert.ok(v >= 0 && v <= 100, `${l.id} ${k}=${v}`);
  }
});

test('HP 15 beats Acer Aspire 3 on performance and storage', () => {
  const a = S.dims(byId('acer-a3')), h = S.dims(byId('hp-15'));
  assert.ok(h.performance > a.performance);
  assert.ok(h.storage > a.storage);
});

test('old processor is flagged', () => {
  assert.ok(S.warnings(byId('acer-a3'), 'college').some((w) => w.includes('2019')));
});

test('gaming ranks a dedicated-GPU laptop first', () => {
  const top = S.rankFit(LAPTOPS, 'gaming', 0)[0];
  assert.ok(S.gpu(top.laptop).dedicated);
});

test('budget penalises laptops over budget', () => {
  const tuf = byId('asus-tuf');
  assert.ok(S.fit(tuf, 'gaming', 50000).score < S.fit(tuf, 'gaming', 0).score);
  assert.ok(S.fit(tuf, 'gaming', 50000).overBudget);
});

test('verdict names the winner', () => {
  const r = S.rankFit([byId('acer-a3'), byId('hp-15')], 'coding', 0);
  assert.match(S.verdict(r, 'coding'), /pick the HP 15/);
});

test('fair line gives a deal score of each sign', () => {
  const scores = LAPTOPS.map((l) => S.dealScore(l));
  assert.ok(scores.some((s) => s > 0) && scores.some((s) => s < 0));
});
