# Review notes: filter and sort cases TC13–TC18 and CMP03

Reviewer: Karthik. **Status: draft. The decisions below are not made yet.**
Reviewed: `docs/test-cases/filter-sort-TC13-TC18.md`, `prompts/P03-filter-sort-execution.md` and the CMP03 code, as merged in PR #8 (commits 4c97b4b, 8546f74, f7fd830), plus the first MCP results merged in PR #11. The review came after the merge, so any accepted change needs a follow-up pull request.
Prepared with AI assistance (disclose under PRD 9.1). Each box is ticked only by the reviewer or the author after reading the evidence.
On 9 Dec 2026 the facts below were checked against the API (`GET /products` pages 1–3, `/categories/tree`, `/brands`) and the live home page in headless Chrome. These are design checks, not case results.

## 1. Facts in the draft

| Claim | Checked | Agrees? |
|---|---|---|
| Pliers sub-category has 5 products | Category 7: Combination Pliers, Pliers, Bolt Cutters, Long Nose Pliers, Slip Joint Pliers | Yes |
| Brand name 2 has 2 products | Bolt Cutters, Slip Joint Pliers | Yes |
| 23 of 26 products priced 1–100 | Above 100: Random Orbit Sander 100.79, Cordless Drill 18V 119.24, Cordless Drill 20V 125.23 | Yes |
| Sort labels are the reverse of their values | Options: Name (A - Z) = `name,desc`, Name (Z - A) = `name,asc`, Price (High - Low) = `price,asc`, Price (Low - High) = `price,desc`. After "Price (Low - High)" page 1 began $125.23, $119.24, $100.79 | Yes |
| Slider shows 1–100 while dearer products are listed | Slider `aria-valuenow` 1 and 100; the same sorted page showed $125.23 | Yes |
| `is_eco_friendly=1` returns all 26 | It does, although only 19 products have `is_eco_friendly: true` | Yes, and it matters for section 2.1 |
| Results continue across pages | The listing has 3 pages (ngx-pagination) | Yes |

## 2. Must change before execution

