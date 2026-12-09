# Cart defects (Ashok, TC19–TC24)

State of all: **New**. Each needs a reviewer (Krishna Kumar) and a human reproduction before it is marked Reproduced.
Environment: https://with-bugs.practicesoftwaretesting.com (v5.0 with bugs), headless Chrome via Playwright MCP 0.0.86, 1280×900, guest, 8–9 Dec 2026.
P1 = Combination Pliers ($14.15), P2 = Pliers ($12.01). Severity follows PRD 13.2 (wrong cart amount = high).

| ID | Title | Cases (run) | Severity | Seen |
|---|---|---|---|---|
| D01 | Re-adding a product replaces its cart quantity instead of adding to it | TC20a, TC20b (2026-12-08T215321Z_mcp_nocommit) | High | 2 children |
| D02 | Every cart line total shows $00.00 | TC19–TC24 (2026-12-08T215321Z_mcp_nocommit, 2026-12-09T052004Z_mcp_nocommit), also both CMP04 runs | High | every cart observed |
| D03 | Remove button does not remove the line | TC23a, TC23b (2026-12-09T052004Z_mcp_nocommit); TC23a (2026-12-08T215321Z_mcp_nocommit, unfinished) | High | 3 attempts + scripted triage |
| D04 | Quantity 0 is accepted: line stays at 0, total $0.00, cart link disappears, no message | TC24a (2026-12-09T052004Z_mcp_nocommit) | High | 1 |
| D05 | Quantity -1 is accepted in the field, with no message, while total and badge stay at 3 | TC24b (2026-12-09T052004Z_mcp_nocommit); same in unfinished attempt (234209Z) | Medium | 2 |
| D06 | "Oeps, something went wrong." alert after every successful Add to cart | TC19–TC24 | Low | every add |

## Details

**D01.** Steps: on an empty cart add P1 with quantity 1, then add P1 again with quantity 2; open the cart.
Expected (FR09, assumption C4): one P1 line, quantity 3, total $42.45, badge 3. Actual: quantity 2, total $28.30, badge 2.
TC20b (P1×1, P2×1, P1×1) gave P1 quantity 1 and badge 2 instead of 2 and 3. Both results fit "replace", but the cause is not established.
Evidence: `evidence/2026-12-08T215321Z_mcp_nocommit/TC20/` (TC20a.png, TC20b.png, transcript.jsonl).

**D02.** Every line total observed showed `$00.00`, at quantities 1, 2, 3, 5 and 10, while the cart total was correct (e.g. 5 × $14.15 → $70.75).
Expected (FR10, C3): line total = unit price × quantity. Evidence: TC21a–c.png and TC22.png.

**D03.** Steps: cart with P1×2 (and P2×1 for TC23a); click the red × on the P1 line. Expected (FR11): line removed, total and badge reduced, empty-cart message when nothing is left. Actual: nothing changes.
The MCP agent could not confirm that it hit the button, so a scripted Playwright click on `tbody tr a.btn-danger` and on its icon was tried on 9 Dec 2026: the stored cart and the row count stayed the same. That triage is supporting information, not an MCP result.
Evidence: `evidence/2026-12-09T052004Z_mcp_nocommit/TC23/`.

**D04.** Steps: cart with P1×3; type 0 in the quantity field; press Tab. Expected (FR12, C5): line removed or quantity restored to 3. Actual: line remains with quantity 0, cart total $0.00, header cart link and badge gone, no message. Evidence: `evidence/2026-12-09T052004Z_mcp_nocommit/TC24/TC24a.png`.

**D05.** Same as D04 with -1. Actual: field shows -1, total $42.45, badge 3, no message. The negative value is not reflected in the amounts, so the stored quantity is unknown. It should be investigated before checkout is considered.
Evidence: `evidence/2026-12-09T052004Z_mcp_nocommit/TC24/TC24b.png`.

**D06.** An alert "Oeps, something went wrong." appears after Add to cart, although the item is added. Misleading feedback (UX04). Evidence: snapshots in any TC folder.

## Not counted as defects

- "Home" in the header links to `#/contact` (seen while reviewing the AI cases; outside the cart cases; passed to Kartik/Krishna).
- Waits that took about 15 minutes, and the Blocked attempts in runs 2026-12-08T215321Z_mcp_nocommit (TC21, TC23, TC24) and 2026-12-08T234209Z: the Mac went to sleep (`pmset` log). Environment problem, not application behaviour.

# Filter, sort and usability defects (Krishna Kumar, TC13–TC18, UX01–UX06, CMP03)

