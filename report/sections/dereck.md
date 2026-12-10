# Dereck: method, strategy, CMP02 and risks

**Draft, 9 December 2026. Prepared with AI assistance; this API follow-up awaits peer review.**
This section reports work present in the repository. CMP02 is implemented and
merged in PR #37. API01–API12 now have a read-only scripted implementation and
two recorded attempts. Their PRD alignment and independent result review remain
open. The required setup/MCP browser check is blocked; MV02 is prepared but not
performed. This draft claims no manual results.

## A. Method and test strategy

The system under test is the guest Toolshop demo at
`https://with-bugs.practicesoftwaretesting.com`; API discovery uses
`https://api-with-bugs.practicesoftwaretesting.com`. The existing host guard
rejects other targets. The current comparison uses public catalog data and
ordinary guest browser actions. It stops before sign-in, checkout or payment.

The oracle is defined before execution. For listing/detail consistency, the
listing card supplies the expected name and current selling price. The API
selects the product ID using the shared rule (first in-stock, non-rental product
on page 1); its name/price fields are not substituted for the observed card.
That distinction prevents an API/UI agreement from hiding a mismatch with what
the user saw before navigating.

Record the selected data, expected result, observations and evidence per attempt.
Preserve failed and blocked attempts. Treat result review as a separate activity:
automated output is evidence for review, not a human verdict. The review-record
tool keeps decisions separate from append-only execution records and distinguishes
AI-assisted checks from human review.

The API suite establishes status, schema, pagination and cross-endpoint
expectations in a frozen consumer profile before execution. Published API schema
properties are kept separate from proposed required fields and local semantic
assumptions. The course PRD mapping remains pending. These Node fetch runs are a
scripted API baseline, separate from the UI agent/MCP runs. Selecting an ID for
CMP02 alone does not establish API suite coverage.

## B. CMP02: listing/detail agreement

CMP02 reuses the name/price agreement portion of TC07. Its assigned requirement
link is FR03, supplied in the CMP02 task feedback; the checked-in team file maps
CMP02 to TC07 but does not contain the source PRD definitions. Complete PRD
traceability is therefore still a project follow-up.

Both frameworks start an isolated guest browser at 1280 × 900. They capture the
selected card's name, selling price and linked route, save a listing screenshot,
open the card, and compare the detail route, displayed name and price to that
baseline. A visible discount/offer is used as the current selling price when
present. Dollar-prefixed and unprefixed two-decimal prices are compared in cents;
missing, malformed, negative or unsafe values cannot pass by matching as strings.

The shared oracle is `lib/detail-comparison.mjs`. Six regression checks cover
valid agreement, a changed name, a one-cent difference, identical malformed
prices, missing values and navigation to a different product. Together with the
seven search-oracle checks already on main, all thirteen unit checks passed.
TypeScript checking also passed before PR #37 was submitted.

### Recorded comparison

The selected evidence below was captured against implementation `0004e28`.
Each CMP02 result remains an automated Pass awaiting independent result review.

| Framework | Run | Listing → detail | CMP02 |
|---|---|---|---|
| Cypress 16.5.1 | `2026-12-09T184534Z_cypress_0004e28` | Combination Pliers, $14.15 → Combination Pliers, 14.15; `#/product/1` in both | Pass |
| selenium-webdriver 4.54.0 | `2026-12-09T184534Z_selenium_0004e28` | The same name, price and route | Pass |

Environment for these runs: Node 24.24.0, Chrome 158.0.8127.109, macOS 26.3.
Evidence includes listing/detail screenshots and observed JSON:
[Cypress observations](../../evidence/2026-12-09T184534Z_cypress_0004e28/CMP02/observed.json),
[Selenium observations](../../evidence/2026-12-09T184534Z_selenium_0004e28/CMP02/observed.json),
[representative detail screenshot](../../evidence/2026-12-09T184534Z_cypress_0004e28/CMP02/CMP02-detail.png).

The integrated full suites each recorded two Pass and two Fail:

| Framework | CMP01 | CMP02 | CMP03 | CMP04 |
|---|---|---|---|---|
| Cypress | Fail | Pass | Fail | Pass |
| Selenium | Fail | Pass | Fail | Pass |

CMP01 retained the extra-hammer result and CMP03 the reversed sort order.
Those application observations were already present on main. The expectations
were preserved, so the full-suite commands correctly exited nonzero.

