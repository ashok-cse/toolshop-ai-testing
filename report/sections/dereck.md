# Dereck: method, strategy, CMP02 and risks

**Draft, 9 December 2026. Prepared with AI assistance; peer review pending.**
This section reports work present in the repository. CMP02 is implemented and
merged in PR #37. API01–API12, the broader data/schema suite, the setup/MCP
connection check and MV02 remain open; this draft claims no API or manual results.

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

For planned API work, establish the endpoint contract and expected schema before
asserting success: status codes, field types, required values, pagination and
cross-endpoint consistency need independent expectations. Case IDs API01–API12
are assigned, but their reviewed case file and execution are still absent.
Selecting an ID for CMP02 does not establish that API suite's coverage.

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
provides an evidence-bound analysis template. It asks for observed facts,
uncertainties, a proposed classification and the minimum next check. Its output
is a proposal for review; it cannot overwrite an execution record or fabricate
an observation. No P04 execution or refinement result is claimed in this draft.

## D. Open work for this contribution

- Define, review and execute API01–API12 and the data/schema checks, then add
  their actual methods, coverage, outcomes and limitations here.
- Complete Dereck's setup/MCP evidence and environment record.
- Perform MV02 against Kartik's search case, keeping it distinct from automation.
- Obtain independent result review for CMP02; only then update review status.
- Align the strategy, risk analysis and requirement mapping with the source PRD
  when it is available, and revise the presentation with actual API results.
