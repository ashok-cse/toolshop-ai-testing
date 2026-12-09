Act as a test designer. Task: use the requirements below to draft TC19–TC24 for the Toolshop shopping cart (https://with-bugs.practicesoftwaretesting.com/). Scope: six cart cases for a guest user, including positive/negative, equivalence partitions, boundary values and cart state transitions. Constraints: each expected result must be observable and sourced or marked as an assumption; do not fabricate stock limits, selectors or successful results. Output: case ID, requirement ID, scenario, preconditions, detailed steps, data, expected result, technique, priority and evidence needed. Include a coverage table and identify gaps or composite cases needing child IDs. Do not execute yet.

Requirements:
- FR08 (H): Adding a valid in-stock product produces an identifiable cart line with correct quantity.
- FR09 (H): Repeated addition updates aggregate product quantity without losing items or double-counting totals.
- FR10 (H): Quantity changes update line amounts and total using the displayed price and reviewed rounding rule.
- FR11 (M): Removing the team's test item updates totals and produces an understandable empty state when appropriate.
- FR12 (H): Invalid quantities do not produce invalid cart totals or negative quantities.

Cases: TC19 add one product to an empty cart; TC20 add the same product again; TC21 change quantity within its valid range; TC22 add two distinct products; TC23 remove the team's item(s); TC24 attempt zero/negative quantity in the cart.