This comparison establishes functional agreement for one chosen product. It does
not establish whole-module correctness or a speed ranking. Cypress includes
hooks in its timing conventions while Selenium excludes browser startup, and
both tools run against shared mutable data. The global headless Chrome launch
size also affects CMP01/CMP03/CMP04 and is documented in
[the scenario notes](../../docs/comparison-CMP02.md).

The first CMP02 prototype tested search and was corrected to listing/detail
agreement after review. Historical search artifacts are retained and labelled as
such; they do not count as TC07 coverage. Current source uses only the detail
oracle for CMP02. Main's strict search oracle belongs to CMP01.

## C. Risk analysis and failure analysis

This extends the risks in [the test plan](../../docs/test-plan.md). The controls
describe the method; they do not imply that every missing requirement is resolved.

| Risk | Consequence | Control / remaining limitation |
|---|---|---|
| Shared catalog and stock change | A fixed product or expected set disappears | Discover data at run time, record it, and distinguish unmet setup from an observed assertion failure |
| Oracle comes from the operation being tested | UI and backend can agree on the same error | Capture the independent card baseline or compute expected sets from catalog fields |
| An agent cannot observe a field or image | Unsupported Pass or wrong interpretation | Retain screenshots, snapshots and transcripts; mark uncertain checks explicitly and review the evidence |
| Invalid values look equal as strings | Malformed prices pass a comparison | Parse a defined money format and compare cents; regression checks cover invalid inputs |
| Different timing and setup conventions | Unfair claims about tools | Separate scenario/setup accounting and avoid performance conclusions from these runs |
| PRD IDs or assumptions are missing | A finding is reported as a verified requirement breach | Separate local labels from confirmed IDs and disclose the unresolved source mapping |
| AI execution is mistaken for manual verification | MV coverage is overstated | Keep supporting AI runs separate; MV02 remains unperformed until the agreed manual check is done |

P04 in [prompts/P04-failure-analysis.md](../../prompts/P04-failure-analysis.md)
provides an evidence-bound analysis template. It asks for facts, uncertainties,
a proposed classification and the minimum next check. Section F applies it as
AI-assisted author analysis; that proposal cannot overwrite execution records
or count as independent result review. No measured refinement gain is claimed.

## D. API methods and case design

The twelve cases are specified in
[api-API01-API12.md](../../docs/test-cases/api-API01-API12.md) and implemented in
`scripts/run-api.mjs`, with shared checks in `lib/api-checks.mjs`. They cover
catalog schema and page boundaries, product details, absent resources, canonical
brands/categories, relationship integrity, search semantics, whole-catalog
sorting and leaf-category membership. They perform only public GET requests on
the guarded API host. The operator is recorded, redirects are not followed,
transport calls time out after 20 seconds, pagination is bounded to 20 pages,
and requests are sequential with no automatic retries.

Selected fields from the API 5.0.0 OpenAPI document are frozen in
`fixtures/api-contract.json`, with source URL, date and document hash. The
upstream document has no required-field lists, and its product-detail schema
references a brand. Local consumer-profile decisions are therefore explicit and
separate from the published properties. Catalog/detail require expanded resource
fields; the search projection requires id/name/price and checks other advertised
fields when present. None of these decisions supplies missing course PRD IDs.
AR1–AR11 are local labels, and result `requirement_ids` remain empty.

Expected search/filter members are computed from every page of the unfiltered
catalog, not from search/filter output. Sorting compares exact ID and price
multisets and checks monotonicity across page boundaries. The default catalog
excludes rentals; its maximum ID does not imply the next ID is absent. API04
uses a reserved high ID observed as missing during design, with that test-data
assumption disclosed. The schema profile's integer-stock rule applies to the
non-rental discovery population, not to all rental resources.

Raw request metadata, HTTP status, selected response headers, verbatim JSON bodies
and a checks file are stored per attempted case. Dependent cases link their
cached catalog evidence rather than repeating discovery. An HTTP/schema/assertion
disagreement is Fail; a network/timeout or unmet discovery prerequisite is
Blocked. Later cases still run after either outcome. Timings include each case's
actual work and possible discovery and are not benchmark comparisons.

Twelve new regressions cover schema/profile mistakes, unsafe money, nullable
fields, truncated/drifting pages, duplicate IDs, bounded traversal, wrong result
membership, ordering, references, host/route guards, redirects and transport
errors. Together with the existing thirteen oracle checks, all 25 pass.

## E. API results

| Attempt | Pass | Fail | Blocked |
|---|---|---|---|
| `2026-12-09T203250Z_api_323816a` | 9 | 3 | 0 |
| `2026-12-09T203857Z_api_51fe159` | 10 | 2 | 0 |

