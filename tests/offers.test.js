const test = require('node:test');
const assert = require('node:assert');
const C = require('../v2/js/catalog.js');
const O = require('../v2/js/offers.js');

const hp = C.byId('hp-15');

test('no choices: real price is list price minus the coupon only', () => {
  const r = O.realPrice(hp);
  assert.strictEqual(r.final, 43270 - 1000);
  assert.deepStrictEqual(r.steps.map((s) => s.label), ['Coupon']);
});

test('card discount is worked out after coupon and exchange, and capped', () => {
  const r = O.realPrice(hp, { bank: 'hdfc', exchange: 'working' });
  // 43,270 - 1,000 coupon - 4,000 exchange = 38,270; 10% = 3,827, capped at 3,000
  assert.strictEqual(r.final, 35270);
  assert.deepStrictEqual(r.steps.map((s) => s.amount), [-1000, -4000, -3000]);
});

test('no-cost EMI still costs the GST on the interest', () => {
  const r = O.realPrice(hp, { emi: 'nc6' });
  const gst = Math.round(O.interest(42270, 6) * O.GST);
  assert.ok(gst > 300 && gst < 700, `GST ${gst}`);
  assert.strictEqual(r.final, 42270 + gst);
});

test('standard EMI adds interest plus GST', () => {
  const r = O.realPrice(hp, { emi: 'std12' });
  assert.ok(r.final - 42270 > 4000, `extra ${r.final - 42270}`);
});

test('offers that do not apply explain why instead of silently vanishing', () => {
  assert.match(O.realPrice(C.byId('acer-a3'), { bank: 'hdfc' }).notes.join(), /No HDFC card offer/);
  assert.match(O.realPrice(hp, { bank: 'sbi' }).notes.join(), /needs EMI/);
  assert.match(O.realPrice(C.byId('acer-a3'), { exchange: 'working' }).notes.join(), /No exchange/);
  assert.match(O.realPrice(C.byId('hp-victus'), { emi: 'nc6' }).notes.join(), /No-cost EMI not offered/);
});

test('cashback comes off last and is labelled as paid back later', () => {
  const r = O.realPrice(C.byId('acer-a3'), { bank: 'icici' });
  assert.strictEqual(r.final, Math.round(37720 * 0.95));
  assert.match(r.steps.at(-1).label, /later/);
});

test('every product has seller, warranty and return data', () => {
  for (const p of C.PRODUCTS) {
    assert.ok(p.seller && p.seller.name, p.id);
    assert.ok(['brand', 'seller'].includes(p.warrantyBy), p.id);
    assert.ok(['replacement', 'refund', 'none'].includes(p.returns), p.id);
    assert.ok(Number.isFinite(O.realPrice(p, { bank: 'hdfc', exchange: 'working', emi: 'nc6' }).final), p.id);
  }
});

test('AI: without a payment choice it asks for one; with one it compares the real price', () => {
  const R = require('../v2/js/rows.js'), AI = require('../v2/js/ai.js');
  const l = ['acer-a3', 'hp-15', 'len-slim3'].map(C.byId);
  R.setPay({});
  assert.match(AI.ask('cheapest with my card?', l).text, /Pick your card/);
  R.setPay({ bank: 'hdfc', exchange: 'working', emi: 'nc6' });
  const a = AI.ask('which is cheapest?', l);
  assert.match(a.text, /Your price:\*\* Lenovo IdeaPad Slim 3 \(₹34,279\)/);
  assert.ok(a.rows.includes('yourPrice'));
  R.setPay({});
});

test('AI: seller questions cite the authorised-seller row', () => {
  const AI = require('../v2/js/ai.js');
  const a = AI.ask('is the seller authorised?', ['acer-a3', 'hp-15'].map(C.byId));
  assert.ok(a.rows.includes('sellerAuth'));
  assert.match(a.text, /only HP 15/);
});
