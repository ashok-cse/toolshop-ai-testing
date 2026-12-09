// CMP04 (Ashok). CMP01-CMP03 are added here by their owners. Scenario definitions are frozen in fixtures/comparison-scenarios.json.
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
      cy.task('testData', { id: found.id, name: found.name, price: found.price });
    });
  });

  beforeEach(() => {
    cy.visit('/#/');
    cy.get(card).should('have.length.greaterThan', 0);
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
