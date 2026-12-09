import assert from 'node:assert/strict';
import { test } from 'node:test';
import { detailFailures } from '../lib/detail-comparison.mjs';

const listing = { route: '#/product/1', name: 'Combination Pliers', price: '$14.15' };
const detail = { ...listing, price: '14.15' };

test('TC07 accepts matching names and equal prices with different currency formatting', () => {
  assert.deepEqual(detailFailures({ listing, detail }), []);
});

test('TC07 rejects a different product name even when its price matches', () => {
  assert.ok(detailFailures({ listing, detail: { ...detail, name: 'Pliers' } }).length);
});

test('TC07 detects a one-cent listing/detail price disagreement', () => {
  assert.ok(detailFailures({ listing, detail: { ...detail, price: '14.16' } }).length);
});

test('TC07 rejects identical malformed prices instead of treating them as equal', () => {
  for (const price of ['', 'N/A', '$14.15 extra', '14.1', '-14.15', 'Infinity']) {
    assert.ok(detailFailures({ listing: { ...listing, price }, detail: { ...detail, price } }).length, price);
  }
});

test('TC07 rejects missing baseline and empty product names', () => {
  assert.ok(detailFailures({ listing: null, detail }).length);
  assert.ok(detailFailures({ listing, detail: null }).length);
  assert.ok(detailFailures({ listing: { ...listing, name: '' }, detail: { ...detail, name: '' } }).length);
});

test('TC07 rejects the wrong product route despite matching name and price', () => {
  assert.ok(detailFailures({ listing, detail: { ...detail, route: '#/product/2' } }).length);
});
