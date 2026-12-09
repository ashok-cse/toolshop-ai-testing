// CMP01 (Karthik), CMP02 (Dereck), CMP03 (Krishna), CMP04 (Ashok). Same frozen scenarios as Cypress.
// Explicit waits only; every session is closed in a finally block.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { Builder, By, until } from 'selenium-webdriver';
import { Options } from 'selenium-webdriver/chrome.js';
import { evidenceDir, newRunId, relative, verdict, writeRecord } from '../lib/recorder.mjs';
import { resolveTargets } from '../lib/targets.mjs';
import { catalog, expectedNames, searchFailures } from '../lib/search-oracle.mjs';
import { detailFailures } from '../lib/detail-comparison.mjs';

const { ui, api } = resolveTargets();
const scenarios = JSON.parse(readFileSync('fixtures/comparison-scenarios.json', 'utf8'));
const { version } = JSON.parse(readFileSync('node_modules/selenium-webdriver/package.json', 'utf8'));
const runId = newRunId('selenium');
const WAIT = 15_000;
const CARD = 'a[data-test^="product-"]';
const css = (s) => By.css(s);

// Test data is discovered inside each scenario, so a catalog problem is recorded as Blocked.
let discovery;
function discoverProduct() {
  discovery ??= (async () => {
    try {
      const res = await fetch(`${api}/products`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`catalog returned ${res.status}`);
      const found = (await res.json()).data?.find((p) => p.stock > 0 && !p.is_rental);
      if (!found) throw new Error('no in-stock product on page 1');
      return found;
    } catch (e) {
      throw new Error(`BLOCKED: test data discovery failed: ${e.message}`);
    }
  })();
  return discovery;
}
let product;

// Read all texts in one script call so a re-render cannot leave stale elements half way through.
const texts = (d, sel) => d.executeScript('return [...document.querySelectorAll(arguments[0])].map(e => e.innerText.trim())', sel);
const visible = async (d, sel) => {
  const el = await d.wait(until.elementLocated(css(sel)), WAIT, `not found: ${sel}`);
  return d.wait(until.elementIsVisible(el), WAIT, `not visible: ${sel}`);
};
/** Retry assertions until they hold; on timeout rethrow the last real assertion error. */
async function eventually(d, check) {
  let last;
  await d.wait(async () => {
    try { await check(); return true; } catch (e) { last = e; return false; }
  }, WAIT).catch((e) => { throw last ?? e; });
}

