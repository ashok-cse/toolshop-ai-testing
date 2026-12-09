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
| TC24c | FR12 | ADD(P1,3); CART; SET(11) | E1, E2, E5, E6 for P1×3 (rejected) | Invalid; just above the maximum (C2) | Fail (2026-12-09T185627Z_mcp_8505d9e): 11 was lowered to 10, total $141.50, badge 10. Open question, not a defect: is lowering to the maximum an acceptable rejection? Krishna to decide with C2/C5 |

Gaps: G1, decimal (2.5), empty and non-numeric quantities in the cart field are not tested; G2, quantities above 10 reached by repeated adds from the product page (which allows 99) are not tested.

## Corrections made to the AI draft

| # | Draft (v2) | Problem | Correction |
|---|---|---|---|
| 1 | A9: return to the listing with the header link | Wrong: the live "Home" link points to `#/contact` | Go to `/#/` in the same tab |
| 2 | Every case checks every amount (E1–E6) | One line-total fault would fail all cases and hide their own purpose; TC19 would differ from CMP04 | Each case lists only the checks its requirement needs |
| 3 | E8: the message must contain the word "empty" | Demands exact wording no requirement gives | Any visible message that the cart is empty |
| 4 | Five quantity values in TC21 | 2 and 9 repeat the same valid partition | Kept 1, 5 and 10 |
| 5 | TC24 reloads the page | Outside FR12; adds a second question to one verdict | Removed |
| 6 | P1 is the first product with "Add to cart" enabled | The listing has no such button | Use the "Out of stock" label |

## Execution status (MCP, awaiting human review)

| Child | Verdict | Run | Defects |
|---|---|---|---|
| TC19 | Pass | 2026-12-08T215321Z_mcp_nocommit (the pilot 2026-12-08T215220Z does not count) | D02, D06 seen outside listed checks |
| TC20a, TC20b | Fail | 2026-12-08T215321Z_mcp_nocommit | D01 |
| TC21a, b, c | Fail | 2026-12-09T052004Z_mcp_nocommit | D02 |
| TC22 | Fail | 2026-12-08T215321Z_mcp_nocommit | D02 |
| TC23a, b | Fail | 2026-12-09T052004Z_mcp_nocommit | D03, D18 |
| TC24a | Fail | 2026-12-09T052004Z_mcp_nocommit; reproduced on 2026-12-09T185627Z_mcp_8505d9e | D04 |
| TC24b | Fail | 2026-12-09T052004Z_mcp_nocommit; reproduced on 2026-12-09T185627Z_mcp_8505d9e | D05 |
| TC24c | Fail (oracle question) | 2026-12-09T185627Z_mcp_8505d9e | none yet; depends on C2/C5 |

Earlier Blocked attempts are kept and linked through `retry_of`; they were caused by the computer sleeping. See `results/defects.md`.