The second attempt explicitly reruns the corrected suite and links the first via
`retry_of`. The first records are retained unchanged. These are provisional
scripted verdicts awaiting independent review, not twelve confirmed requirements.

| Cases in the corrected run | Outcome and evidence |
|---|---|
| API01–API03 | Pass: valid non-rental catalog profile; 26 distinct IDs across three pages; Combination Pliers detail agrees with catalog ID 1/name/price 14.15 |
| API04 | Pass: reserved ID 999999999 returns JSON 404. Original ID 27 returned the valid rental Excavator, so the first failure was a case-data mistake |
| API05–API07 | Pass: canonical brand/category profiles, category parent integrity and product brand/category references |
| API08–API09 | Fail: `Thor Hammer` and `thor hammer` both return IDs [6,7,8,9,11,12]; the whole-phrase catalog set is [9]. This finding depends on S1 and matches the existing D12 search symptom; no new defect ID is assigned |
| API10 | Pass: the catalog-confirmed no-match term returns an empty result page |
| API11 | Pass: all 26 catalog products are returned in ascending price order, 4.92 through 125.23 |
| API12 | Pass: Hammer leaf category 3 returns the expected seven IDs [6,7,8,9,10,11,12] |

Representative raw evidence:
[detail response](../../evidence/2026-12-09T203857Z_api_51fe159/API03/01-body.json),
[search response](../../evidence/2026-12-09T203857Z_api_51fe159/API08/01-body.json),
[search checks](../../evidence/2026-12-09T203857Z_api_51fe159/API08/checks.json),
[sort checks](../../evidence/2026-12-09T203857Z_api_51fe159/API11/checks.json).

API11's ascending response and CMP03's reversed visible UI ordering are different
observations. Without capturing the UI request/parameter handling, these results
do not isolate the UI fault's cause. Catalog/detail API agreement also does not
replace CMP02's independently observed listing-card baseline. No execution here
measures performance or establishes rental, mutation or authenticated coverage.

## F. P04 applied to the first attempt

This is AI-assisted **author analysis using P04**, not an independent review,
review record, separate model experiment or human verification. It uses the
original raw evidence and retains uncertainty rather than replacing verdicts.

| P04 item | API04 | API08/API09 |
|---|---|---|
| Expected/source | A missing product should return the documented 404; the first draft inferred absence from max(default catalog)+1 | Whole-phrase name containment under local S1; original draft also required catalog expansions in search |
| Observed facts | [Response](../../evidence/2026-12-09T203250Z_api_323816a/API04/01-body.json) is HTTP 200 for ID 27, named Excavator with is_rental=1 | [Search body](../../evidence/2026-12-09T203250Z_api_323816a/API08/01-body.json) contains six hammers and omits brand/category expansions; checks recorded both issues |
| Missing/uncertain | The default catalog is not every product population; arbitrary absence cannot be inferred | PRD/S1 confirmation and whether each optional expansion is a search consumer requirement |
| Proposed classification | AI reasoning error in test-data selection, supported by the actual rental response; not an established application defect | Unclear requirement for projection/S1; extra membership is a candidate application issue conditional on S1 |
| Alternative | New/shared data could also invalidate a proposed missing ID | Multi-word search could be intentionally token-based if the source requirement allows it |
| Minimum next check | Use the explicitly reserved absent ID and inspect its raw response; completed in the linked corrected run, HTTP 404 | Obtain S1/PRD agreement, then have Ashok inspect catalog and search bodies. The corrected projection run still records the extra IDs |
| Proposed review action | Review the first failure as a test-design finding and keep the original attempt; no automated confirmation/supersession | Retain provisional Fail under S1 and defer independent verdict/classification until review |

The evidence is sufficient to explain the API04 design mistake and the observed
search result sets. It is insufficient to confirm a PRD search violation without
the missing requirement decision. No prompt-refinement score or general model
accuracy claim is inferred from this analysis.

## G. Open work for this contribution

- Obtain Ashok's peer review of the API cases, profiles, code and evidence, plus
  independent result review; do not mark provisional verdicts as human-reviewed.
- Confirm source PRD IDs and local assumptions, including S1 and the missing-ID
  data, before claiming final requirement coverage.
- Complete the required setup/MCP browser check. Installation and versions are
  recorded; a direct transport attempt was blocked by ENOSPC and supplies no
  confirmed browser-action screenshot. The specified interactive client is not
  available in this environment.
- Perform MV02 by hand using the prepared sheet; automation cannot provide this
  result. Rehearse the updated presentation and verify the assembled report.
