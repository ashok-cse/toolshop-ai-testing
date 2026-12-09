// CMP01 oracle (TC01, assumption S1), shared by Cypress and Selenium.
// The expected set comes from the full catalog (GET /products, every page), never from the search endpoint under test.

/** Every page of GET /products, given a function that fetches one page and returns its JSON body. */
export async function catalog(getPage) {
  const first = await getPage(1);
  const rest = [];
  for (let p = 2; p <= (first.last_page ?? 1); p++) rest.push(await getPage(p));
  return [first, ...rest].flatMap((b) => b.data ?? []);
}

const norm = (s) => s.trim().toLowerCase();

/** S1: a product matches when its name contains the whole term, ignoring case and surrounding spaces. */
export function expectedNames(products, query) {
  return products.filter((p) => norm(p.name).includes(norm(query))).map((p) => p.name).sort();
}

/** TC01's checks E1–E3 for one observation; an empty list means the scenario holds. */
export function searchFailures({ caption, names }, query, expected) {
  const failures = [];
  if (caption !== `Searched for: ${query.trim()}`) failures.push(`E1 caption: expected "Searched for: ${query.trim()}", got ${JSON.stringify(caption)}`);
  const missing = expected.filter((n) => !names.includes(n));
  const extra = names.filter((n) => !expected.includes(n));
  if (missing.length) failures.push(`E2 missing: ${JSON.stringify(missing)}`);
  if (extra.length) failures.push(`E3 not matching "${query}": ${JSON.stringify(extra)}`);
  return failures;
}
