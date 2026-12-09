// CMP02 (Dereck), CMP03 (Krishna), CMP04 (Ashok). Frozen scenarios: fixtures/comparison-scenarios.json.
// Runs against the real service; nothing is mocked.
import { detailFailures } from '../../lib/detail-comparison.mjs';

interface Product { id: number; name: string; price: number; stock: number; is_rental: number }
interface DisplayedProduct { name: string; price: string; route: string }

function readDetail(doc: Document): DisplayedProduct {
  const offer = doc.querySelector<HTMLElement>('[data-test="offer-price"]');
  const price = offer?.getClientRects().length ? offer : doc.querySelector<HTMLElement>('[data-test="unit-price"]');
  return {
    route: doc.location.hash,
    name: doc.querySelector<HTMLElement>('[data-test="product-name"]')?.innerText.trim() ?? '',
    price: price?.innerText.trim() ?? '',
  };
}

const card = 'a[data-test^="product-"]';
const selectedCase = Cypress.expose('comparisonCase');
if (selectedCase && !['CMP02', 'CMP03', 'CMP04'].includes(selectedCase)) {
  throw new Error(`Unknown implemented comparison case: ${selectedCase}`);
}

describe('Tool comparison', () => {
  let product: Product;
  let listing: DisplayedProduct | null = null;

  before(() => {
    cy.request({ url: `${Cypress.expose('api')}/products`, failOnStatusCode: false }).then(({ status, body }) => {
      if (status !== 200) throw new Error(`BLOCKED: catalog returned ${status}`);
      const found = body.data?.find((p: Product) => p.stock > 0 && !p.is_rental);
      if (!found) throw new Error('BLOCKED: no in-stock product on page 1');
      product = found;
    });
  });

  beforeEach(function () {
    listing = null;
    const id = this.currentTest!.title.split(' ')[0];
    cy.task('testData', { [id]: { id: product.id, name: product.name, price: product.price } });
    cy.visit('/#/');
    cy.get(card).should('have.length.greaterThan', 0);
  });

  afterEach(function () {
    if (!this.currentTest!.title.startsWith('CMP02 ')) return;
    cy.document().then((doc) => {
      return cy.task('observation', {
        case_id: 'CMP02',
        actual: { listing, detail: readDetail(doc) },
      });
    });
  });

  if (!selectedCase || selectedCase === 'CMP02') it('CMP02 product detail agrees with its listing card', () => {
    const selector = `[data-test="product-${product.id}"]`;
    cy.get(selector).scrollIntoView().then(($card) => {
      const discount = $card.find('[data-test="product-discount-price"]:visible');
      listing = {
        name: $card.find('[data-test="product-name"]').text().trim(),
        price: (discount.length ? discount : $card.find('[data-test="product-price"]')).text().trim(),
        route: new URL($card[0].getAttribute('href')!, $card[0].ownerDocument.location.href).hash,
      };
      cy.task('testData', { CMP02: { id: product.id, listing } });
    });
    cy.screenshot('CMP02-listing', { capture: 'viewport' });
    cy.get(selector).click();
    cy.get('[data-test="unit-price"]').should('be.visible');
    cy.get('[data-test="product-name"]').should('be.visible');
    cy.document().should((doc) => {
      const actual = { listing, detail: readDetail(doc) };
      expect(detailFailures(actual), JSON.stringify(actual)).to.deep.equal([]);
    });
    cy.screenshot('CMP02-detail', { capture: 'viewport' });
  });

  if (!selectedCase || selectedCase === 'CMP04') it('CMP04 add one product to the cart', () => {
    cy.get(`[data-test="product-${product.id}"]`).click();
    cy.get('[data-test="unit-price"]').should('be.visible');
    cy.get('[data-test="add-to-cart"]').click();
    cy.get('[data-test="nav-cart"]').click();
    cy.get('[data-test="product-title"]').should('have.length', 1).and('have.text', product.name);
    cy.get('[data-test="product-quantity"]').should('have.value', '1');
    cy.screenshot('CMP04');
  });
});

if (!selectedCase || selectedCase === 'CMP03') describe('Tool comparison: sorting', () => {
  let cheapest: { id: number; name: string; price: number };

  before(() => {
    cy.request({ url: `${Cypress.expose('api')}/products?sort=price,asc`, failOnStatusCode: false }).then(({ status, body }) => {
      if (status !== 200) throw new Error(`BLOCKED: sorted catalog returned ${status}`);
      const first = body.data?.[0];
      if (!first) throw new Error('BLOCKED: sorted catalog is empty');
      cheapest = { id: first.id, name: first.name, price: first.price };
      cy.task('testData', { CMP03: { api_first: cheapest } });
    });
  });

  it('CMP03 sort by price, low to high', () => {
    cy.visit('/#/');
    cy.get(card).should('have.length.greaterThan', 1);
    // Choose by visible label, as a user would.
    cy.get('[data-test="sort"]').select('Price (Low - High)');
    // Retries until the listing has re-rendered in ascending order, or times out with the last order seen.
    cy.get(`${card} [data-test="product-price"]`).should(($p) => {
      const prices = [...$p].map((e) => Number(e.innerText.replace(/[^0-9.]/g, '')));
      const sorted = [...prices].sort((a, b) => a - b);
      expect(prices, 'page 1 prices in display order').to.deep.equal(sorted);
    });
    cy.get(`${card} [data-test="product-name"]`).first().should(($n) => {
      expect($n.text().trim(), 'first product').to.equal(cheapest.name);
    });
    cy.screenshot('CMP03');
  });
});