| # | Issue | Suggested change | Decision (Krishna) |
|---|---|---|---|
| 2.1 | **The oracle is the API's own filter and sort (K6, S5).** If the backend filter is wrong, the UI shows the same wrong set and the case passes. The API already ignores one filter: `is_eco_friendly=1` returns all 26 products, not the 19 flagged ones. CMP02 (Dereck) takes the same position: the search API is never the oracle. **The first MCP run shows the risk:** TC14a passed with 27 products for Brand name 1, because `by_brand=1` returns 27. But 3 of them are rentals (Excavator, Bulldozer, Crane, `is_rental=1`), which the unfiltered listing of 26 excludes. Whether rentals belong in a brand filter is a requirement question; an oracle taken from the endpoint under test hides it instead of raising it. | Build the expected sets from the full catalog's fields (`category_id`, `brand_id`, `price`, `name`), read from `GET /products` pages 1–3. For S5, sort the catalog yourself. Then drop K6. | [ ] accept / [ ] reject |
| 2.2 | **The agent works out its own expected sets.** `P03-filter-sort-execution.md` (f7fd830) lets the agent open the API in the browser and read every page, which makes the cases runnable. But the agent then both builds the expected set and judges against it, from up to 3 pages of JSON per child, so a reading mistake can pass or fail a child and nobody can check the expected set independently afterwards. | Compute the expected sets before the run with a small script from the catalog (see 2.1) and write them into the case file with the date, as `docs/test-cases/search-TC01-TC06.md` does. Re-check them just before each run, because the shop's data changes. Then the prompt does not need API access. | [ ] accept / [ ] reject |
| 2.3 | **Resolved in the run; fix the text.** The run used Brand name 1 (the rule's choice) and TC14b saw 3 products, so AND was tested. The case file still says "Brand name 2 = 2 products". Original comment: **TC14b cannot tell AND from "brand only".** Both Brand name 2 products are pliers, so Pliers AND Brand name 2 gives the same 2 products as Brand name 2 alone. Separately, the rule "first brand from `GET /brands` with at least two products" selects Brand name 1 (24 products), not Brand name 2 as stated. | Use Brand name 1 for TC14b: Pliers ∩ Brand name 1 = Combination Pliers, Pliers, Long Nose Pliers (3). That differs from Pliers alone (5), the brand alone (24) and OR (26), so each wrong behaviour gives a different count. Name B explicitly instead of using a rule. (Ticking both boxes on the live site showed those 3 products; this is a design check, not a result.) | [ ] accept / [ ] reject |
| 2.4 | **TC15a depends on K3, which the observations contradict.** Whether the 1–100 default should filter at page load is a reading of the requirement, not a fact about the site. | Settle K3 against the PRD text before running TC15a. If the slider is not meant to filter until it is moved, change TC15a to "no filter at load: all 26 listed" or remove it. | [ ] accept / [ ] reject |

## 3. Test design comments

1. **One defect fails four children.** The reversed labels make TC16 and TC17a–c fail for the same reason. Ashok made the same correction to the cart draft (correction 2). On open question 2: keep TC16 and TC17a (price in both directions) and one name order (TC17b), and drop TC17c. That gives 10 children instead of 11, and each remaining sort child still has its own purpose.
2. **K5 is assumed but never checked.** No check verifies that the listing returns to page 1 after a filter change. Add to TC18b: "after CAT(Hammer), the pagination shows page 1", or remove K5.
3. **K4 needs one rule for digits and case.** The catalog has "Cordless Drill 12V/18V/20V/24V" and "Open-end Spanners (Set)". State the comparison, e.g. "case-insensitive, character by character", so that two people (or the agent) cannot disagree about S3/S4.
4. **PRICE() by keyboard is fine** (open question 3). F4 compares with the values the slider shows, so landing exactly on 50 is not critical. Record the number of key presses.
5. **Execution length.** READ goes through 3 pages in most children. TC17 as a parent has 3–4 children × 3 pages, close to the runner's 20-minute timeout and $5 budget. Consider running TC17 children as separate parents, or limit READ to page 1 where K1 is not the point.
6. **Requirement IDs** are still `FR-F?`/`FR-S?` (open question 1). Search and product details have the same gap (`SE?`, `PD?`); we should take all of them from the PRD at once.
7. The CO₂ sort and the eco-friendly filter are left out; please list this as a coverage gap in the report, with the API finding in section 1.

## 4. CMP03 code

1. `cypress.config.ts` now keys `testData` by scenario ID. That is a good fix, but it changes the contract for every scenario: CMP01 (search, on `kartik/product-details`) calls no `testData` today and would record `null`. I will add `cy.task('testData', { CMP01: ... })` after this merges.
2. CMP03's first-product oracle is `GET /products?sort=price,asc`. It agrees with the catalog today (Phillips Screwdriver, $4.92, is the cheapest), but see 2.1. Taking the minimum price from the catalog pages avoids depending on the endpoint under test.
3. The first-product check would fail on a price tie. There is no tie at the minimum today; a comment saying so is enough.
4. This branch conflicts with CMP01 (`kartik/product-details`) and CMP02 (`dereck/cmp02-product-search`) in `fixtures/comparison-scenarios.json`, `cypress/e2e/comparison.cy.ts` and `selenium/comparison.test.mjs`. Each conflict is two scenarios added at the same place: keep both.

## 5. Running the cases through MCP

Done in PR #10: the runner now picks the prompt and case file by case ID, allows `browser_select_option`, and cuts the filter/sort file before `## Open questions`. Branch `kartik/product-details` adds the search and product-details rows to the same table instead of changing the runner a second way. Nothing further is needed here.

## 6. Summary

The cases are clear and well grounded, and the reversed sort labels are a strong, well-documented defect candidate. Before execution: the oracle must not be the endpoint under test (2.1), the expected sets should be fixed before the run rather than read by the agent (2.2), TC14b needs a brand that splits the category (2.3), and K3 must be settled (2.4).
