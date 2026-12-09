# CMP02: Product search comparison

Owner: Dereck Boateng. Human result review: pending.

## Scope and traceability

CMP02 compares product search in Cypress and Selenium. Dereck confirmed ownership
of CMP02 during implementation. Both tools use the frozen CMP02 entry in
`fixtures/comparison-scenarios.json`, the same 1280 × 900 viewport, a new guest
browser session, and the same assertion function in `lib/search-comparison.mjs`.

The checkout does not contain PRD section 14.1 or the search test-case specification.
Consequently, `case` is CMP02 and `requirements` is empty: no TC or FR number is
invented. Add the official requirement and UI case links when that document is
available. Search expectations below are the explicit comparison contract and
still need peer review against the PRD.

This contribution contains the scripted comparison and its evidence. It does not
claim completion of an unprovided search module, an AI-agent search execution,
manual verification, or report sections.

## Scenario contract

| Field | Frozen value |
|---|---|
| Target | `https://with-bugs.practicesoftwaretesting.com/#/` |
| Search query | `Pliers` |
| Known matching product | `Combination Pliers` |
| Preconditions | Fresh guest session; initial listing contains the known product |
| Technique | Positive test; transition from catalog listing to filtered results |

1. Open the home route directly and wait for product cards.
2. Confirm the known matching product is in the initial catalog. If it is absent,
   record **Blocked**, since the frozen data precondition cannot be established.
3. Enter `Pliers` and click the actual submit button. Select both
   `type="submit"` and `data-test="search-submit"`: the reset button also carries
   the search-submit attribute on this demo build.
4. Wait for the visible `search_completed` container, then evaluate the following
   checks against one DOM snapshot, retrying assertions until the normal timeout.
5. Save a screenshot and a result record. Each framework closes its browser.

| Check | Expected result |
|---|---|
| Completion | The search-completed container exists |
| Caption | The displayed search term is exactly `Pliers` |
| Nonempty result | At least one product card is displayed |
| Known match | `Combination Pliers` is displayed |
| Filtering | Every displayed product name contains `Pliers`, ignoring case |

All checks must hold. The search response is not used as the expected result;
otherwise an API filtering bug could make both the result and oracle wrong in
the same way. The oracle checks every card on the displayed page. It does not
claim to verify all pages, result counts, sorting, reset, invalid queries or
case-insensitive query handling.

No responses are mocked, no automatic retries of failed cases are configured,
and the scenario only reads public guest catalog/search data. Missing catalog
data and recognized connection/session failures are Blocked; application
assertion failures remain Fail with an unreviewed cause.

## Run and inspect

Use the Node 24 version required by the README, install with `npm ci`, then run:

```sh
npm run typecheck
npm run test:unit
OPERATOR="Dereck Boateng" npm run test:cmp02:cypress
OPERATOR="Dereck Boateng" npm run test:cmp02:selenium
npm run report:summary
```

The normal `test:cypress` and `test:selenium` commands also include CMP02 alongside
CMP04. The CMP02-only commands leave the other owner's scenario out of the run.
Screenshots are saved under `evidence/{run-id}/CMP02/`, failures additionally save
`error.txt`, and JSONL records are appended under `results/runs/`. Both tools also
save `observed.json` with the caption and all product names, including cards below
the viewport, and use viewport screenshots for CMP02. Set `RETRY_OF`
to the original run ID for an explicitly requested repeat; preserve all attempts.

The recorder captures tool/browser metadata, operator, input data, expected and
actual results, duration, status and evidence links. Reviewer fields remain
empty until a person reviews the evidence. See `results/SUMMARY.md` for the
recorded attempts. A passing script does not approve the expectation or establish
equivalent coverage with an AI-agent run.

If the calling environment sets `ELECTRON_RUN_AS_NODE=1`, unset it for the Cypress
command; this flag makes the Cypress desktop executable start in Node mode and
reject its startup flags. On macOS, use:

```sh
env -u ELECTRON_RUN_AS_NODE OPERATOR="Dereck Boateng" npm run test:cmp02:cypress
```

The first local Cypress attempt stopped in this startup check before any spec
ran. Its Blocked diagnostic is retained, with null start/end times because those
times were not captured. The diagnostic run ID dates its capture. After removing
the flag for the command, CMP02 passed in Cypress as well as Selenium.

## Local validation

The shared-oracle tests cover a valid result, an unfiltered catalog containing
both matching and unrelated products, an empty result, a missing known product,
and stale completion/caption states. Browser execution results are recorded
separately so local harness checks cannot be mistaken for live site results.

## Recorded results: 9 December 2026

Local runtime: Node 24.24.0, Cypress 16.5.1, selenium-webdriver 4.54.0,
Chrome 158.0.8127.109, macOS 26.3. All automated verdicts await human review.

| Check | Result | Recorded run |
|---|---|---|
| Final CMP02 Cypress | Pass; 1280 × 900 screenshot and observed JSON | `2026-12-09T165334Z_cypress_cf304fe-dirty` |
| Final CMP02 Selenium | Pass; 1280 × 900 screenshot and observed JSON | `2026-12-09T164433Z_selenium_cf304fe-dirty` |
| Full Cypress suite | CMP02 and CMP04 both Pass | `2026-12-09T164436Z_cypress_cf304fe-dirty` |
| Full Selenium suite | CMP02 and CMP04 both Pass | `2026-12-09T164433Z_selenium_cf304fe-dirty` |
| Shared-oracle unit checks | 5 passed | `npm run test:unit` |
| TypeScript | Passed | `npm run typecheck` |

Both tools observed the caption `Pliers` and the same four product names:
Combination Pliers, Long Nose Pliers, Pliers, and Slip Joint Pliers. No application
failure was detected within this scenario's checks. The retained startup Blocked
attempt is an environment issue, not a search defect.

Earlier passing attempts remain in the summary, including a Cypress full-page
screenshot, a later clipped viewport screenshot, and a scrolled viewport capture.
The final Cypress run uses a larger headless browser window to capture 1280 × 900.
Its image shows the product-result region following interaction; `observed.json`
preserves the caption and complete product list independently of screenshot scroll.
Run IDs ending in `cf304fe-dirty` identify the base commit and the uncommitted
implementation present during validation. This is a functional comparison, not a
performance benchmark: the frameworks account for setup and hooks differently.
