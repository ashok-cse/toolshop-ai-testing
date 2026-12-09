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

## Design notes (observed 9 Dec 2026 while designing; not results)

These shaped the cases. Each needs an MCP run and a human check before it is reported as a defect.

- The plus and minus buttons did not change the quantity in a scripted click (TC08 targets this).
- Typed 0 and -1 were corrected to 1, 100 to 99, and 2.5 became 2 (TC09).
- The out-of-stock product had "Out of stock" shown and its controls disabled (TC10).
- Going straight to `/#/product/999999` showed an empty product area with no message (TC07b).
- Related products heading reads "Reltded products"; each related card has a second link to `#`.
- "Add to favourites" overlaps the "Add to cart" button, hiding part of its label (button boxes x 652–785 and 735–914).
- The header logo image is broken (`broken.png`) on every page; the product's own image loads.
- Product IDs follow listing order on page 1 (P1 is `#/product/1`), but the cases do not depend on it.

## Revisions after the first run

- **E4 (draft 2, 9 Dec):** TC07a was Blocked in run `2026-12-09T175520Z_mcp_82d5362` because the snapshot does not show whether an image loaded. E4 now names what to observe (a screenshot of the product area).
- **TC08c (draft 2, 9 Dec):** the first version ("−" at 1 stays 1) passed even though "−" does nothing at all (TC08b, D17), so it could not show that the minimum is enforced. TC08c now first steps from 2 to 1, so a broken "−" fails the case instead of passing it. While D17 exists, TC08c is expected to fail on its first step; the boundary itself can be judged only after a fix.

Reruns of TC06, TC07 and TC08 below.

## Execution status (MCP, awaiting human review)

Run `2026-12-09T175520Z_mcp_82d5362`, 9 Dec 2026, operator Karthik, model `claude-opus-5-5`, Playwright MCP 0.0.86, headless Chrome 1280×900. Records: `results/runs/2026-12-09T175520Z_mcp_82d5362.jsonl`; evidence: `evidence/2026-12-09T175520Z_mcp_82d5362/`. **Every verdict awaits human review.** The "first check" column is an AI-assisted look at the stored screenshots and records, not the review itself.

| Child | Verdict | Failed or open checks | What was seen | First check of the evidence |
|---|---|---|---|---|
| TC07a | Blocked | E4 not observed | Name "Combination Pliers", price $14.15 and description agree with the card; the agent could not tell whether the image rendered | TC07a.png shows the product photo, so E4 looks true: **suggest Pass after review** |
| TC07b | Fail | E13 | `/#/product/999999`: header, an empty "Reltded products" section and the footer; no product data, but no "not found" message either | Agrees (TC07b.png) |
| TC08a | Fail | E5 | "+" clicked once: quantity stayed 1 (expected 2) | Agrees (record) |
| TC08b | Fail | E5 | Typed 3, "−" clicked once: quantity stayed 3 (expected 2) | Agrees (record) |
| TC08c | Pass | – | "−" at 1: stayed 1 | Weak pass: "−" does nothing at all (TC08b), so this does not show that the minimum is enforced |
| TC09a–d | (superseded) | – | First run used draft 1's lenient E6 (a message alone could pass); see the rerun below | Kept as recorded |
| TC10 | Pass | – | Long Nose Pliers: "Out of stock" shown; Add to cart, quantity, + and − all disabled | Agrees (record) |
| TC11a | Pass | – | First related card "Pliers" opened `#/product/2`, same category | Agrees (record) |
| TC11b | Pass | – | Last related card "Slip Joint Pliers" opened `#/product/5`, same category | Agrees (record) |
| TC12 | Pass | – | Typed 3, Add to cart: badge 3; cart has one line Combination Pliers × 3, total $42.45 | Agrees (record); the line total showed $00.00 (cart defect D02, outside TC12's checks) |

Notes for the reviewer:
- E4 cannot be read through the accessibility snapshot. For the next draft, reword it as "the product photo is visible in the screenshot", or let the reviewer decide it from the screenshot.
- TC08c should be rerun once "+" and "−" work, or replaced by typing 2 and then clicking "−" twice.
- Seen in the run outside the checks: "Reltded products" (TC07–TC11), "Add to favourites" covering part of "Add to cart" (TC07a.png), "Home" links to `#/contact` (known, see `results/defects.md`), and 4 console errors on every page load (not inspected; the agent was not allowed to read the console).

### TC09 rerun after review (stricter E6, new E16)

Run `2026-12-09T181351Z_mcp_590fcef`, 9 Dec 2026, operator Karthik, model `claude-sonnet-5-5` (the runner's new default), same Playwright and browser settings. Records: `results/runs/2026-12-09T181351Z_mcp_590fcef.jsonl`.

| Child | Verdict | What was seen | First check of the evidence |
|---|---|---|---|
| TC09a | Pass | Typed 0 → field 1 (Q=1); after Add to cart the badge showed 1 | Agrees (record) |
| TC09b | Pass | Typed -1 → field 1 (Q=1); badge 1 | Agrees (record) |
| TC09c | Pass | Typed 99 → kept | Agrees (record) |
| TC09d | Pass | Typed 100 → field 99 (Q=99); badge 99 | TC09d.png shows 99 in the field; the badge is partly covered by the "Oeps, something went wrong." alert (cart defect D06), so its value comes from the snapshot |

### Rerun of TC07 and TC08 after the E4 and TC08c revisions

Run `2026-12-09T185610Z_mcp_85ecf61` (`claude-sonnet-5-5`, operator Karthik; TC07 $0.13, TC08 $0.21).

| Child | Verdict | Checks | Observation | Human check of evidence (draft, for the reviewer) |
|---|---|---|---|---|
| TC07a | Blocked | E1–E3 true; E4 not judged | Name, price and description agree with the card | As for TC06a, no screenshot image reached the agent; it also tried to read the image's load state with a page script, which the runner refused. `TC07a.png` shows the product photo: E4 looks true, **suggest Pass after review** |
| TC07b | Fail | E13 false | `#/product/999999`: empty "Reltded products" section, no "not found" message | Agrees with the first run (D16) |
| TC08a | Fail | E5 false | "+" once: stayed 1 | Agrees (D17) |
| TC08b | Fail | E5 false | 3, then "−" once: stayed 3 | Agrees (D17) |
| TC08c | Fail | E5 false | 2, then "−": stayed 2 (V1 = 2, expected 1); second "−": still 2 | **New TC08c works as intended:** the broken "−" now fails the case instead of giving a weak pass (D17). The lower boundary itself cannot be judged until "−" works |

Also seen: the product photo's alternative text is "A generic square placeholder image with rounded corners in a figure.", which does not describe the product (seen in both runs' snapshots). Passed to the usability checks (UX05) as a note; not a defect here.

