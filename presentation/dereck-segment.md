# Dereck segment: 5:00–7:30 (draft)

Prepared with AI assistance; peer review and rehearsal pending. This segment
reports verified CMP02 work. Replace the API placeholder only after API01–API12
have real reviewed results. It must not be presented as completed API execution.

## 5:00–5:40 — Data and independent expectations

“My assigned areas are API testing, data/schema checks and CMP02. CMP02 is
implemented; the API suite is still open. In the comparison, the API only chooses
which available product to inspect. We capture the name and selling price from
the listing card before navigating. That card is the expected result for the
detail page, so agreement with a backend response cannot hide a card/detail
mismatch. The selected ID and observed values are stored with each attempt.”

Visual: listing screenshot and a small arrow from card to detail.

## 5:40–6:20 — CMP02 result

“CMP02 reuses TC07's listing/detail name and price checks. Cypress and Selenium
both observed Combination Pliers at $14.15 on the card and 14.15 on the detail
page, with the same route. We compare cents rather than raw currency strings.
The shared oracle has six regression checks, including a one-cent mismatch and
identical malformed prices. Both recorded CMP02 attempts passed, and the
screenshots and JSON observations let another member check those conclusions.”

Visual: [detail evidence](../evidence/2026-12-09T184534Z_cypress_0004e28/CMP02/CMP02-detail.png)
and the two `observed.json` files linked in the report.

## 6:20–7:00 — Comparison and review

“The full four-case runs kept the other members' expectations. CMP02 and CMP04
passed in both tools. CMP01 still detected extra hammer results and CMP03 still
detected reversed price sorting. We kept these failures. A green test suite is
not the objective when the application contains deliberate faults. The objective
is a trustworthy observation. Our records distinguish the original execution
from later review and retain earlier failed or blocked attempts.”

Visual: the four-case outcome table from `report/sections/dereck.md`.

## 7:00–7:30 — Limits and handover

“This is one functional comparison, not a performance benchmark. Timing and
startup are accounted for differently, data can change, and full PRD mappings
are still incomplete. P04 proposes an evidence-bound failure-analysis process;
it does not change results automatically. My remaining work includes the API
suite, setup evidence and MV02. The next speaker covers the filter/usability
findings and how the team assembles the report.”

Before final rehearsal: add one real API assertion example once its case, oracle
and execution evidence are available, and update the status statements accordingly.
