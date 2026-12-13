const test = require('node:test');
const assert = require('node:assert');
const C = require('../v2/js/catalog.js');
globalThis.CATALOG = C;
require('../v2/js/art.js');

test('every product gets a clean render with its own ids', () => {
  for (const p of C.PRODUCTS) {
    const svg = globalThis.ART.render(p, 200);
    assert.ok(svg.startsWith('<svg'), p.id);
    assert.ok(!/NaN|undefined/.test(svg), `${p.id} has a bad value`);
  }
  // two renders of one product on one page must not share gradient ids
  const a = globalThis.ART.render(C.byId('hp-15')).match(/id="([^"]+)lid"/)[1];
  const b = globalThis.ART.render(C.byId('hp-15')).match(/id="([^"]+)lid"/)[1];
  assert.notStrictEqual(a, b);
});