**Proposed; numbers to be agreed with Ashok in review.** State of all: **New**. Each needs a reviewer (Kartik) and a human reproduction (MV03 covers filtering and sorting) before it is marked Reproduced.
Environment as above; MCP runs on `claude-opus-5-5` and `claude-sonnet-5-5`, 9 Dec 2026. Severity follows PRD 13.2 as the cart defects do: wrong results the user asked for = Medium, cosmetic or unclear = Low.

| ID | Title | Cases (run) | Severity | Seen |
|---|---|---|---|---|
| D07 | Every sort option gives the reverse order | TC16, TC17a–c, TC18a–b (2026-12-09T173114Z_mcp_bdf1736, 2026-12-09T172941Z_mcp_eb6ebaf-dirty); TC16, TC17a–b (2026-12-09T181036Z_mcp_49ef5d1-dirty); CMP03 in Cypress (4 runs) and Selenium (3 runs), all Fail; UX03 | Medium | every sort, 2 models, 3 tools |
| D08 | The price range has no effect on the listing | TC15a, TC15b (2026-12-09T173114Z_mcp_bdf1736, 2026-12-09T181036Z_mcp_49ef5d1-dirty); UX03 | Medium | 4 children, 2 models |
| D09 | The brand filter lists rental products that the unfiltered listing hides | TC14a (2026-12-09T175959Z_mcp_b493768-dirty) | Low until the requirement is read | 1 child (also seen in the first run, which passed it against the API's own filter) |
| D10 | Categories › "Chainsaws" opens a 404 page | UX02 (2026-12-09T174518Z_mcp_1438621-dirty) | Medium | 1 |
| D11 | "Show only eco-friendly products" changes nothing | UX03 (2026-12-09T174518Z_mcp_1438621-dirty) | Medium | 1 |

## Details

**D07.** Steps: on `#/`, choose "Price (Low - High)" in the sort list (headed "Sorth"). Expected (TC16, K1): prices never decrease, first product Phillips Screwdriver $4.92. Actual: $125.23, $119.24, $100.79, … down to $4.92 on page 3, the exact reverse. The same holds for "Price (High - Low)", "Name (A - Z)" and "Name (Z - A)", with or without a category filter, in either order of actions (TC18a/b). The site's code pairs each label with the opposite value: Name (A - Z) = `name,desc`, Name (Z - A) = `name,asc`, Price (High - Low) = `price,asc`, Price (Low - High) = `price,desc` (`<select data-test="sort">`, read 9 Dec). Evidence: `evidence/2026-12-09T181036Z_mcp_49ef5d1-dirty/TC16/TC16.png`; CMP03 screenshots and `error.txt` in the Cypress and Selenium run folders.

**D08.** Steps: on `#/`, read the listing with the slider at its default 1–100; then move the upper handle to 50 with the arrow keys. Expected (TC15a/b, K3): only products priced within the shown range. Actual: all 26 products in both states, including $100.79–$125.23 at 1–100 and seven products above $50 at 1–50. The listing re-renders after the handle moves but its content does not change. Evidence: `evidence/2026-12-09T173114Z_mcp_bdf1736/TC15/TC15b-page3.png` (slider 1–50, page 3 shows $58.48–$125.23).

**D09.** Steps: tick "Brand name 1". Expected (TC14a): the 24 Brand name 1 products of the catalogue (`GET /products`). Actual: 27, including Excavator $136.50, Bulldozer $147.50 and Crane $153.50 (`is_rental=1`), which never appear in the unfiltered listing. Whether rentals belong in a brand filter is a requirement question; if they do not, the filter is wrong, and if they do, the unfiltered listing is. Evidence: `evidence/2026-12-09T175959Z_mcp_b493768-dirty/TC14/TC14a.png`.

**D10.** Steps: open the header "Categories" menu and click "Chainsaws". Expected: a category page. Actual: `#/chainsaws` with "404 Error / Page Not Found"; the other category links use `#/category/…`. Evidence: `evidence/2026-12-09T174518Z_mcp_1438621-dirty/UX02/UX02-2.png`.

**D11.** Steps: tick "Show only eco-friendly products". Expected: only products marked ECO. Actual: the listing is unchanged; with the box ticked, page 3 lists the four Cordless Drills, none with an ECO badge. The API matches: `GET /products?is_eco_friendly=1` returned all 26 products on 9 Dec although 19 are flagged eco-friendly. Not covered by TC13–TC18 (a stated gap); found by UX03. Evidence: `evidence/2026-12-09T174518Z_mcp_1438621-dirty/UX03/UX03-4.png`.

Usability issues of Minor severity (spelling, unnamed controls, missing loading indicator) stay in `docs/test-cases/usability-UX01-UX06.md` and are not listed here.
