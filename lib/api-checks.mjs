// Bounded consumer-profile checks. The upstream OpenAPI fields and the local
// required-field decisions are recorded separately in fixtures/api-contract.json.
import assert from 'node:assert/strict';

export const MAX_PAGES = 20;
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v) => typeof v === 'string' && v.trim().length > 0;
const safePrice = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && Number.isSafeInteger(Math.round(v * 100)) && Math.abs(v * 100 - Math.round(v * 100)) <= 1e-6;

export function schemaFailures(value, schema, contract, at = '$') {
  if (schema.$ref) {
    const name = schema.$ref.split('/').at(-1);
    const target = contract.schemas[name];
    if (!target) throw new Error(`Unknown schema ${name}`);
    return schemaFailures(value, { ...target, required: contract.local_required_fields[name] ?? [] }, contract, at);
  }
  if (value === null && schema.nullable) return [];
  const valid = {
    object: object(value), array: Array.isArray(value), string: typeof value === 'string',
    integer: Number.isSafeInteger(value), number: typeof value === 'number' && Number.isFinite(value),
    boolean: typeof value === 'boolean',
  }[schema.type];
  if (valid === undefined) throw new Error(`Unsupported schema type ${schema.type}`);
  if (!valid) return [`${at}: expected ${schema.type}, got ${JSON.stringify(value)}`];
  const failures = [];
  if (schema.enum && !schema.enum.includes(value)) failures.push(`${at}: outside enum ${schema.enum.join(', ')}`);
  if (schema.type === 'object') {
    for (const key of schema.required ?? []) if (!Object.hasOwn(value, key)) failures.push(`${at}.${key}: missing required local-profile field`);
    for (const [key, child] of Object.entries(schema.properties ?? {})) {
      if (Object.hasOwn(value, key)) failures.push(...schemaFailures(value[key], child, contract, `${at}.${key}`));
    }
  }
  if (schema.type === 'array') value.forEach((v, i) => failures.push(...schemaFailures(v, schema.items, contract, `${at}[${i}]`)));
  return failures;
}

export function productFailures(p, contract) {
  const errors = schemaFailures(p, { $ref: '#/components/schemas/ProductResponse' }, contract);
  if (!object(p)) return errors;
  if (!Number.isSafeInteger(p.id) || p.id <= 0) errors.push('product.id must be positive');
  if (!text(p.name) || !text(p.description)) errors.push('product name/description must be nonempty');
  if (!safePrice(p.price)) errors.push('product price must be nonnegative safe cents');
  if (!Number.isSafeInteger(p.stock) || p.stock < 0) errors.push('product stock must be a nonnegative integer (local discovery profile)');
  for (const flag of ['is_rental', 'is_location_offer']) if (![0, 1].includes(p[flag])) errors.push(`${flag} must be 0 or 1`);
  for (const [embedded, foreign] of [['brand', 'brand_id'], ['category', 'category_id'], ['product_image', 'product_image_id']]) {
    if (!Number.isSafeInteger(p[foreign]) || p[foreign] <= 0 || p[foreign] !== p[embedded]?.id) errors.push(`${foreign} must match ${embedded}.id`);
  }
  return errors;
}

// Search is a projection: only identity/card fields are required by its local
// consumer profile. Advertised optional fields, including nested resources, are
// still type-checked when present. This does not relax exact result membership.
export function searchProductFailures(p, contract) {
  const searchContract = { ...contract, local_required_fields: { ...contract.local_required_fields, ProductResponse: ['id', 'name', 'price'] } };
  const errors = schemaFailures(p, { $ref: '#/components/schemas/ProductResponse' }, searchContract);
  if (!object(p)) return errors;
  if (!Number.isSafeInteger(p.id) || p.id <= 0 || !text(p.name) || !safePrice(p.price)) errors.push('search product requires positive ID, nonempty name and nonnegative safe cents');
  return errors;
}

export function pageFailures(page, requestedPage = 1) {
  if (!object(page)) return ['pagination: expected an object'];
  const f = [];
  if (!Array.isArray(page.data)) f.push('pagination.data must be an array');
  for (const key of ['current_page', 'last_page', 'per_page', 'total']) {
    if (!Number.isSafeInteger(page[key]) || page[key] < (key === 'total' ? 0 : 1)) f.push(`pagination.${key} invalid`);
  }
  if (f.length) return f;
  if (page.current_page !== requestedPage) f.push(`requested page ${requestedPage}, received ${page.current_page}`);
  if (page.last_page !== Math.max(1, Math.ceil(page.total / page.per_page))) f.push('last_page does not agree with total/per_page');
  const expectedLength = Math.max(0, Math.min(page.per_page, page.total - (requestedPage - 1) * page.per_page));
  if (page.data.length !== expectedLength) f.push(`page length: expected ${expectedLength}, got ${page.data.length}`);
  if (expectedLength) {
    if (page.from !== (requestedPage - 1) * page.per_page + 1 || page.to !== page.from + expectedLength - 1) f.push('from/to do not describe the page range');
  } else if (page.from !== null || page.to !== null) f.push('empty page must have null from/to (local assumption)');
  return f;
}

export function requireChecks(failures) {
  assert.deepEqual(failures, [], failures.join('\n'));
}

export async function collectPages(getPage) {
  const first = await getPage(1);
  requireChecks(pageFailures(first));
  if (first.last_page > MAX_PAGES) throw new Error(`BLOCKED: pagination exceeds the ${MAX_PAGES}-page safety bound`);
  const pages = [first];
  for (let n = 2; n <= first.last_page; n++) {
    const next = await getPage(n);
    requireChecks(pageFailures(next, n));
    assert.equal(next.total, first.total, 'total changed between pages; possible shared-data drift');
    assert.equal(next.per_page, first.per_page, 'per_page changed between pages');
    assert.equal(next.last_page, first.last_page, 'last_page changed between pages');
    pages.push(next);
  }
  const products = pages.flatMap((p) => p.data);
  assert.equal(products.length, first.total, 'full pagination must return total products');
  assert.ok(products.every((p) => Number.isSafeInteger(p?.id) && p.id > 0), 'every product needs a positive integer ID');
  assert.equal(new Set(products.map((p) => p.id)).size, products.length, 'duplicate product IDs across pages');
  return products;
}

export const sortedIds = (products) => products.map((p) => p.id).sort((a, b) => a - b);
export function setFailures(actual, expected) {
  const a = sortedIds(actual), e = sortedIds(expected);
  return JSON.stringify(a) === JSON.stringify(e) ? [] : [`product IDs: expected ${JSON.stringify(e)}, got ${JSON.stringify(a)}`];
}

export function ascendingFailures(products) {
  const f = [];
  for (let i = 0; i < products.length; i++) {
    if (typeof products[i].price !== 'number' || !Number.isFinite(products[i].price)) f.push(`price ${i} is not finite numeric data`);
    if (i && products[i - 1].price > products[i].price) f.push(`prices decrease at ${i}: ${products[i - 1].price} > ${products[i].price}`);
  }
  return f;
}

export function referenceFailures(products, brands, categories) {
  const f = [];
  for (const p of products) for (const [field, values] of [['brand', brands], ['category', categories]]) {
    const canonical = values.find((v) => v.id === p[`${field}_id`]);
    if (!canonical) f.push(`product ${p.id}: dangling ${field}_id ${p[`${field}_id`]}`);
    else for (const key of ['id', 'name', 'slug']) if (canonical[key] !== p[field]?.[key]) f.push(`product ${p.id}: embedded ${field}.${key} differs from canonical resource`);
  }
  return f;
}
