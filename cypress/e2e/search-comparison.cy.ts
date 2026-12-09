// CMP02 (Dereck). Same fixture, viewport and oracle as the Selenium scenario.
import { searchFailures } from '../../lib/search-comparison.mjs';
import scenarios from '../../fixtures/comparison-scenarios.json';

const data = scenarios.CMP02.test_data;
const card = 'a[data-test^="product-"]';
const namesSelector = `${card} [data-test="product-name"]`;

describe('Product search comparison', () => {
  beforeEach(() => {
    cy.task('testData', data);
    cy.visit('/#/');
    cy.get('body').should(($body) => {
      if (!$body.find(namesSelector).length) throw new Error('BLOCKED: initial catalog has no product cards');
    });
    cy.get(namesSelector).then(($names) => {
      const names = [...$names].map((el) => el.innerText.trim());
      if (!names.includes(data.expected_product)) {
        throw new Error(`BLOCKED: baseline catalog does not contain ${data.expected_product}`);
      }
    });
  });

  afterEach(() => {
    // Keep the observed names even when an assertion fails; screenshots may not
    // show cards below the viewport.
    cy.document().then((doc) => cy.task('observation', {
      case_id: 'CMP02',
      actual: {
        completed: !!doc.querySelector('[data-test="search_completed"]'),
        term: doc.querySelector('[data-test="search-term"]')?.textContent?.trim() ?? '',
        names: [...doc.querySelectorAll<HTMLElement>(namesSelector)].map((el) => el.innerText.trim()),
      },
    }));
  });

  it('CMP02 search for products by name', () => {
    cy.get('[data-test="search-query"]').clear().type(data.query);
    // The reset button also advertises search-submit: select the real submit.
    cy.get('button[type="submit"][data-test="search-submit"]').click();
    cy.get('[data-test="search_completed"]').should('be.visible');
    cy.get('body').should(($body) => {
      const actual = {
        completed: $body.find('[data-test="search_completed"]').length > 0,
        term: $body.find('[data-test="search-term"]').text().trim(),
        names: $body.find(namesSelector).toArray().map((el) => el.innerText.trim()),
      };
      expect(searchFailures(actual, data), JSON.stringify(actual)).to.deep.equal([]);
    });
    // Release input focus before requesting a scroll reset for the screenshot.
    cy.focused().blur();
    cy.scrollTo('top');
    cy.screenshot('CMP02', { capture: 'viewport' });
  });
});
