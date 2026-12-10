# CMP02: Listing/detail agreement (TC07 / FR03)

Owner: Dereck Boateng. Human result review: pending.

## Scope and traceability

CMP02 reuses **TC07 / FR03**: open a product from the listing and check that its
name and price on the detail page match the card. Ownership and the shared script
locations follow [team-responsibilities.md](team-responsibilities.md).
The frozen scenario is in `fixtures/comparison-scenarios.json` with
`"case": "TC07"` and `"requirements": ["FR03"]`.

FR03 was supplied in the CMP02 task feedback. The checked-in team table confirms
CMP02 → TC07, but does not contain the source PRD requirement definitions; this
document does not claim independent verification of the full PRD mapping.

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
including CMP01, CMP03 and CMP04**. This gives the Cypress runner enough room for the configured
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
`--expose comparisonCase=CMP02`; it does not register CMP01/CMP03/CMP04 or create skipped
results for them. Normal `test:cypress` and `test:selenium` commands run all four cases.
The CMP02-only Selenium command filters by the test name as before.

If the calling environment sets `ELECTRON_RUN_AS_NODE=1`, unset it for Cypress:

```sh
env -u ELECTRON_RUN_AS_NODE OPERATOR="Dereck Boateng" npm run test:cmp02:cypress
```

Records are appended under `results/runs/`; screenshots and observed JSON are
saved under `evidence/{run-id}/CMP02/`. Regenerate `results/SUMMARY.md` from those
records. Reviewer fields remain empty until human review. Timing conventions
differ between frameworks, so these runs are not a performance benchmark.

## Historical search runs

The initial CMP02 branch mistakenly tested search. Its original artifacts and
records are retained without relabeling: they describe search, have no FR03
requirement link, and **do not establish TC07 coverage**. New TC07 records carry
`requirement_ids: ["FR03"]`, the corrected expected result and `Reuses TC07` notes.

Kartik's CMP01 now uses the stricter shared `lib/search-oracle.mjs` and its seven
unit checks from main. The earlier CMP02 search prototype and five duplicate
checks have been removed from the current source; their history and recorded
evidence remain intact. CMP02 uses only the detail-agreement oracle.

## Validation

The corrected detail oracle has six unit cases: matching values with different
currency formatting; a changed name; a one-cent price difference; equal malformed
prices; missing baseline/detail/name; and the wrong product route. Main's seven
search-oracle cases remain separate. TypeScript and all thirteen unit checks
pass. Automated verdicts await human review.

## Corrected live results: 9 December 2026

Validated implementation commit: `abc4f1d`, rebased onto main `57589bb`.
Environment: Node 24.24.0, Cypress 16.5.1, selenium-webdriver 4.54.0,
Chrome 158.0.8127.109, macOS 26.3.

| Suite | CMP02 / TC07 / FR03 | CMP04 regression | Run |
|---|---|---|---|
| Cypress | Pass | Pass | `2026-12-09T173738Z_cypress_abc4f1d` |
| Selenium | Pass | Pass | `2026-12-09T173735Z_selenium_abc4f1d` |

Both observed the selected card at `#/product/1`, named `Combination Pliers`,
priced `$14.15`; the detail route and name matched and the detail price was
`14.15`, equal to the card to the cent. Each CMP02 run saves the listing and
detail screenshots plus observed JSON. Cypress's CMP02 test data retains the
card baseline and CMP04's separate record retains its own discovery data with
no CMP02 observation attached.

No application disagreement was detected by these checks. These are fresh TC07
results, not relabeled search runs. See the generated `results/SUMMARY.md` for
all attempts, including main's existing records and the earlier search attempts.

## Validation after pulling the newer main

The next pull brought in main `1438621`, including CMP03 and the updated shared
recorders. The implementation was rebased again as `8674050`. CMP03's Cypress
assertions, Selenium assertions/discovery and frozen fixture were checked against
main and preserved exactly. Cypress now uses main's keyed `testData` task contract;
Selenium retains main's per-scenario discovery callback and passes the data to
each body before the optional CMP02 observation/capture callbacks.

| Suite | CMP02 / TC07 / FR03 | CMP03 | CMP04 | Run |
|---|---|---|---|---|
| Cypress | Pass | Fail | Pass | `2026-12-09T175005Z_cypress_8674050-dirty` |
| Selenium | Pass | Fail | Pass | `2026-12-09T175002Z_selenium_8674050-dirty` |

CMP02 again matched the selected card's name and price to the detail page.
CMP03 reproduced the descending-price result already retained in main's sorting
attempts: choosing “Price (Low - High)” produced 125.23 through 46.50 on page 1.
The real failed verdicts and screenshots are retained for review; the combined
suite exits with a failure because CMP03 fails. CMP02 and CMP04 each pass.

TypeScript and all eleven unit checks pass after integration. These run IDs have
the `-dirty` suffix because the restored evidence documentation was pending
commit during validation. All earlier evidence, including the first corrected
TC07 runs, was restored after the rebase and remains in the generated summary.

## Current-main integration for peer review

Implementation `0004e28` includes main `c6914f0`. All four comparison cases are
registered in the shared Cypress and Selenium files. CMP01 and CMP03 retain
main's strict search and catalogue-based sorting logic and frozen contracts.
The obsolete CMP02 search prototype is absent from the current source.

| Framework | CMP01 | CMP02 | CMP03 | CMP04 | Run |
|---|---|---|---|---|---|
| Cypress | Fail | Pass | Fail | Pass | `2026-12-09T184534Z_cypress_0004e28` |
| Selenium | Fail | Pass | Fail | Pass | `2026-12-09T184534Z_selenium_0004e28` |

CMP02 again observes Combination Pliers at $14.15 on its card and detail page,
with matching routes and names. Each run includes listing/detail screenshots
and `observed.json`. The other cases retain their own test data and have no
CMP02 observation attached. CMP01 reports the existing five extra hammers for
Thor Hammer; CMP03 reports the existing descending order for Low–High. Both full
suite commands therefore exit nonzero, while CMP02 and CMP04 each pass.

TypeScript and all thirteen oracle unit checks pass. The generated summary
preserves all earlier attempts and reports no broken evidence links. The fresh
runs are tied to the clean implementation commit above. Reviewer fields remain
pending; this PR requests peer review rather than marking the evidence reviewed.

The follow-up [report section](../report/sections/dereck.md) documents CMP02 and
API methods/results, strategy, risks and P04 author analysis. API01–API12 now
have a read-only scripted implementation and recorded evidence awaiting review.
The contribution row and presentation are drafted. PRD alignment, independent
result review, MV02 and the required setup browser check remain open.
