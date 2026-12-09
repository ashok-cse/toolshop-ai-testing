Act as a supervised browser test executor. Execute ONLY case TC07 (with all of its children, in order) from the reviewed cases below, using the Playwright MCP browser tools.

Rules:
- Only https://with-bugs.practicesoftwaretesting.com/, product search and product details as a guest. No sign-in, and never click "Proceed to checkout". Only read-only or normal user actions.
- Before each child, state its ID, preconditions, steps and expected result.
- Use real browser actions and take a snapshot after each meaningful action. Never simulate, and never report a value you did not see in a tool result.
- Before every child after the first, call browser_close, so that the next child starts in a new isolated browser with an empty cart.
- At the end of each child, take a screenshot with filename "<childID>.png" showing the final page (full page if needed). Name any extra screenshot "<childID>-<short-name>.png".
- Record every check, including those after a failed one. Do not retry to turn a failure into a pass. Do not guess causes.
- In "requirement_ids", list only IDs from the case's "PRD ID" column (for example FR03). If it says "pending", give an empty list and name the local label (for example SE1) in "notes".
- Pass: all listed checks observed true. Fail: an observed behavior contradicts a check. Blocked: you could not reach a verdict; say why.

End with exactly one fenced ```json block containing an array with one object per child:
{"case_id": "...", "requirement_ids": ["..."], "status": "Pass|Fail|Blocked", "test_data": {...}, "expected_result": "...", "actual_result": "what was observed, with values", "checks": {"E1": true}, "screenshots": ["..."], "notes": "anything uncertain, or empty"}

Reviewed cases:

# Product details cases TC07–TC12 (draft 1)

Author: Karthik. Reviewer: Dereck (**review pending**).
Designed from the live site on 9 December 2026 (guest, headless Chrome, 1280×900). What was seen while designing is listed at the end as design notes, not as results.

**Traceability (deferred):** PD2–PD6 (and PD1, which maps to FR03) are local working labels, not PRD IDs. The "PRD ID" column holds only confirmed IDs; "pending" means not yet confirmed, and no ID is guessed. Result records list only confirmed PRD IDs in `requirement_ids` (empty while pending, with a note naming the local label). Records made before this rule (run `2026-12-09T175520Z_mcp_82d5362` and the TC09 rerun `2026-12-09T181351Z_mcp_590fcef`) carry local labels in `requirement_ids`; they are kept as recorded and are not verified mappings. The report must state this until the PRD mapping is applied.

## Shared rules

Working requirements (map to PRD IDs):

| ID | Working requirement (local label) | PRD ID |
|---|---|---|
| PD1 | A product's details page shows the same name and price as its listing card, plus a description and an image. | FR03 |
| PD2 | The quantity can be changed with the plus/minus buttons, one step per click, never below 1. | pending |
| PD3 | A typed quantity outside the valid range is not kept. | pending |
| PD4 | An out-of-stock product cannot be added to the cart and says so. | pending |
| PD5 | Related products are shown and each opens its own details page. | pending |
| PD6 | "Add to cart" on the details page adds the chosen quantity. | pending |

Assumptions (team to confirm):

| ID | Assumption |
|---|---|
| D1 | Listing price `$14.15` and details price `14.15` are the same price (the currency sign is formatting). |
| D2 | Plus adds 1 and minus subtracts 1; the minimum is 1. |
| D3 | Valid typed quantities are whole numbers 1–99 (the field's `min` and `max` attributes). An invalid value must be **rejected**: after Tab the field no longer holds it and shows a whole number from 1 to 99 (the nearest limit or the previous value both count), and that value, not the typed one, is what "Add to cart" uses. A message alone, with the invalid value still in the field, fails. |
| D4 | Related products belong to the same category as the product shown, and do not include it. |
| D5 | An unknown product ID shows a visible "not found" style message and no product data. |
| D6 | The header cart badge shows the sum of quantities in the cart (same as cart assumption C1). |

Data: P1 is the first product on the listing not labelled "Out of stock"; X is the first one labelled "Out of stock". N1 and U1 are P1's name and price as shown on its listing card.

- **OPEN**: new isolated browser; go to `https://with-bugs.practicesoftwaretesting.com/#/`; wait until product cards are shown.
- **DETAILS(P)**: on the listing, record P's name and price from its card, click the card, wait 2 s.
- **TYPE(n)**: clear the quantity field, type n, press Tab, wait 1 s.
- **PLUS** / **MINUS**: click the plus / minus button next to the quantity field once, wait 1 s.

