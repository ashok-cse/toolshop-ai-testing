// Checks the CMP01 oracle itself: run with `node --test tests/search-oracle.test.mjs`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalog, expectedNames, searchFailures } from '../lib/search-oracle.mjs';

const products = ['Thor Hammer', 'Hammer', 'Sledgehammer', 'Claw Hammer', 'Pliers'].map((name) => ({ name }));
const q = 'Thor Hammer';
const caption = `Searched for: ${q}`;

test('expected set uses the whole term, ignoring case and spaces', () => {
  assert.deepEqual(expectedNames(products, q), ['Thor Hammer']);
  assert.deepEqual(expectedNames(products, '  thor HAMMER '), ['Thor Hammer']);
  assert.deepEqual(expectedNames(products, 'hammer'), ['Claw Hammer', 'Hammer', 'Sledgehammer', 'Thor Hammer']);
  assert.deepEqual(expectedNames(products, 'zzzz'), []);
});

test('exact expected set passes, in any order', () => {
  assert.deepEqual(searchFailures({ caption, names: ['Thor Hammer'] }, q, ['Thor Hammer']), []);
  assert.deepEqual(searchFailures({ caption: 'Searched for: hammer', names: ['Sledgehammer', 'Hammer'] }, 'hammer', ['Hammer', 'Sledgehammer']), []);
});

test('extra products fail (the old CMP01 false pass)', () => {
  const f = searchFailures({ caption, names: ['Thor Hammer', 'Hammer', 'Claw Hammer'] }, q, ['Thor Hammer']);
  assert.equal(f.length, 1);
  assert.match(f[0], /^E3 .*Hammer.*Claw Hammer/);
});

test('missing products fail', () => {
  const f = searchFailures({ caption: 'Searched for: hammer', names: ['Hammer'] }, 'hammer', ['Hammer', 'Sledgehammer']);
  assert.deepEqual(f, ['E2 missing: ["Sledgehammer"]']);
});

test('wrong or absent caption fails', () => {
  assert.match(searchFailures({ caption: '', names: ['Thor Hammer'] }, q, ['Thor Hammer'])[0], /^E1 /);
  assert.match(searchFailures({ caption: 'Searched for: Thor', names: ['Thor Hammer'] }, q, ['Thor Hammer'])[0], /^E1 /);
});

test('an unfiltered listing fails even though it contains the product', () => {
  const unfiltered = ['Combination Pliers', 'Pliers', 'Thor Hammer'];
  assert.ok(searchFailures({ caption: '', names: unfiltered }, q, ['Thor Hammer']).length >= 2);
});

test('catalog reads every page', async () => {
  const pages = { 1: { last_page: 3, data: [{ name: 'a' }] }, 2: { data: [{ name: 'b' }] }, 3: { data: [{ name: 'c' }] } };
  assert.deepEqual((await catalog(async (p) => pages[p])).map((x) => x.name), ['a', 'b', 'c']);
  assert.deepEqual((await catalog(async () => ({ data: [{ name: 'x' }] }))).map((x) => x.name), ['x']);
});
