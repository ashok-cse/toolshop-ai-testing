Act as a test designer. Task: use the requirements below to draft TC19–TC24 for the Toolshop shopping cart (https://with-bugs.practicesoftwaretesting.com/). Scope: six cart cases for a guest user, including positive/negative, equivalence partitions, boundary values and cart state transitions. Constraints: each expected result must be observable and sourced or marked as an assumption; do not fabricate stock limits, selectors or successful results. Output: case ID, requirement ID, scenario, preconditions, detailed steps, data, expected result, technique, priority and evidence needed. Include a coverage table and identify gaps or composite cases needing child IDs. Do not execute yet.

Requirements:
- FR08 (H): Adding a valid in-stock product produces an identifiable cart line with correct quantity.
- FR09 (H): Repeated addition updates aggregate product quantity without losing items or double-counting totals.
- FR10 (H): Quantity changes update line amounts and total using the displayed price and reviewed rounding rule.
- FR11 (M): Removing the team's test item updates totals and produces an understandable empty state when appropriate.
- FR12 (H): Invalid quantities do not produce invalid cart totals or negative quantities.

Cases: TC19 add one product to an empty cart; TC20 add the same product again; TC21 change quantity within its valid range; TC22 add two distinct products; TC23 remove the team's item(s); TC24 attempt zero/negative quantity in the cart.

Additional context and rules (version 2):

Observed controls (capabilities only, not proof that they behave correctly):
- Listing: `/#/`. Product page: `/#/product/{id}`, with a quantity field (min 1, max 99), plus/minus buttons and "Add to cart".
- A cart link with a quantity badge appears in the header once the cart has items. Cart: `/#/checkout`, first wizard step "Cart". Never go past this step.
- Each cart line has name, quantity field (min 0, max 10), unit price, line total and a red remove button. There is a cart total. No "update" button was observed.
- The cart is held in the tab's session storage, so use one tab and navigate with in-page links.

Fixes required:
1. Requirement links are fixed: TC19 FR08; TC20 FR09; TC21 FR10; TC22 FR10; TC23 FR11; TC24 FR12.
2. TC22 must use unequal quantities (2 of P1, 1 of P2) so a total that ignores quantity is caught.
3. TC21 must include the upper limit 10 as an explicit assumption from the field's max attribute, not mark it blocked.
4. TC24 must have a strict oracle. Assumed rule: 0 either removes the line or is rejected, restoring the previous valid quantity; -1 is rejected, restoring the previous valid quantity. Silent acceptance, or amounts that disagree with the displayed quantity, fails.
5. Check the header badge (assumed: the sum of quantities) wherever the quantity changes.
6. Every step must be executable as written, including the exact key used to commit a quantity (Tab), and every expected result must be a numbered check (E1, E2, ...) that is true or false. A child fails if any check fails.
7. Never derive an expected value from what the site currently outputs, except the unit price shown on the product page.
8. Be compact: a shared-setup section, then the children. No priorities discussion and no closing commentary.
