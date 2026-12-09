# Filter and sort cases TC13–TC18 (draft 1)

Author: Krishna Kumar. Reviewer: Kartik (**review pending**).
Drafted with AI assistance (disclose under PRD 9.1). The controls are taken from the stored home-page snapshot (`evidence/2026-12-08T215321Z_mcp_nocommit/TC19/page-*.yml`), and the data from the API on 9 Dec 2026.
**Requirement IDs are TBD:** the PRD's filter and sort requirement numbers are not in the repo. Replace `FR-F?`/`FR-S?` before review.

## Shared rules

Assumptions (team to confirm):

| ID | Assumption |
|---|---|
| K1 | A sort applies to the whole result set: the order continues across pages. |
| K2 | One category and one brand together give the products in both (AND). |
| K3 | The listing applies the price range shown by the slider, also at page load (the default shown is 1–100). |
| K4 | Name order is case-insensitive A–Z; products with equal prices may appear in either order. |
| K5 | Changing a filter returns the listing to page 1. |
| K6 | The API returns the same data as the UI, so it can serve as the oracle for which products a filter should show. |

Data and oracle. The shop's data is shared and changes (categories and products were added between 8 and 9 Dec), so nothing is fixed in advance. At the start of each child, record:
- C = the "Pliers" sub-category and its id from `GET /categories/tree`;
- B = the first brand from `GET /brands` with at least two products;
- the expected set from `GET /products?by_category=<id>`, `?by_brand=<id>` or `?between=price,<min>,<max>`, every page.

On 9 Dec: Pliers = 5 products, Brand name 2 = 2 products, and 23 of 26 products priced 1–100.

- **OPEN**: open a new isolated browser and go to `https://with-bugs.practicesoftwaretesting.com/#/`. Wait until product cards are shown, at most 15 s (earlier runs found an empty list after 3 s).
- **SORT(o)**: choose option o in the sort list (headed "Sorth"), then wait 2 s.
- **CAT(c)** / **BRAND(b)**: tick that checkbox under "By category:" / "By brand:", then wait 2 s.
- **PRICE(max)**: focus the slider's upper handle and use the arrow keys until it shows max, then wait 2 s. Record the minimum and maximum it shows.
- **READ**: record the name and price of every card on the current page, in order, then go to every following page with the pagination and do the same. Record the page boundaries.

Checks:

| Check | True when |
|---|---|
| F1 | Every product shown is in the expected set |
| F2 | Every product in the expected set is shown (on some page) |
| F3 | The number shown equals the size of the expected set |
| F4 | Every price shown is within the slider's minimum and maximum |
| S1 | Prices never decrease in display order, across page boundaries too |
| S2 | Prices never increase in display order, across page boundaries too |
| S3 | Names are in A–Z order (K4), across page boundaries too |
| S4 | Names are in Z–A order, across page boundaries too |
| S5 | The first product shown equals the first product of the matching API sort (`sort=price,asc` etc.) |
| G1 | The chosen checkbox or sort option is still selected after the last step |

Start each child with OPEN. A child fails if any listed check is false; report every check. If the listing cannot be loaded, the child is Blocked.

## Cases

| ID | Req. | Steps | Expected | Technique |
|---|---|---|---|---|
| TC13 | FR-F? | CAT(C); READ | F1, F2, F3, G1 for `by_category=C` | Positive; one sub-category |
| TC14a | FR-F? | BRAND(B); READ | F1, F2, F3, G1 for `by_brand=B` | Positive; one brand |
| TC14b | FR-F? | CAT(C); BRAND(B); READ | F1, F2, F3, G1 for products in both C and B (K2) | Combined filters |
| TC15a | FR-F? | READ (no change) | F4 for the default range shown; F1–F3 for `between=price,1,100` (K3) | Default state; products above 100 exist |
| TC15b | FR-F? | PRICE(50); READ | F4, F1, F2, F3 for `between=price,<min>,<max>` as shown | Reduced upper bound |
| TC16 | FR-S? | SORT("Price (Low - High)"); READ | S1, S5, G1 (K1) | Positive; sort ascending (CMP03 reuses page 1) |
| TC17a | FR-S? | SORT("Price (High - Low)"); READ | S2, S5, G1 | Sort descending |
| TC17b | FR-S? | SORT("Name (A - Z)"); READ | S3, S5, G1 | Name ascending |
| TC17c | FR-S? | SORT("Name (Z - A)"); READ | S4, S5, G1 | Name descending |
| TC18a | FR-F?, FR-S? | CAT(Hammer); SORT("Price (Low - High)"); READ | F1–F3 for `by_category=Hammer`, S1, G1 for both | Filter then sort; state kept |
| TC18b | FR-F?, FR-S? | SORT("Price (Low - High)"); CAT(Hammer); READ | Same as TC18a (K5) | Sort then filter; order of actions |

The CO₂ sort options and the "Show only eco-friendly products" filter are not covered. Note that `GET /products?is_eco_friendly=1` on 9 Dec returned all 26 products; if that filter is added later, check this first.

## Open questions for the reviewer

1. Requirement IDs (see the top of this file).
2. The six cases yield 11 children; is that acceptable, or should TC17 be reduced to price only?
3. Is PRICE() through the keyboard acceptable to the team? Dragging is harder to repeat. Exact boundary prices (a product priced exactly at the maximum) are not targeted, because the data changes.

## Observations so far (not yet case results)

1. **Sort labels are reversed (CMP03 Fail in Selenium `2026-12-09T170015Z_selenium_8e79a00-dirty` and Cypress `2026-12-09T171457Z_cypress_df1048d`).** After choosing "Price (Low - High)", page 1 showed $125.23, $119.24, $100.79, … $46.50, which is the API's `sort=price,desc` order. The site's code agrees: the `<select data-test="sort">` options are labelled Name (A - Z), Name (Z - A), Price (High - Low), Price (Low - High), with the values `name,desc`, `name,asc`, `price,asc`, `price,desc` in that order. Every label is the reverse of its value, so TC16 and TC17a–c are expected to fail. Defect candidate; it still needs the MCP run and a manual reproduction.
2. **The default price range seems not to be applied (relevant to TC15a and K3).** The same screenshot shows the slider at 1–100 while products priced $125.23, $119.24 and $100.79 are listed.
3. Usability (for UX01–UX06): the heading "Sorth", the search button "Serch", the nav link "Contakt", and the alert "Oeps, something went wrong." are misspelt.

## Execution status

MCP: not run. `scripts/run-mcp-case.mjs` reads only the cart case file and `prompts/P03-cart-execution.md`, which is specific to the cart (it asks for cart screenshots and limits the agent to the cart). The filter/sort variant of the prompt is `prompts/P03-filter-sort-execution.md`. The runner (Ashok's code) still needs these changes, to be agreed with Ashok first:

1. Accept TC13–TC18 and choose the prompt and case file by case ID.
2. Add `browser_select_option` to the allowed tools; the sort list is a `<select>`.
3. Pass only the part of this file before `## Open questions`, so the agent does not see the observations above.
