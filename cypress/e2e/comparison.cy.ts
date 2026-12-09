// CMP01 (Karthik), CMP03 (Krishna), CMP04 (Ashok). CMP02 is added here by its owner. Scenario definitions are frozen in fixtures/comparison-scenarios.json.
// Runs against the real service; nothing is mocked.
interface Product { id: number; name: string; price: number; stock: number; is_rental: number }

const card = 'a[data-test^="product-"]';

describe('Tool comparison', () => {
  let product: Product;

  before(() => {
    cy.request({ url: `${Cypress.expose('api')}/products`, failOnStatusCode: false }).then(({ status, body }) => {
      if (status !== 200) throw new Error(`BLOCKED: catalog returned ${status}`);
      const found = body.data?.find((p: Product) => p.stock > 0 && !p.is_rental);
      if (!found) throw new Error('BLOCKED: no in-stock product on page 1');
      product = found;
      cy.task('testData', { CMP04: { id: found.id, name: found.name, price: found.price } });
    });
  });

  beforeEach(() => {
    cy.visit('/#/');
    cy.get(card).should('have.length.greaterThan', 0);
  });

  it('CMP01 search for a product by its exact name', () => {
    cy.task('testData', { CMP01: { id: product.id, name: product.name } });
    cy.get('[data-test="search-query"]').clear().type(product.name);
    cy.get('button[type="submit"][data-test="search-submit"]').click();
    cy.get('[data-test="search-caption"]').invoke('text').then((t) => expect(t.trim()).to.equal(`Searched for: ${product.name}`));
    cy.get('[data-test="search_completed"] [data-test="product-name"]')
      .should(($n) => expect([...$n].map((e) => e.innerText.trim())).to.include(product.name));
    cy.screenshot('CMP01');
  });

  it('CMP04 add one product to the cart', () => {
    cy.get(`[data-test="product-${product.id}"]`).click();
    cy.get('[data-test="unit-price"]').should('be.visible');
    cy.get('[data-test="add-to-cart"]').click();
    cy.get('[data-test="nav-cart"]').click();
    cy.get('[data-test="product-title"]').should('have.length', 1).and('have.text', product.name);
    cy.get('[data-test="product-quantity"]').should('have.value', '1');
    cy.screenshot('CMP04');
  });
});

describe('Tool comparison: sorting', () => {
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
