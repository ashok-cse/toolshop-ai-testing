// TC07/FR03: the listing card is the oracle, not the discovery API response.
export function priceCents(text) {
  const match = /^\$?\s*(\d+)\.(\d{2})$/.exec(text.trim());
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number(match[2]);
  return Number.isSafeInteger(cents) ? cents : null;
}

export function detailFailures({ listing, detail }) {
  if (!listing) return ['The listing baseline was not captured.'];
  if (!detail) return ['The product detail was not captured.'];
  const failures = [];
  if (!listing.route.startsWith('#/product/') || detail.route !== listing.route) {
    failures.push(`Product route: expected ${JSON.stringify(listing.route)}, got ${JSON.stringify(detail.route)}.`);
  }
  if (!listing.name || detail.name !== listing.name) {
    failures.push(`Product name: expected ${JSON.stringify(listing.name)}, got ${JSON.stringify(detail.name)}.`);
  }
  const listingPrice = priceCents(listing.price);
  const detailPrice = priceCents(detail.price);
  if (listingPrice === null || detailPrice === null || listingPrice !== detailPrice) {
    failures.push(`Product price: listing ${JSON.stringify(listing.price)}, detail ${JSON.stringify(detail.price)}.`);
  }
  return failures;
}
