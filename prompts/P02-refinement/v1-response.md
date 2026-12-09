# Toolshop guest cart: TC19–TC24 (draft, not executed)

Expected results come from the FRs, not from how the site behaves, because this build has bugs by design. Each is tagged with its FR or an assumption (A1–A6).

## Shared setup

**Preconditions (all cases):** new private browser window, not logged in, cart confirmed empty. Run each child in its own fresh session.

**Data:** choose P1 and P2 at run time. They must be distinct, shown as available, and have different prices. Record their names and displayed unit prices as **U1** and **U2**.

| ID | Assumption to confirm |
|---|---|
| A1 | A guest cart belongs to one browser session, so other users cannot change it |
| A2 | Minimum valid quantity is 1; quantities are whole numbers |
| A3 | Line amount = unit price × quantity; total = sum of lines, with no tax, shipping or discount. If one appears, mark the total check blocked |
| A4 | Re-adding a product merges into its existing line |
| A5 | An empty cart shows a message or equivalent cue, with no product lines and no nonzero total |
| A6 | Quantities 1–3 are within stock for P1. If 3 is refused, mark blocked, not failed |

## Test cases

### TC19: Add one product to an empty cart
- **Requirement:** FR08
- **Priority:** High
- **Technique:** Positive; valid partition (in stock); lower boundary (1); transition Empty → One line
- **Preconditions:** Shared
- **Data:** P1 × 1

**Steps**
1. Open P1's product page and record its name, U1 and availability.
2. Set quantity to 1 and add to cart once.
3. Open the cart.

**Expected result**
- One line identifies P1 by name. [FR08]
- Its quantity is 1. [FR08]
- Unit price, line amount and total each equal U1. [A3]

**Evidence needed:** screenshots of the empty cart, product page and final cart

### TC20: Add the same product again
- **Requirement:** FR09
- **Priority:** High
- **Technique:** Positive; state transition (self-loop on a cart with items)
- **Preconditions:** Shared, plus the starting cart below

| Child | Starting cart | Expected cart |
|---|---|---|
| TC20a | P1 × 1 | P1 × 2; total 2 × U1 |
| TC20b | P1 × 1, P2 × 1 | P1 × 2, P2 × 1; total 2 × U1 + U2 |

**Steps**
1. Create the starting cart and record its lines and total.
2. Return to P1's product page, set quantity to 1 and add once.
3. Open the cart.

**Expected result**
- P1's aggregate quantity is 2. [FR09]
- P1 appears on a single line. [A4]
- In TC20b, P2 remains at quantity 1. [FR09]
- The total matches the table, with nothing counted twice. [FR09, A3]

**Evidence needed:** cart screenshots before and after; total calculation

### TC21: Change quantity within the valid range
- **Requirement:** FR10
- **Priority:** High
- **Technique:** Positive; valid partition; boundary values; state transition
- **Preconditions:** Shared, plus P1 in the cart at the "From" quantity

| Child | From | To | Expected line amount and total |
|---|---|---|---|
| TC21a | 1 | 3 | 3 × U1 |
| TC21b | 3 | 1 (lower boundary) | U1 |
| TC21c | 1 | Maximum | **Blocked:** no sourced maximum |

**Steps**
1. Open the cart and record quantity, unit price, line amount and total.
2. Change P1's quantity to the "To" value and commit it (leave the field or use the update control, if any).
3. Record the same values.
4. Reload the cart and record them again.

**Expected result**
- The line shows the new quantity. [FR10]
- Line amount and total match the table. [FR10, A3]
- Values are unchanged after reload. [A1]

**Evidence needed:** screenshots before, after and after reload; calculation

### TC22: Add two distinct products
- **Requirement:** FR08 (primary), FR09 (no lost items)
- **Priority:** High
- **Technique:** Positive; transition Empty → One line → Two lines
- **Preconditions:** Shared
- **Data:** P1 × 1, P2 × 1

**Steps**
1. Record P1's name and U1, then add one.
2. Record P2's name and U2, then add one.
3. Open the cart.

**Expected result**
- Two lines separately identify P1 and P2. [FR08]
- Each has quantity 1. [FR08]
- Line amounts are U1 and U2; the total is U1 + U2. [A3]

