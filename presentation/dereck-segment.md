# Dereck segment: 5:00–7:30 (draft)

Prepared with AI assistance; peer review and rehearsal pending. This segment
reports actual scripted API and CMP02 evidence. API requirement mapping and
independent verdict review remain pending; no manual result is claimed.

## 5:00–5:40 — API expectations and evidence

“My areas are API testing, data/schema checks and CMP02. I implemented twelve
read-only API cases covering schemas, pagination, product details, references,
search, sorting and filtering. Published API field definitions are separate from
our local consumer assumptions because the full course requirement table is
missing. Each attempt saves request metadata, raw responses and checks. Expected
search/filter sets come from every unfiltered catalog page, not from the feature
we are testing.”

Visual: one API response and its linked checks; explain that scripted API runs
are separate from the team's AI-agent/MCP executions.

## 5:40–6:20 — Results and P04 analysis

“The corrected run recorded ten Pass and two Fail, awaiting independent review.
Both failures searched for Thor Hammer in different letter cases. The catalog
contains one whole-phrase match, ID 9, but the API returned six hammer IDs. That
finding depends on our whole-phrase assumption. The original run is also kept:
one negative case chose a rental ID by mistake. P04 analysis explains that test
error and the search-profile correction without rewriting the original results.”

Visual: [search checks](../evidence/2026-12-09T203857Z_api_51fe159/API08/checks.json).

## 6:20–7:00 — CMP02 and cross-channel consistency

“CMP02 captures the displayed listing card before opening the detail page.
The API selects an ID, but the card supplies the expected name and selling
price. Cypress and Selenium both matched Combination Pliers at 14.15. Separately,
the direct API ascending-price case passed across all 26 catalog products,
while the recorded UI Low–High comparison failed. Those observations alone do
not identify the UI fault's cause. Twenty-five unit checks guard the shared
oracles, data rules and API transport against false passes.”

Visual: [detail evidence](../evidence/2026-12-09T184534Z_cypress_0004e28/CMP02/CMP02-detail.png)
and the API sort checks; do not imply the screenshots show all API cases.

## 7:00–7:30 — Limits and handover

“These are functional checks of shared guest data, not performance or complete
requirement coverage. The case assumptions and provisional verdicts still need
review. My environment is recorded, but the required setup browser check is
blocked, and MV02 remains a hand check to perform. The next speaker covers the
filter/usability findings and the report assembly.”

Before final rehearsal: confirm the source requirements and review decisions,
then update the status statements and rehearse to the assigned duration.
