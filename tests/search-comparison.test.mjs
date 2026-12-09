import assert from 'node:assert/strict';
import { test } from 'node:test';
import { searchFailures } from '../lib/search-comparison.mjs';

// Retained as a handoff for Kartik's CMP01; not the CMP02 fixture or live case.
const data = { query: 'Pliers', expected_product: 'Combination Pliers' };
const matching = { completed: true, term: data.query, names: [data.expected_product, 'Long Nose PLIERS'] };

test('accepts completed search with the known product and case-insensitive matches', () => {
  assert.deepEqual(searchFailures(matching, data), []);
});

test('rejects an unfiltered catalog even when it contains the expected product', () => {
  const failures = searchFailures({ ...matching, names: [...matching.names, 'Claw Hammer'] }, data);
  assert.ok(failures.some((failure) => failure.includes('Claw Hammer')));
});

test('rejects an empty search instead of passing an every-name check vacuously', () => {
  assert.ok(searchFailures({ ...matching, names: [] }, data).length);
});

test('rejects results that omit the known product despite matching the query', () => {
  assert.ok(searchFailures({ ...matching, names: ['Long Nose Pliers'] }, data).length);
});

test('rejects stale results and a caption from a different query', () => {
  assert.ok(searchFailures({ ...matching, completed: false }, data).length);
  assert.ok(searchFailures({ ...matching, term: 'Hammer' }, data).length);
});
