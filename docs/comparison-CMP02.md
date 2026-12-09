# CMP02: Listing/detail agreement (TC07 / FR03)

Owner: Dereck Boateng. Human result review: pending.

## Scope and traceability

CMP02 reuses **TC07 / FR03**: open a product from the listing and check that its
name and price on the detail page match the card. Ownership and the shared script
locations follow [team-responsibilities.md](team-responsibilities.md).
The frozen scenario is in `fixtures/comparison-scenarios.json` with
`"case": "TC07"` and `"requirements": ["FR03"]`.

The Cypress case lives in `cypress/e2e/comparison.cy.ts`; the Selenium case lives in
`selenium/comparison.test.mjs`. Both use `lib/detail-comparison.mjs`, an isolated
guest browser, the same discovery rule, and a 1280 × 900 app viewport.

## Scenario contract

1. Discover the first in-stock, non-rental product on API catalog page 1 using the
   existing shared data rule. This selects the product ID only: the API name and
   price are **not** the assertion oracle.
2. Locate its card in the initial listing. Capture the displayed name, current
   selling price and linked product route before navigating. Save a listing
   screenshot and record the captured baseline as test data.
3. Click that card. Wait for the detail name and unit-price controls to be visible.
4. Capture the detail route, displayed name and current selling price. Require
   the route to match the card's link, the name to match exactly after trimming,
   and both prices to parse and agree to the cent.
5. Save the detail screenshot, observed JSON and result record, then close the
   browser. Failed assertions remain failed; people review their cause.

If a card displays a discount, compare its visible discounted selling price to
its visible detail offer price. Otherwise compare card `product-price` with
detail `unit-price`. Accept dollar-prefixed and unprefixed two-decimal amounts;
reject missing, malformed, negative or unsafe values rather than accidentally
passing equal error strings. Currency conversion is outside this scenario.

Catalog-discovery failures are Blocked. Name, price and navigation disagreements
are Fail. No responses are mocked and no case retries are configured.

## Recording and shared Chrome configuration

`observed.json` contains the captured `listing` and `detail` objects. Cypress
stores test data per case so CMP04 cannot overwrite CMP02's listing baseline when
both tests run in the same spec. Its observations-map entry is deleted immediately
after the corresponding result is successfully recorded; the per-case test-data
entry is deleted at the same point. Failure evidence remains on disk.

The Chrome launch hook in `cypress.config.ts` applies `--window-size=1600,1200`
and `--force-device-scale-factor=1` to **all headless Chrome comparison runs,
including CMP04**. This gives the Cypress runner enough room for the configured
1280 × 900 app viewport. It is not a CMP02-only browser option. Selenium retains
its explicit viewport override. Screenshots may show different scroll positions;
the recorded JSON contains the exact values used by the shared oracle.

## Run and inspect

Use the Node 24 version required by the README and install with `npm ci`:

```sh
npm run typecheck
npm run test:unit
OPERATOR="Dereck Boateng" npm run test:cmp02:cypress
OPERATOR="Dereck Boateng" npm run test:cmp02:selenium
npm run report:summary
```

The Cypress-only command selects CMP02 from the shared comparison file with
`--expose comparisonCase=CMP02`; it does not register CMP04 or create a skipped
CMP04 result. Normal `test:cypress` and `test:selenium` commands run both cases.
The CMP02-only Selenium command filters by the test name as before.

If the calling environment sets `ELECTRON_RUN_AS_NODE=1`, unset it for Cypress:

```sh
env -u ELECTRON_RUN_AS_NODE OPERATOR="Dereck Boateng" npm run test:cmp02:cypress
```

Records are appended under `results/runs/`; screenshots and observed JSON are
saved under `evidence/{run-id}/CMP02/`. Regenerate `results/SUMMARY.md` from those
records. Reviewer fields remain empty until human review. Timing conventions
differ between frameworks, so these runs are not a performance benchmark.

## Historical search runs and handoff for Kartik

The initial CMP02 branch mistakenly tested search. Its original artifacts and
records are retained without relabeling: they describe search, have no FR03
requirement link, and **do not establish TC07 coverage**. New TC07 records carry
`requirement_ids: ["FR03"]`, the corrected expected result and `Reuses TC07` notes.

Kartik: you are welcome to reuse or adapt `lib/search-comparison.mjs` and its five
checks in `tests/search-comparison.test.mjs` for CMP01 / TC01 exact-name search.
Those unit examples now use their own sample data rather than the CMP02 fixture.
The helper checks completion, the caption, nonempty results, a known matching
product and unrelated names. Adapt it to TC01's exact-name oracle and register
your scenario under CMP01; it is no longer used by either CMP02 browser case.
This note is an offer of reusable code, not a claim that CMP01 is implemented.

## Validation

The corrected detail oracle has six unit cases: matching values with different
currency formatting; a changed name; a one-cent price difference; equal malformed
prices; missing baseline/detail/name; and the wrong product route. The five
retained search-oracle cases remain separate. TypeScript and all eleven unit
checks pass. Corrected live results will be recorded separately from this harness
validation, with automated verdicts awaiting human review.
