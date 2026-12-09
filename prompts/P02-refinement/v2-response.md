# TC19–TC24: Guest shopping cart (draft v2, not executed)

## Shared setup

**Assumptions**

| ID | Assumption |
|---|---|
| A1 | The header badge is the sum of all line quantities. With an empty cart, it is absent or 0. |
| A2 | Valid cart quantities are 1–10. The upper limit comes from the field's max attribute. P1 stock is at least 10. |
| A3 | Line total = unit price × quantity. Cart total = sum of line totals, with no tax, shipping or discount. Prices have two decimals, so results are exact to the cent. |
| A4 | An entry of 0 either removes the line or is rejected, restoring the previous quantity. An entry of -1 is rejected, restoring the previous quantity. |
| A5 | Adding the same product again keeps one line for it. |
| A6 | An empty cart shows a message containing the word "empty". |
| A7 | An enabled "Add to cart" button means the product is in stock. |
| A8 | Changes appear within 5 seconds, and the cart survives a reload in the same tab. |
| A9 | The header has a link to the listing (`/#/`). |

**Data:** P1 is the first listed product with "Add to cart" enabled. P2 is the next such product with a different price. U1 and U2 are their unit prices as shown on the product page.

**Procedures**

- **OPEN:** Close all private windows. Open one private window with one tab and go to `https://with-bugs.practicesoftwaretesting.com/#/`. Do not sign in. Confirm no badge is shown.
- **ADD(P, q):**
  1. If not on the listing, click the header link to it.
  2. Click P and record its unit price.
  3. Click the quantity field, press Ctrl+A (Mac: Cmd+A), type q and press Tab.
  4. Click "Add to cart" once and wait 5 seconds.
- **CART:** Click the header cart link and wait 5 seconds. Stay on the "Cart" step.
- **SET(n):** On the P1 cart line, click the quantity field, press Ctrl+A (Mac: Cmd+A), type n, take a screenshot, press Tab and wait 5 seconds.

**Preconditions (all children):** OPEN is complete. If a child's start cart is not shown, mark that child Blocked.

**Reusable checks:** A child fails if any check it lists is false.

| Check | True when | Source |
|---|---|---|
| E1 | The cart has exactly the expected products by name, one line each | FR08, FR09, A5 |
| E2 | Each quantity field shows the expected quantity | FR08–FR10 |
| E3 | Each cart unit price equals the recorded U1 or U2 | FR10 |
| E4 | Each line total equals U × expected quantity | FR10, A3 |
| E5 | The cart total equals the expected total | FR10, A3 |
| E6 | The badge equals the expected badge | A1 |
| E7 | No product lines are shown | FR11 |
| E8 | A message containing "empty" is shown | FR11, A6 |
| E9 | The cart total is absent or 0.00 | FR11 |
| E10 | The badge is absent or 0 | A1 |

**Evidence (all children):** Product page screenshot showing the unit price, a screenshot of the cart and badge at each check, the browser and version, and the date and time. Extra evidence is listed per child.

## Test cases

### TC19: Add one product to an empty cart
**Requirement:** FR08 | **Priority:** H | **Technique:** Positive, equivalence partition, transition empty → one line

**Data:** P1×1

**Steps:**
1. ADD(P1, 1).
2. CART.

**Expected:** E1–E6 for **P1×1**, total U1, badge 1.

### TC20: Add the same product again
**Requirement:** FR09 | **Priority:** H | **Technique:** Positive, transition one line → same line increased

**TC20a: Only P1 in the cart.** Data: P1×1, then P1×2
1. ADD(P1, 1). **E11:** badge is 1.
2. ADD(P1, 2).
3. CART.

**Expected:** E11, and E1–E6 for **P1×3**, total 3×U1, badge 3.

**TC20b: Another product is also in the cart.** Data: P1×1, P2×1, P1×1
1. ADD(P1, 1). **E11:** badge is 1.
2. ADD(P2, 1). **E12:** badge is 2.
3. ADD(P1, 1).
4. CART.

**Expected:** E11, E12, and E1–E6 for **P1×2 and P2×1**, total 2×U1 + U2, badge 3.

### TC21: Change quantity within the valid range
**Requirement:** FR10 | **Priority:** H | **Technique:** Positive, boundary values and equivalence partition, transition quantity 3 → n

**Start cart:** P1×3

**Steps (each child):**
1. ADD(P1, 3).
2. CART. Confirm the P1 quantity is 3.
3. SET(n).

