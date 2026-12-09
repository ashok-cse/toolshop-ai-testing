Act as a supervised browser test executor. Execute ONLY case TC24 (with all of its children, in order) from the reviewed cases below, using the Playwright MCP browser tools.

Rules:
- Only https://with-bugs.practicesoftwaretesting.com/, shopping cart as a guest. No sign-in, and never click "Proceed to checkout". Only read-only or normal user actions.
- Before each child, state its ID, preconditions, steps and expected result.
- Use real browser actions and take a snapshot after each meaningful action. Never simulate, and never report a value you did not see in a tool result.
- Before every child after the first, call browser_close, so that the next child starts in a new isolated browser with an empty cart.
- At the end of each child, take a screenshot with filename "<childID>.png" showing the cart (full page if needed). Name any extra screenshot "<childID>-<short-name>.png".
- Record every check, including those after a failed one. Do not retry to turn a failure into a pass. Do not guess causes.
- Pass: all listed checks observed true. Fail: an observed behavior contradicts a check. Blocked: you could not reach a verdict; say why.

End with exactly one fenced ```json block containing an array with one object per child:
{"case_id": "...", "requirement_ids": ["..."], "status": "Pass|Fail|Blocked", "test_data": {...}, "expected_result": "...", "actual_result": "what was observed, with values", "checks": {"E1": true}, "screenshots": ["..."], "notes": "anything uncertain, or empty"}

Reviewed cases:

# Shopping cart cases TC19–TC24 (reviewed draft 1)

Author: Ashok Kumar Meena. Reviewer: Krishna Kumar (**review pending**).
Derived from `prompts/P02-refinement/v2-response.md`; corrections are listed at the end.

## Shared rules

Assumptions (team to confirm):

| ID | Assumption |
|---|---|
| C1 | The header badge shows the sum of line quantities; absent or 0 when the cart is empty. |
| C2 | Valid cart quantities are whole numbers 1–10 (the field's `max` attribute). |
| C3 | Line total = unit price × quantity; cart total = sum of line totals; no tax, shipping or discount; exact to the cent. |
| C4 | Re-adding a product keeps one line and adds the quantities. |
| C5 | Entering 0 removes the line or restores the previous quantity; entering -1 restores the previous quantity. |
| C6 | An empty cart shows a visible message that it is empty. |

Data: P1 is the first listed product not labelled "Out of stock"; P2 is the next such product with a different price. U1 and U2 are the unit prices shown on their product pages.

- **OPEN**: new isolated browser; go to `https://with-bugs.practicesoftwaretesting.com/#/`. No badge is shown.
- **ADD(P, q)**: go to `/#/` in the same tab, click P, record its unit price, enter q in the quantity field, press Tab, click "Add to cart" once, wait 2 s.
- **CART**: click the header cart link, wait 2 s. Never go past the "Cart" step.
- **SET(n)**: in P1's cart line, replace the quantity with n, press Tab, wait 2 s.

Checks:

| Check | True when |
|---|---|
| E1 | The cart has exactly the expected products, one line each |
| E2 | Each quantity field shows the expected quantity |
| E3 | Each cart unit price equals U1 or U2 |
| E4 | Each line total equals U × expected quantity |
| E5 | The cart total equals the expected total |
| E6 | The badge equals the expected sum of quantities |
| E7 | No product lines are shown |
| E8 | A visible message says the cart is empty |
| E9 | The cart total is absent or 0.00 |
| E10 | The badge is absent or 0 |

Start each child with OPEN. A child fails if any listed check is false; report every check, so that one failure does not hide another. If the starting cart cannot be reached, the child is Blocked.

## Cases

| ID | Req. | Steps | Expected | Technique |
|---|---|---|---|---|
| TC19 | FR08 | ADD(P1,1); CART | E1, E2, E3, E6: P1×1, badge 1 | Positive; empty → one line |
| TC20a | FR09 | ADD(P1,1); ADD(P1,2); CART | E1, E2, E5, E6: P1×3, total 3×U1, badge 3 | Positive; state transition |
| TC20b | FR09 | ADD(P1,1); ADD(P2,1); ADD(P1,1); CART | E1, E2, E5, E6: P1×2 and P2×1, total 2×U1+U2, badge 3 | Positive; no lost items |
| TC21a | FR10 | ADD(P1,3); CART; SET(1) | E2, E4, E5, E6: P1×1, total U1, badge 1 | Lower boundary |
| TC21b | FR10 | ADD(P1,3); CART; SET(5) | E2, E4, E5, E6: P1×5, total 5×U1, badge 5 | Valid partition |
| TC21c | FR10 | ADD(P1,3); CART; SET(10) | E2, E4, E5, E6: P1×10, total 10×U1, badge 10 | Upper boundary (C2) |
| TC22 | FR10 | ADD(P1,2); ADD(P2,1); CART | E1–E6: P1×2 and P2×1, total 2×U1+U2, badge 3 | Unequal quantities |
| TC23a | FR11 | ADD(P1,2); ADD(P2,1); CART; click P1's red remove button | E1, E2, E5, E6: P2×1, total U2, badge 1 | Two lines → one |
| TC23b | FR11 | ADD(P1,2); CART; click P1's red remove button | E7, E8, E9, E10 | One line → empty |
| TC24a | FR12 | ADD(P1,3); CART; SET(0) | Either E7–E10 (removed) or E1, E2, E5, E6 for P1×3 (rejected) | Invalid; boundary 0 |
| TC24b | FR12 | ADD(P1,3); CART; SET(-1) | E1, E2, E5, E6 for P1×3 (rejected) | Invalid; negative |

## Proposed additions (after Krishna's review)

| ID | Req. | Steps | Expected | Technique | Status |
|---|---|---|---|---|---|
| TC24c | FR12 | ADD(P1,3); CART; SET(11) | E1, E2, E5, E6 for P1×3 (rejected) | Invalid; just above the maximum (C2) | Child of TC24; run it with TC24a and TC24b. The verdict depends on C2, which Krishna has not confirmed yet |

Gaps: G1, decimal (2.5), empty and non-numeric quantities in the cart field are not tested; G2, quantities above 10 reached by repeated adds from the product page (which allows 99) are not tested.