Checks:

| Check | True when |
|---|---|
| E1 | The page heading equals the name recorded from the card |
| E2 | The page price equals the price recorded from the card (D1) |
| E3 | A non-empty description is shown |
| E4 | A product image is shown. The snapshot does not show whether an image loaded, so judge E4 from a screenshot of the product area: true if a product photo is visible, false if a broken-image icon, alt text alone or an empty box is shown |
| E5 | The quantity field shows the expected value |
| E6 | After Tab, the field shows a whole number from 1 to 99, not the typed value; a message alone does not count (D3). Record the value shown as Q |
| E7 | An "Out of stock" indication is visible |
| E8 | "Add to cart" is disabled |
| E9 | The quantity field and plus/minus buttons are disabled |
| E10 | A related-products section shows at least one product |
| E11 | The opened page's heading equals the name on the related card that was clicked |
| E12 | The related product's category equals P1's category, and it is not P1 (D4) |
| E13 | A visible message says the product does not exist; no product name, price or "Add to cart" is shown (D5) |
| E14 | The header cart badge equals the expected quantity (D6) |
| E15 | The cart has one line, N1, with the expected quantity |
| E16 | After "Add to cart", the header cart badge equals Q from E6 (so the invalid value was not used) |

Start each child with OPEN. A child fails if any listed check is false; report every check, so that one failure does not hide another. If the starting page cannot be reached, the child is Blocked.

## Cases

| ID | Local req. | PRD ID | Steps | Expected | Technique |
|---|---|---|---|---|---|
| TC07a | PD1 | FR03 | DETAILS(P1) | E1, E2, E3, E4 | Positive; listing → details agreement (reused by CMP02) |
| TC07b | PD1 | FR03 | Go to `/#/product/999999` directly | E13 | Negative; invalid ID |
| TC08a | PD2 | pending | DETAILS(P1); PLUS | E5: 2 | Valid step up |
| TC08b | PD2 | pending | DETAILS(P1); TYPE(3); MINUS | E5: 2 | Valid step down |
| TC08c | PD2 | pending | DETAILS(P1); TYPE(2); MINUS; record the value as V1; MINUS | E5: V1 = 1, and 1 after the second MINUS | Lower boundary 1 (D2): one valid step down to 1, then one step that must not go below 1 |
| TC09a | PD3 | pending | DETAILS(P1); TYPE(0); click "Add to cart" once, wait 2 s | E6, E16 | Invalid; just below minimum |
| TC09b | PD3 | pending | DETAILS(P1); TYPE(-1); click "Add to cart" once, wait 2 s | E6, E16 | Invalid; negative |
| TC09c | PD3 | pending | DETAILS(P1); TYPE(99) | E5: 99 | Upper boundary (D3) |
| TC09d | PD3 | pending | DETAILS(P1); TYPE(100); click "Add to cart" once, wait 2 s | E6, E16 | Invalid; just above maximum |
| TC10 | PD4 | pending | DETAILS(X) | E1, E2, E7, E8, E9 | Negative; out-of-stock partition |
| TC11a | PD5 | pending | DETAILS(P1); record P1's category; click "More information" on the first related card | E10, E11, E12 | Navigation; first item |
| TC11b | PD5 | pending | DETAILS(P1); record P1's category; click "More information" on the last related card | E10, E11, E12 | Navigation; last item |
| TC12 | PD6 | pending | DETAILS(P1); TYPE(3); click "Add to cart" once, wait 2 s; click the header cart link, wait 2 s. Never go past the "Cart" step | E14: 3, E15: N1×3 | Positive; quantity carried to cart |