**Expected:** E1–E6 for the child's row.

| Child | n | Partition or boundary | Cart | Total | Badge |
|---|---|---|---|---|---|
| TC21a | 1 | Lower boundary | P1×1 | 1×U1 | 1 |
| TC21b | 2 | Just above lower | P1×2 | 2×U1 | 2 |
| TC21c | 5 | Mid-range | P1×5 | 5×U1 | 5 |
| TC21d | 9 | Just below upper (A2) | P1×9 | 9×U1 | 9 |
| TC21e | 10 | Upper boundary (A2) | P1×10 | 10×U1 | 10 |

**Extra evidence:** Screenshot before step 3.

### TC22: Add two distinct products
**Requirement:** FR10 | **Priority:** H | **Technique:** Positive, unequal quantities, transition one line → two lines

**Data:** P1×2, P2×1

**Steps:**
1. ADD(P1, 2). **E11:** badge is 2.
2. ADD(P2, 1).
3. CART.

**Expected:** E11, and E1–E6 for **P1×2 and P2×1**, total 2×U1 + U2, badge 3.

### TC23: Remove the team's item(s)
**Requirement:** FR11 | **Priority:** M | **Technique:** Positive, state transition

**TC23a: Remove one of two lines (two lines → one line).** Data: P1×2, P2×1
1. ADD(P1, 2), then ADD(P2, 1).
2. CART. Confirm P1×2 and P2×1.
3. Click the red remove button on the P1 line and wait 5 seconds.

**Expected:** E1–E6 for **P2×1**, total U2, badge 1.

**TC23b: Remove the only line (one line → empty).** Data: P1×2
1. ADD(P1, 2).
2. CART. Confirm P1×2.
3. Click the red remove button on the P1 line and wait 5 seconds.

**Expected:** E7–E10.

**Extra evidence (both):** Screenshot before step 3.

### TC24: Attempt zero or negative quantity
**Requirement:** FR12 | **Priority:** H | **Technique:** Negative, invalid partition and boundary values

**Start cart:** P1×3, so a reset to 1 is not mistaken for restoring the previous quantity.

**Steps (each child):**
1. ADD(P1, 3).
2. CART. Confirm the P1 quantity is 3.
3. SET(n). Evaluate the first check below.
4. Press F5 (Mac: Cmd+R) and wait 5 seconds. Evaluate the second check.

| Child | n | Check after step 3 | Check after step 4 |
|---|---|---|---|
| TC24a | 0 | **E11:** either E7–E10 are all true (removed), or E1–E6 are all true for P1×3, total 3×U1, badge 3 (rejected) | **E12:** the same outcome as in E11 still holds |
| TC24b | -1 | **E11:** E1–E6 are all true for P1×3, total 3×U1, badge 3 | **E12:** E11 still holds |

**Source:** FR12, A4; E12 also A8.

**Extra evidence:** The SET screenshot showing the typed value before Tab, and a screenshot after reload.

## Coverage

| Requirement | Children | Type | Partitions and boundaries | State transitions |
|---|---|---|---|---|
| FR08 | TC19 | Positive | In-stock product, quantity 1 | Empty → one line |
| FR09 | TC20a, TC20b | Positive | Same product; with and without another line | Quantity 1 → 3; 1 → 2 with P2 kept |
| FR10 | TC21a–e, TC22 | Positive | 1, 2, 5, 9, 10; two unequal lines | Quantity 3 → n; one line → two lines |
| FR11 | TC23a, TC23b | Positive | Partial and full removal | Two lines → one; one → empty |
| FR12 | TC24a, TC24b | Negative | 0, -1 | 3 → 3 (rejected); 3 → empty (0 only) |

**Composite cases:** TC20 (a–b), TC21 (a–e), TC23 (a–b) and TC24 (a–b). TC19 and TC22 need no child IDs.

## Gaps

| ID | Gap | Needed |
|---|---|---|
| G1 | FR10's reviewed rounding rule was not supplied | Confirm A3 |
| G2 | The product page allows 99 but the cart field allows 10 | Confirm the limit, then add cases for cart entry 11 and for exceeding 10 by adding |
| G3 | Empty, decimal and non-numeric quantities are outside TC24's scope | New FR12 cases |
| G4 | FR12 does not say whether an error message is required | Confirm; no message is checked |
| G5 | Out-of-stock products and actual stock limits are unknown | Stock rule and test data |
| G6 | Invalid quantities on the product page and its plus/minus buttons are not covered | New cases |