**Evidence needed:** both product pages; final cart; calculation

### TC23: Remove the team's item(s)
- **Requirement:** FR11
- **Priority:** Medium
- **Technique:** Positive; state transition
- **Preconditions:** Shared, plus the starting cart below, containing only items added in this session

| Child | Starting cart | Expected cart |
|---|---|---|
| TC23a | P1 × 1, P2 × 1 | P2 × 1; total U2 |
| TC23b | P1 × 1 | Empty |

**Steps**
1. Open the cart and record its lines and total.
2. Remove P1 with the line's remove control.
3. Record the lines, total and any message.
4. Reload the cart and record again.

**Expected result**
- TC23a: P1 is gone and the total is U2. [FR11, A3] P2 is unchanged. [A3]
- TC23b: no lines remain and the empty state is understandable. [FR11; criteria A5]
- The removed item does not return after reload. [A1]

**Evidence needed:** screenshots before, after and after reload

### TC24: Attempt zero or negative quantity
- **Requirement:** FR12
- **Priority:** High
- **Technique:** Negative; invalid partitions; boundary values
- **Preconditions:** Shared, plus P1 × 2 in the cart. Starting at 2 distinguishes "kept the old value" from "reset to 1".

| Child | Input | Boundary |
|---|---|---|
| TC24a | 0 | Just below minimum |
| TC24b | -1 | First negative value |

**Steps**
1. Open the cart and record quantity, line amount and total.
2. Enter the input in P1's quantity field and commit it. If the field blocks it, record that.
3. Record the quantity, amounts and any message.
4. Reload the cart and record again.

**Expected result**
- No negative quantity appears. [FR12]
- The total is neither negative nor non-numeric, and matches the displayed lines. [FR12, A3]
- No line remains at quantity 0. [A2]
- FR12 does not specify the response, so keeping 2, resetting to 1 or removing the line all pass if the checks above hold. [FR12]

**Evidence needed:** recording or screenshots of the attempted input, response and reloaded cart

## Coverage

| Requirement | Cases | Status |
|---|---|---|
| FR08 (H) | TC19, TC22 | Covered for in-stock products |
| FR09 (H) | TC20a, TC20b, TC22 | Covered for adding 1 at a time |
| FR10 (H) | TC21a, TC21b, TC21c | Partial: maximum and rounding open |
| FR11 (M) | TC23a, TC23b | Covered; empty-state wording assumed |
| FR12 (H) | TC24a, TC24b | Partial: only 0 and negative |

| Quantity partition | Values | Cases |
|---|---|---|
| Invalid: negative | -1 | TC24b |
| Invalid: zero | 0 | TC24a |
| Valid | 1, 2, 3 | TC19–TC23 |
| Valid: maximum | Unknown | TC21c (blocked) |
| Invalid: above maximum, blank, text, decimal | – | Not covered |

| From | Event | To | Case |
|---|---|---|---|
| Empty | Add P1 | One line | TC19 |
| One line | Add P1 again | One line | TC20a |
| One line | Change quantity | One line | TC21a, TC21b |
| One line | Add P2 | Two lines | TC22 |
| Two lines | Add P1 again | Two lines | TC20b |
| Two lines | Remove P1 | One line | TC23a |
| One line | Remove P1 | Empty | TC23b |
| One line | Enter 0 or -1 | No invalid state | TC24a, TC24b |

## Gaps and composite cases

**Composite cases:** TC20, TC21, TC23 and TC24 need the child IDs above because their children can fail independently. TC19 and TC22 stay single.

**Gaps to resolve**
1. **Stock maximum:** no source, so TC21c and above-maximum testing are blocked.
2. **Rounding rule:** FR10 cites a reviewed rule that wasn't supplied. Two-decimal prices with whole quantities never need rounding, so TC21 cannot test it.
3. **Totals on add:** no FR explicitly defines the total after a first add, so TC19 and TC22 rely on A3.
4. **Invalid-quantity response:** FR12 doesn't say whether to reject, reset or remove.
5. **Other invalid inputs:** blank, text and decimal quantities need new cases under FR12.
6. **Out-of-stock add:** FR08's negative partition has no case.
