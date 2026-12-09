// Read-only API01–API12 runner. Raw requests/responses and every assertion outcome
// are retained; reviewers decide causes separately. See docs/test-cases/api-API01-API12.md.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { getApi } from '../lib/api-client.mjs';
import { ascendingFailures, collectPages, pageFailures, productFailures, referenceFailures, requireChecks, schemaFailures, searchProductFailures, setFailures } from '../lib/api-checks.mjs';
import { evidenceDir, newRunId, relative, ROOT, writeRecord } from '../lib/recorder.mjs';
import { resolveTargets } from '../lib/targets.mjs';

const { api } = resolveTargets();
if (!process.env.OPERATOR?.trim()) throw new Error('Set OPERATOR to the person supervising this run.');
const contract = JSON.parse(readFileSync(path.join(ROOT, 'fixtures/api-contract.json'), 'utf8'));
const cases = JSON.parse(readFileSync(path.join(ROOT, 'fixtures/api-cases.json'), 'utf8'));
const selected = process.argv.slice(2);
if (selected.some((id) => !cases[id]) || new Set(selected).size !== selected.length) throw new Error('Use unique IDs API01–API12, or no arguments for all twelve.');
const runId = newRunId('api');
let baseline;

function context(id) {
  const dir = evidenceDir(runId, id), evidence = [];
  let sequence = 0;
  const save = (name, value) => {
    const f = path.join(dir, name);
    writeFileSync(f, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n');
    evidence.push(relative(f));
  };
  const request = async (route, status = 200) => {
    const response = await getApi(route, { observe: (observation) => {
      const { body, ...metadata } = observation;
      const stem = String(++sequence).padStart(2, '0');
      save(`${stem}-request-response.json`, metadata);
      if (body !== undefined) save(`${stem}-body.json`, body);
    } });
    assert.equal(response.status, status, `${route}: HTTP ${response.status}, expected ${status}`);
    assert.match(response.headers['content-type'] ?? '', /^application\/json(?:\s*;|$)/i, 'response must advertise JSON');
    try { return JSON.parse(response.body); } catch { assert.fail(`${route}: malformed JSON response`); }
  };
  const products = (route = '/products') => collectPages((n) => request(`${route}${route.includes('?') ? '&' : '?'}page=${n}`));
  return { evidence, save, request, products, data: {} };
}

async function catalog(ctx) {
  if (!baseline) {
    const start = ctx.evidence.length;
    try {
      const products = await ctx.products();
      assert.ok(products.length, 'catalog is empty');
      requireChecks(products.flatMap((p) => productFailures(p, contract)));
      baseline = { products, evidence: ctx.evidence.slice(start) };
    } catch (e) { throw new Error(`BLOCKED: independent catalog prerequisite: ${e.message}`, { cause: e }); }
  }
  for (const file of baseline.evidence) if (!ctx.evidence.includes(file)) ctx.evidence.push(file);
  return baseline.products;
}

const handlers = {
  API01: async (c) => {
    const page = await c.request('/products?page=1');
    requireChecks([...pageFailures(page), ...(Array.isArray(page.data) ? page.data.flatMap((p) => productFailures(p, contract)) : [])]);
    return { page: page.current_page, products: page.data.length, total: page.total };
  },
  API02: async (c) => {
    const products = await c.products();
    requireChecks(products.flatMap((p) => productFailures(p, contract)));
    baseline = { products, evidence: [...c.evidence] };
    return { total: products.length, ids: products.map((p) => p.id) };
  },
  API03: async (c) => {
    const p = (await catalog(c))[0]; c.data.product_id = p.id;
    const detail = await c.request(`/products/${p.id}`);
    requireChecks(productFailures(detail, contract));
    for (const key of ['id', 'name', 'description', 'price', 'stock', 'brand_id', 'category_id', 'product_image_id', 'is_rental', 'is_location_offer']) assert.deepEqual(detail[key], p[key], `catalog/detail ${key} differs; possible shared-data drift`);
    return { product_id: detail.id, name: detail.name, price: detail.price };
  },
  API04: async (c) => {
    const products = await catalog(c);
    // max(default catalog)+1 is NOT absent: rentals are excluded by default.
    // This reserved negative-test ID was observed as 404 during design. Its
    // continued absence is a test-data assumption, not catalog completeness.
    c.data.absent_id = 999999999;
    if (products.some((p) => p.id === c.data.absent_id)) throw new Error('BLOCKED: reserved missing-product ID is now in the catalog');
    const body = await c.request(`/products/${c.data.absent_id}`, 404);
    assert.ok(body && typeof body.message === 'string' && body.message.trim(), '404 must contain a nonempty message');
    assert.equal(body.id, undefined, '404 must not return a product');
    return { absent_id: c.data.absent_id, message: body.message };
  },
  API05: async (c) => {
    const brands = await c.request('/brands');
    requireChecks(schemaFailures(brands, { type: 'array', items: { $ref: '#/components/schemas/BrandResponse' } }, contract));
    assert.ok(brands.length, 'brand discovery must be nonempty');
    assert.ok(brands.every((b) => b.id > 0 && b.name.trim() && b.slug.trim()), 'brand fields must be nonempty with positive IDs');
    assert.equal(new Set(brands.map((b) => b.id)).size, brands.length, 'duplicate brand IDs');
    return { brands: brands.length };
  },
  API06: async (c) => {
    const categories = await c.request('/categories');
    requireChecks(schemaFailures(categories, { type: 'array', items: { $ref: '#/components/schemas/CategoryResponse' } }, contract));
    assert.ok(categories.length, 'category discovery must be nonempty');
    const ids = new Set(categories.map((v) => v.id));
    assert.equal(ids.size, categories.length, 'duplicate category IDs');
    for (const category of categories) {
      assert.ok(category.id > 0 && category.name.trim() && category.slug.trim(), 'invalid category fields');
      const seen = new Set([category.id]); let parent = category.parent_id;
      while (parent !== null) {
        assert.ok(ids.has(parent), `dangling category parent ${parent}`);
        assert.ok(!seen.has(parent), 'cycle in category parents'); seen.add(parent);
        parent = categories.find((v) => v.id === parent).parent_id;
      }
    }
    return { categories: categories.length };
  },
  API07: async (c) => {
    const products = await catalog(c);
    const brands = await c.request('/brands'), categories = await c.request('/categories');
    requireChecks(schemaFailures(brands, { type: 'array', items: { $ref: '#/components/schemas/BrandResponse' } }, contract));
    requireChecks(schemaFailures(categories, { type: 'array', items: { $ref: '#/components/schemas/CategoryResponse' } }, contract));
    requireChecks(referenceFailures(products, brands, categories));
    return { checked_products: products.length };
  },
  API08: async (c) => search(c, 'Thor Hammer'),
  API09: async (c) => search(c, 'thor hammer'),
  API10: async (c) => search(c, 'zzzz-no-such-tool'),
  API11: async (c) => {
    const all = await catalog(c), sorted = await c.products('/products?sort=price,asc');
    requireChecks([...setFailures(sorted, all), ...ascendingFailures(sorted)]);
    assert.deepEqual(sorted.map((p) => p.price), all.map((p) => p.price).sort((a, b) => a - b), 'sorted prices must preserve catalog values');
    return { total: sorted.length, prices: sorted.map((p) => p.price) };
  },
  API12: async (c) => {
    const all = await catalog(c);
    const categories = await c.request('/categories');
    requireChecks(schemaFailures(categories, { type: 'array', items: { $ref: '#/components/schemas/CategoryResponse' } }, contract));
    const leaf = categories.find((v) => !categories.some((child) => child.parent_id === v.id) && all.some((p) => p.category_id === v.id));
    if (!leaf) throw new Error('BLOCKED: no populated leaf category for the filter case');
    c.data.category = leaf;
    const expected = all.filter((p) => p.category_id === leaf.id), actual = await c.products(`/products?by_category=${leaf.id}`);
    requireChecks([...setFailures(actual, expected), ...actual.filter((p) => p.category_id !== leaf.id).map((p) => `product ${p.id} has category ${p.category_id}`)]);
    return { category_id: leaf.id, expected_ids: expected.map((p) => p.id), actual_ids: actual.map((p) => p.id) };
  },
};

async function search(c, query) {
  const all = await catalog(c), expected = all.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
  c.data.query = query; c.data.expected_ids = expected.map((p) => p.id);
  if (query !== 'zzzz-no-such-tool' && !expected.length) throw new Error(`BLOCKED: no baseline match for ${query}`);
  if (query === 'zzzz-no-such-tool' && expected.length) throw new Error('BLOCKED: proposed no-match query now matches catalog data');
  const actual = await c.products(`/products/search?q=${encodeURIComponent(query)}`);
  c.data.actual_ids = actual.map((p) => p.id);
  requireChecks([...actual.flatMap((p) => searchProductFailures(p, contract)), ...setFailures(actual, expected)]);
  return { query, expected_ids: c.data.expected_ids, actual_ids: c.data.actual_ids };
}

const counts = { Pass: 0, Fail: 0, Blocked: 0 };
for (const id of selected.length ? selected : Object.keys(cases)) {
  const c = context(id), started = new Date(); let status = 'Pass', actual;
  try { actual = await handlers[id](c); }
  catch (error) { status = error.message.startsWith('BLOCKED:') ? 'Blocked' : 'Fail'; actual = { error: error.message, stack: error.stack }; }
  const ended = new Date();
  c.save('checks.json', { case_id: id, profile: 'fixtures/api-contract.json', status, test_data: c.data, actual });
  writeRecord({ run_id: runId, case_id: id, requirement_ids: [], testing_area: 'API / data and schema', execution_mode: 'scripted',
    tool: `Node ${process.versions.node} fetch`, target: api, started_at: started.toISOString(), ended_at: ended.toISOString(), duration_ms: ended - started,
    test_data: c.data, expected_result: cases[id].expected, actual_result: JSON.stringify(actual), status, evidence_paths: c.evidence,
    notes: `Draft API suite v1, local ${cases[id].local_requirement}; PRD IDs and peer review pending. ${cases[id].assumption ?? ''} Raw bodies retained; causes and verdicts await independent review. No automatic retries.` });
  counts[status]++; console.log(`${id} ${status}${actual?.error ? `: ${actual.error.split('\n')[0]}` : ''}`);
}
console.log(`Records: results/runs/${runId}.jsonl; ${counts.Pass} Pass, ${counts.Fail} Fail, ${counts.Blocked} Blocked.`);
if (counts.Fail || counts.Blocked) process.exitCode = 1;
