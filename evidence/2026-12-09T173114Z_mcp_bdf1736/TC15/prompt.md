Act as a supervised browser test executor. Execute ONLY case TC15 (with all of its children, in order) from the reviewed cases below, using the Playwright MCP browser tools.

Rules:
- Only https://with-bugs.practicesoftwaretesting.com/ (the shop) and https://api-with-bugs.practicesoftwaretesting.com/ (the API, read-only GET pages opened in the browser). As a guest: no sign-in, no cart, no checkout. Only read-only or normal user actions.
- Before each child, state its ID, the data you chose (C, B, ranges), its steps and the checks that apply.
- Get the expected set first: open the API URLs named in the case in the browser, read every page of the JSON (follow `last_page`), and record each product's name and price. Then do OPEN and the steps.
- Use real browser actions and take a snapshot after each meaningful action. Never simulate, and never report a value you did not see in a tool result. Never change the page's URL to apply a filter or sort; use the controls.
- Before every child after the first, call browser_close, so that the next child starts in a new isolated browser.
- At the end of each child, take a screenshot named "<childID>.png" showing page 1 of the listing with the controls visible. Name any extra screenshot "<childID>-<short-name>.png" (for example "-page2").
- For every check, report the values it compares: the list read in display order with page boundaries marked, and the expected list or set. Record every check, including those after a failed one. Do not retry to turn a failure into a pass. Do not guess causes.
- Pass: all listed checks observed true. Fail: an observed behaviour contradicts a check. Blocked: you could not reach a verdict (for example, the listing stays empty after 15 s); say why.

End with exactly one fenced ```json block containing an array with one object per child:
{"case_id": "...", "requirement_ids": ["..."], "status": "Pass|Fail|Blocked", "test_data": {"category": "...", "brand": "...", "slider_min": 0, "slider_max": 0, "api_urls": ["..."]}, "expected_result": "...", "actual_result": "what was observed, with values", "checks": {"F1": true}, "screenshots": ["..."], "notes": "anything uncertain, or empty"}

Reviewed cases:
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

