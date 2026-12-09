// Both browser frameworks use this oracle; the search API is never the oracle.
export function searchFailures(actual, data) {
  const failures = [];
  if (!actual.completed) failures.push('Search did not reach its completed state.');
  if (actual.term !== data.query) failures.push(`Search caption: expected ${JSON.stringify(data.query)}, got ${JSON.stringify(actual.term)}.`);
  if (!actual.names.length) failures.push('The known matching query returned no product cards.');
  if (!actual.names.includes(data.expected_product)) failures.push(`Missing expected product: ${data.expected_product}.`);
  const unrelated = actual.names.filter((name) => !name.toLowerCase().includes(data.query.toLowerCase()));
  if (unrelated.length) failures.push(`Unrelated product names: ${JSON.stringify(unrelated)}.`);
  return failures;
}
