// CMP01 (Karthik), CMP03 (Krishna), CMP04 (Ashok). CMP02 is added here by its owner. Scenario definitions are frozen in fixtures/comparison-scenarios.json.
// Runs against the real service; nothing is mocked.
import { expectedNames, searchFailures } from '../../lib/search-oracle.mjs';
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
    cy.readFile('fixtures/comparison-scenarios.json').then((scenarios) => {
      const query: string = scenarios.CMP01.test_data.query;
      const pages: { last_page?: number; data?: { name: string }[] }[] = [];
      const getPage = (p: number): void => {
        cy.request({ url: `${Cypress.expose('api')}/products?page=${p}`, failOnStatusCode: false }).then(({ status, body }) => {
          if (status !== 200) throw new Error(`BLOCKED: catalog page ${p} returned ${status}`);
          pages.push(body);
          if (p < (body.last_page ?? 1)) getPage(p + 1);
        });
      };
      getPage(1);
      cy.then(() => {
        const expected = expectedNames(pages.flatMap((b) => b.data ?? []), query);
        if (!expected.length) throw new Error(`BLOCKED: no catalog product matches "${query}"`);
        cy.task('testData', { CMP01: { query, expected } });
        cy.get('[data-test="search-query"]').clear().type(query);
        cy.get('button[type="submit"][data-test="search-submit"]').click();
        cy.get('[data-test="search_completed"]').should('exist');
        // One DOM read per attempt; retries until the results hold or times out with the last observation.
        cy.get('body').should(($b) => {
          const caption = $b.find('[data-test="search-caption"]').text().trim();
          const names = $b.find('[data-test="search_completed"] [data-test="product-name"]').toArray().map((e) => e.innerText.trim());
          expect(searchFailures({ caption, names }, query, expected), JSON.stringify({ caption, names })).to.deep.equal([]);
        });
        cy.screenshot('CMP01');
      });
    });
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

  // Oracle: the cheapest product of the whole catalogue (every page of GET /products), not the
  // API's own price sort, which is what the page under test uses (review 2.1 / 4.2).
  before(() => {
    const api = Cypress.expose('api');
    const products: Product[] = [];
    const page = (n: number): Cypress.Chainable<number> =>
      cy.request({ url: `${api}/products?page=${n}`, failOnStatusCode: false }).then(({ status, body }) => {
        if (status !== 200) throw new Error(`BLOCKED: catalog page ${n} returned ${status}`);
        products.push(...(body.data ?? []));
        return body.last_page as number;
      });
    page(1).then((last) => {
      for (let n = 2; n <= last; n++) page(n);
    }).then(() => {
      if (!products.length) throw new Error('BLOCKED: catalog is empty');
      const min = Math.min(...products.map((p) => p.price));
      const at = products.filter((p) => p.price === min);
      // A tie at the minimum would make "first product" ambiguous; there is none on 9 Dec 2026 (review 4.3).
      if (at.length > 1) throw new Error(`BLOCKED: ${at.length} products share the lowest price ${min}`);
      cheapest = { id: at[0].id, name: at[0].name, price: at[0].price };
      cy.task('testData', { CMP03: { catalogue_cheapest: cheapest } });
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
