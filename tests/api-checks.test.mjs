import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ascendingFailures, collectPages, pageFailures, productFailures, referenceFailures, schemaFailures, searchProductFailures, setFailures } from '../lib/api-checks.mjs';
import { apiUrl, getApi } from '../lib/api-client.mjs';

const contract = JSON.parse(readFileSync(new URL('../fixtures/api-contract.json', import.meta.url), 'utf8'));
const brand = { id: 1, name: 'Maker', slug: 'maker' }, category = { id: 7, name: 'Pliers', slug: 'pliers', parent_id: null };
const product = { id: 1, name: 'Pliers', description: 'Tool', price: 14.15, stock: 2, is_rental: 0, is_location_offer: 0, co2_rating: 'D', is_eco_friendly: true, brand_id: 1, category_id: 7, product_image_id: 2, brand, category, product_image: { id: 2, file_name: 'pliers.jpeg', title: 'Pliers' } };
const page = (data, current = 1, total = data.length, per = 2) => ({ data, current_page: current, last_page: Math.max(1, Math.ceil(total / per)), total, per_page: per, from: data.length ? (current - 1) * per + 1 : null, to: data.length ? (current - 1) * per + data.length : null });

test('consumer schema permits absent optional fields and nullable parent, but checks required nested fields', () => {
  assert.deepEqual(productFailures(product, contract), []);
  assert.ok(schemaFailures({ ...brand, id: '1' }, { $ref: '#/components/schemas/BrandResponse' }, contract).length);
  assert.ok(productFailures({ ...product, product_image: {} }, contract).length);
  assert.ok(productFailures({ ...product, category: { ...category, parent_id: '1' } }, contract).length);
});

test('product profile rejects missing fields, malformed money and broken relationship IDs', () => {
  for (const patch of [{ price: '14.15' }, { price: NaN }, { price: -1 }, { price: 1.001 }, { price: Number.MAX_SAFE_INTEGER }, { stock: -1 }, { name: '' }, { brand_id: 99 }, { is_rental: true }, { co2_rating: 'Z' }]) assert.ok(productFailures({ ...product, ...patch }, contract).length, JSON.stringify(patch));
  const missing = { ...product }; delete missing.price;
  assert.ok(productFailures(missing, contract).length);
});

test('search projection requires identity/name/price and checks optional fields without requiring catalog expansions', () => {
  assert.deepEqual(searchProductFailures({ id: 1, name: 'Pliers', price: 14.15 }, contract), []);
  for (const p of [{ id: 1, name: 'Pliers' }, { id: 1, name: 'Pliers', price: '14.15' }, { id: 1, name: 'Pliers', price: 14.15, brand: { id: '1' } }]) assert.ok(searchProductFailures(p, contract).length);
});

test('empty no-match page is valid; malformed JSON structures and omitted arrays are not', () => {
  assert.deepEqual(pageFailures(page([])), []);
  for (const p of [null, [], { ...page([]), data: null }, { ...page([]), total: '0' }, { ...page([]), from: 1 }, { ...page([product]), data: [] }]) assert.ok(pageFailures(p).length);
});

test('pagination reads all pages and rejects duplicates across a page boundary', async () => {
  const pages = [page([{ id: 1 }, { id: 2 }], 1, 3), page([{ id: 3 }], 2, 3)];
  const requested = [];
  assert.deepEqual(await collectPages(async (n) => { requested.push(n); return pages[n - 1]; }), [{ id: 1 }, { id: 2 }, { id: 3 }]);
  assert.deepEqual(requested, [1, 2]);
  await assert.rejects(collectPages(async (n) => n === 1 ? pages[0] : page([{ id: 2 }], 2, 3)), /duplicate product/);
});

test('pagination rejects data drift, wrong page numbers, truncation and unbounded traversal', async () => {
  const first = page([{ id: 1 }, { id: 2 }], 1, 3);
  for (const second of [page([{ id: 3 }], 1, 3), page([{ id: 3 }, { id: 4 }], 2, 4), page([], 2, 3)]) await assert.rejects(collectPages(async (n) => n === 1 ? first : second));
  let calls = 0;
  await assert.rejects(collectPages(async () => { calls++; return { ...first, total: 10000, last_page: 5000 }; }), /^Error: BLOCKED: .*safety bound/);
  assert.equal(calls, 1);
});

test('set comparison rejects extras and duplicates even if the wanted product is present', () => {
  assert.deepEqual(setFailures([{ id: 2 }, { id: 1 }], [{ id: 1 }, { id: 2 }]), []);
  assert.ok(setFailures([{ id: 1 }, { id: 2 }], [{ id: 1 }]).length);
  assert.ok(setFailures([{ id: 1 }, { id: 1 }], [{ id: 1 }]).length);
  assert.ok(setFailures([], [{ id: 1 }]).length);
});

test('ascending check catches page-boundary inversions and nonnumeric prices; ties are valid', () => {
  assert.deepEqual(ascendingFailures([{ price: 1 }, { price: 1 }, { price: 2 }]), []);
  assert.ok(ascendingFailures([{ price: 2 }, { price: 1 }]).length);
  assert.ok(ascendingFailures([{ price: '1' }]).length);
});

test('relationship checks catch dangling IDs and embedded/canonical disagreement', () => {
  assert.deepEqual(referenceFailures([product], [brand], [category]), []);
  assert.ok(referenceFailures([product], [], [category]).length);
  assert.ok(referenceFailures([product], [{ ...brand, name: 'Other' }], [category]).length);
});

test('API client refuses other hosts, unsupported routes and invalid environment overrides', () => {
  assert.match(apiUrl('/products?page=2'), /\/products\?page=2$/);
  for (const route of ['https://example.com/products', '//example.com/products', '/users', '/products#fragment', '/products/../users']) assert.throws(() => apiUrl(route));
  assert.throws(() => apiUrl('/products', { TOOLSHOP_API: 'https://example.com' }));
});

test('API transport returns redirects without following and saves raw HTTP errors', async () => {
  const observations = []; let options;
  const result = await getApi('/products/999', { fetchImpl: async (_url, init) => { options = init; return new Response('{"message":"missing"}', { status: 404, headers: { 'Content-Type': 'application/json' } }); }, observe: (v) => observations.push(v) });
  assert.equal(options.redirect, 'manual'); assert.equal(options.method, 'GET');
  assert.equal(result.status, 404); assert.equal(observations[0].body, '{"message":"missing"}');
  const redirect = await getApi('/products', { fetchImpl: async () => new Response('', { status: 302, headers: { location: 'https://example.com' } }) });
  assert.equal(redirect.status, 302);
});

test('transport errors remain Blocked and retain an auditable error observation', async () => {
  const observations = [];
  await assert.rejects(getApi('/products', { fetchImpl: async () => { throw new Error('network unavailable'); }, observe: (v) => observations.push(v) }), /^Error: BLOCKED: API transport/);
  assert.equal(observations.length, 1); assert.equal(observations[0].error.message, 'network unavailable');
});