// `discover` returns this scenario's test data; a failure there is recorded as Blocked.
function scenario(id, title, body, discover = async () => { product = await discoverProduct(); return { id: product.id, name: product.name, price: product.price }; }) {
  test(`${id} ${title}`, { timeout: 120_000 }, async () => {
    const dir = evidenceDir(runId, id);
    const evidence = [];
    const save = (name, content, enc) => { const f = path.join(dir, name); writeFileSync(f, content, enc); evidence.push(relative(f)); };
    let driver, error, observation, data = null, started = new Date(), browser = 'chrome';
    product = undefined;
    try {
      data = await discover();
      const { width, height } = scenarios.viewport;
      driver = await new Builder().forBrowser('chrome').setChromeOptions(new Options().addArguments('--headless=new', `--window-size=${width},${height}`)).build();
      browser = `chrome ${(await driver.getCapabilities()).getBrowserVersion()}`;
      // Headless window size includes browser chrome, so fix the viewport itself.
      await driver.sendDevToolsCommand('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      started = new Date(); // browser start-up is set-up, not scenario time
      await driver.get(`${ui}/#/`);
      await visible(driver, CARD);
      await body(driver, data, (actual) => { observation = actual; }, async (name) => {
        save(name, await driver.takeScreenshot(), 'base64');
      });
    } catch (e) {
      error = e;
      throw e;
    } finally {
      const ended = new Date();
      try {
        if (observation) save('observed.json', JSON.stringify(observation, null, 2) + '\n');
        if (driver) save(`${id}.png`, await driver.takeScreenshot(), 'base64');
        if (error) save('error.txt', `${driver ? await driver.getCurrentUrl() : 'no session'}\n${error.stack}\n`);
      } catch (e) {
        evidence.push(`(capture failed: ${e.message})`);
      }
      await driver?.quit().catch(() => {});
      const s = scenarios[id];
      writeRecord({
        run_id: runId, case_id: id, requirement_ids: s.requirements, testing_area: 'Functional UI (comparison)', execution_mode: 'scripted',
        tool: `selenium-webdriver ${version} / ${browser}`, target: ui, started_at: started.toISOString(), ended_at: ended.toISOString(), duration_ms: ended - started,
        test_data: id === 'CMP02' ? { id: data?.id ?? null, listing: observation?.listing ?? null } : data, expected_result: s.expected,
        actual_result: error ? String(error.message).slice(0, 1500) : observation ? JSON.stringify(observation) : 'All assertions held.',
        status: verdict(!error, error ? String(error) : ''), evidence_paths: evidence, notes: `Reuses ${s.case}.`,
      });
    }
  });
}

scenario('CMP02', 'product detail agrees with its listing card', async (d, _data, observe, capture) => {
  const selector = `[data-test="product-${product.id}"]`;
  await visible(d, selector).catch((error) => {
    throw new Error(`BLOCKED: selected product is not in the listing: ${error.message}`);
  });
  const listing = await d.executeScript(`
    const card = document.querySelector(arguments[0]);
    const discount = card.querySelector('[data-test="product-discount-price"]');
    const price = discount?.getClientRects().length ? discount : card.querySelector('[data-test="product-price"]');
    card.scrollIntoView();
    return {
      route: new URL(card.getAttribute('href'), location.href).hash,
      name: card.querySelector('[data-test="product-name"]')?.innerText.trim() ?? '',
      price: price?.innerText.trim() ?? ''
    };`, selector);
  observe({ listing, detail: null });
  await capture('CMP02-listing.png');
  await (await visible(d, selector)).click();
  await visible(d, '[data-test="unit-price"]');
  await visible(d, '[data-test="product-name"]');
  await eventually(d, async () => {
    const detail = await d.executeScript(`
      const offer = document.querySelector('[data-test="offer-price"]');
      const price = offer?.getClientRects().length ? offer : document.querySelector('[data-test="unit-price"]');
      return {
        route: location.hash,
        name: document.querySelector('[data-test="product-name"]')?.innerText.trim() ?? '',
        price: price?.innerText.trim() ?? ''
      };`);
    const actual = { listing, detail };
    observe(actual);
    assert.deepEqual(detailFailures(actual), [], JSON.stringify(actual));
  });
});

scenario('CMP01', 'search for a product by its exact name', async (d, { query, expected }) => {
  const field = await visible(d, '[data-test="search-query"]');
  await field.clear();
  await field.sendKeys(query);
  await (await visible(d, 'button[type="submit"][data-test="search-submit"]')).click();
  await visible(d, '[data-test="search_completed"]');
  await eventually(d, async () => {
    // One script call per attempt, so caption and names come from the same render.
    const seen = await d.executeScript(`return {
      caption: document.querySelector('[data-test="search-caption"]')?.innerText.trim() ?? '',
      names: [...document.querySelectorAll('[data-test="search_completed"] [data-test="product-name"]')].map((e) => e.innerText.trim())
    }`);
    assert.deepEqual(searchFailures(seen, query, expected), [], JSON.stringify(seen));
  });
}, async () => {
  const { query } = scenarios.CMP01.test_data;
  try {
    const products = await catalog(async (p) => {
      const res = await fetch(`${api}/products?page=${p}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`catalog page ${p} returned ${res.status}`);
      return res.json();
    });
    const expected = expectedNames(products, query);
    if (!expected.length) throw new Error(`no catalog product matches "${query}"`);
    return { query, expected };
  } catch (e) {
    throw new Error(`BLOCKED: test data discovery failed: ${e.message}`);
  }
});

scenario('CMP04', 'add one product to the cart', async (d) => {
  await (await visible(d, `[data-test="product-${product.id}"]`)).click();
  await visible(d, '[data-test="unit-price"]');
  await (await visible(d, '[data-test="add-to-cart"]')).click();
  await (await visible(d, '[data-test="nav-cart"]')).click();
  await eventually(d, async () => {
    assert.deepEqual(await texts(d, '[data-test="product-title"]'), [product.name]);
    assert.equal(await d.findElement(css('[data-test="product-quantity"]')).getAttribute('value'), '1');
  });
});

scenario('CMP03', 'sort by price, low to high', async (d, data) => {
  assert.ok((await texts(d, CARD)).length > 1, 'fewer than two products listed');
  // Choose by visible label, as a user would.
  await visible(d, '[data-test="sort"]');
  const option = await d.findElement(By.xpath('//select[@data-test="sort"]/option[normalize-space()="Price (Low - High)"]'));
  await option.click();
  await eventually(d, async () => {
    const prices = (await texts(d, `${CARD} [data-test="product-price"]`)).map((t) => Number(t.replace(/[^0-9.]/g, '')));
    assert.deepEqual(prices, [...prices].sort((a, b) => a - b), 'page 1 prices in display order');
    assert.equal((await texts(d, `${CARD} [data-test="product-name"]`))[0], data.catalogue_cheapest.name, 'first product');
  });
}, async () => {
  try {
    // Oracle: the cheapest product of the whole catalogue, not the API's own price sort (review 2.1 / 4.2).
    const get = async (n) => {
      const res = await fetch(`${api}/products?page=${n}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`catalog page ${n} returned ${res.status}`);
      return res.json();
    };
    const first = await get(1);
    const products = [...(first.data ?? [])];
    for (let n = 2; n <= first.last_page; n++) products.push(...(await get(n)).data);
    if (!products.length) throw new Error('catalog is empty');
    const min = Math.min(...products.map((p) => p.price));
    const at = products.filter((p) => p.price === min);
    // A tie at the minimum would make "first product" ambiguous; there is none on 9 Dec 2026 (review 4.3).
    if (at.length > 1) throw new Error(`${at.length} products share the lowest price ${min}`);
    return { catalogue_cheapest: { id: at[0].id, name: at[0].name, price: at[0].price } };
  } catch (e) {
    throw new Error(`BLOCKED: test data discovery failed: ${e.message}`);
  }
});
