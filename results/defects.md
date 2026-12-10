# Cart defects (Ashok, TC19–TC24)

State of all: **New**. Each needs a reviewer (Krishna Kumar) and a human reproduction before it is marked Reproduced.
D01–D06 were repeated on 10 Dec 2026 by an AI agent in Krishna Kumar's visible Chrome (run `2026-12-10T071924Z_claude-in-chrome_9776264`): all six reproduced. This is supporting evidence from a second setting, not a human reproduction (deviation, disclosed in `docs/reviews/cart-TC19-TC24-review-notes.md` section 4).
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
| D18 | The cart's remove control has no name or role and sits under a second "Total" heading | TC23a, TC23b (2026-12-09T052004Z_mcp_nocommit); every cart snapshot | Low | every cart observed |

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

**D18.** In every cart, the table has two column headings named "Total"; the second one sits over the red × remove control. The accessibility snapshot exposes that control only as an empty cell (`cell ""`): no button or link role and no name. The page markup is `<a class="btn btn-danger">` without `href`, which browsers normally leave out of the keyboard Tab order. Expected (UX03 control names, UX01 keyboard access): a remove control named like "Remove Combination Pliers", reachable by keyboard, under a suitable heading. Keyboard reachability was **inferred from the markup, not tested**. Raised by Krishna's review (comment 3). Recorded as a defect at Ashok's instruction on 9 Dec 2026. Evidence: `evidence/2026-12-09T052004Z_mcp_nocommit/TC23/page-2026-12-09T05-22-41-144Z.yml` (lines 54–76), `TC23a-before-remove.png`.

**D06.** An alert "Oeps, something went wrong." appears after Add to cart, although the item is added. Misleading feedback (UX04). Evidence: snapshots in any TC folder.

## Not counted as defects

- "Home" in the header links to `#/contact` (seen while reviewing the AI cases; outside the cart cases; passed to Kartik/Krishna).
- Waits that took about 15 minutes, and the Blocked attempts in runs 2026-12-08T215321Z_mcp_nocommit (TC21, TC23, TC24) and 2026-12-08T234209Z: the Mac went to sleep (`pmset` log). Environment problem, not application behaviour.

# Filter, sort and usability defects (Krishna Kumar, TC13–TC18, UX01–UX06, CMP03)

**Numbering D07–D11 agreed by Ashok (9 Dec 2026).** State of all: **New**. Each needs a reviewer (Kartik) and a human reproduction (MV03 covers filtering and sorting) before it is marked Reproduced.
Environment as above; MCP runs on `claude-opus-5-5` and `claude-sonnet-5-5`, 9 Dec 2026. Severity follows PRD 13.2 as the cart defects do: wrong results the user asked for = Medium, cosmetic or unclear = Low.

| ID | Title | Cases (run) | Severity | Seen |
|---|---|---|---|---|
| D07 | Every sort option gives the reverse order | TC16, TC17a–c, TC18a–b (2026-12-09T173114Z_mcp_bdf1736, 2026-12-09T172941Z_mcp_eb6ebaf-dirty); TC16, TC17a–b (2026-12-09T181036Z_mcp_49ef5d1-dirty); CMP03 in Cypress (4 runs) and Selenium (3 runs), all Fail; UX03 | Medium | every sort, 2 models, 3 tools |
| D08 | The price range has no effect on the listing | TC15a, TC15b (2026-12-09T173114Z_mcp_bdf1736, 2026-12-09T181036Z_mcp_49ef5d1-dirty); UX03 | Medium | 4 children, 2 models |
| D09 | The brand filter lists rental products that the unfiltered listing hides | TC14a (2026-12-09T175959Z_mcp_b493768-dirty) | Low until the requirement is read | 1 child (also seen in the first run, which passed it against the API's own filter) |
| D10 | Categories › "Chainsaws" opens a 404 page | UX02 (2026-12-09T174518Z_mcp_1438621-dirty) | Medium | 1 |
| D11 | "Show only eco-friendly products" changes nothing | UX03 (2026-12-09T174518Z_mcp_1438621-dirty) | Medium | 1 |

## Details

**D07.** Steps: on `#/`, choose "Price (Low - High)" in the sort list (headed "Sorth"). Expected (TC16, K1): prices never decrease, first product Phillips Screwdriver $4.92. Actual: $125.23, $119.24, $100.79, … down to $4.92 on page 3, the exact reverse. The same holds for "Price (High - Low)", "Name (A - Z)" and "Name (Z - A)", with or without a category filter, in either order of actions (TC18a/b). The site's code pairs each label with the opposite value: Name (A - Z) = `name,desc`, Name (Z - A) = `name,asc`, Price (High - Low) = `price,asc`, Price (Low - High) = `price,desc` (`<select data-test="sort">`, read 9 Dec). Evidence: `evidence/2026-12-09T172941Z_mcp_eb6ebaf-dirty/TC16/TC16.png` ("Price (Low - High)" selected, $125.23, $119.24, $100.79 first); second run `evidence/2026-12-09T181036Z_mcp_49ef5d1-dirty/TC16/TC16.png`; CMP03 screenshots and `error.txt` in the Cypress and Selenium run folders.

**D08.** Steps: on `#/`, read the listing with the slider at its default 1–100; then move the upper handle to 50 with the arrow keys and go to page 3 (at 1–50 every price on page 1 is already $48.41 or less, so page 1 alone cannot show the defect). Expected (TC15a/b, K3): only products priced within the shown range. Actual: all 26 products in both states, including $100.79–$125.23 at 1–100 and seven products above $50 at 1–50. The listing re-renders after the handle moves but its content does not change. Evidence: `evidence/2026-12-09T173114Z_mcp_bdf1736/TC15/TC15b-page3.png` (slider 1–50, page 3 shows $58.48–$125.23).

**D09.** Steps: tick "Brand name 1". Expected (TC14a): the 24 Brand name 1 products of the catalogue (`GET /products`). Actual: 27, including Excavator $136.50, Bulldozer $147.50 and Crane $153.50 (`is_rental=1`), which never appear in the unfiltered listing. The three are also labelled "Out of stock". Whether rentals belong in a brand filter is a requirement question; if they do not, the filter is wrong, and if they do, the unfiltered listing is. Evidence: page snapshots `evidence/2026-12-09T175959Z_mcp_b493768-dirty/TC14/page-2026-12-09T18-01-02-672Z.yml` and `page-2026-12-09T18-01-04-692Z.yml` list the rentals; `TC14a.png` shows only the ticked filter. The finding came from Kartik's review of TC13–TC18, so it still needs an independent confirmation.

**D10.** Steps: open the header "Categories" menu and click "Chainsaws". Expected: a category page. Actual: `#/chainsaws` with "404 Error / Page Not Found"; the other category links use `#/category/…`. Evidence: `evidence/2026-12-09T174518Z_mcp_1438621-dirty/UX02/UX02-2.png`.

**D11.** Steps: tick "Show only eco-friendly products". Expected: only products marked ECO. Actual: the listing is unchanged; with the box ticked, page 3 lists the four Cordless Drills, none with an ECO badge. The API matches: `GET /products?is_eco_friendly=1` returned all 26 products on 9 Dec although 19 are flagged eco-friendly, and `is_eco_friendly=0` also returns all 26, so the API ignores the parameter in both directions. This points to the server, without establishing the cause. Not covered by TC13–TC18 (a stated gap); found by UX03. Evidence: `evidence/2026-12-09T174518Z_mcp_1438621-dirty/UX03/UX03-4.png`.

Usability issues of Minor severity (spelling, unnamed controls, missing loading indicator) stay in `docs/test-cases/usability-UX01-UX06.md` and are not listed here.

# Search and product-details defects (Karthik, TC01–TC12, CMP01)

**Numbering D12–D17 awaits Ashok's confirmation**; D18 was numbered after them (PR #38). These were SD01–SD06 in the draft `results/defects-search-details.md` (merged in #15), now numbered after D11. State of all: **New**. Each needs a reviewer (Dereck) and a human reproduction before it is marked Reproduced.
Environment as above. MCP runs: TC01–TC12 on `claude-opus-5-5` (`2026-12-09T175520Z_mcp_82d5362`); TC09 rerun on `claude-sonnet-5-5`. Severity follows the same reading as D07–D11: wrong results the user asked for = Medium, cosmetic or unclear = Low. Requirement IDs are local labels (SE*, PD*) except FR03; see the traceability note in the case files.

| ID | Title | Cases (run) | Severity | Seen |
|---|---|---|---|---|
| D12 | Searching "hammer" misses Sledgehammer, while "ham" finds it | TC03b (2026-12-09T175520Z_mcp_82d5362); TC03a for contrast | Medium | 1 child; also in design checks and the API search |
| D13 | A multi-word search lists products matching any one word ("Thor Hammer" → 6 hammers) | TC01, TC02 (2026-12-09T175520Z_mcp_82d5362); CMP01 in Cypress (2026-12-09T181112Z_cypress_4c66f26-dirty) and Selenium (2026-12-09T181148Z_selenium_4c66f26-dirty), both Fail | Low until S1 is confirmed | 2 children, 3 tools |
| D14 | Searching "%" does nothing: no caption, no message, unfiltered listing | TC05b (2026-12-09T175520Z_mcp_82d5362) | Low | 1 |
| D15 | Submitting an empty search after a search keeps the old results | TC06b (2026-12-09T175520Z_mcp_82d5362) | Low | 1 |
| D16 | An unknown product ID shows an empty page with no "not found" message | TC07b (2026-12-09T175520Z_mcp_82d5362) | Low | 1 |
| D17 | The "+" and "−" quantity buttons do not change the quantity | TC08a, TC08b (2026-12-09T175520Z_mcp_82d5362) | Medium | 2 children; also in design checks |

## Details

**D12.** Steps: on `#/`, type `hammer` in the search field, click the search button (labelled "Serch"), wait 3 s. Expected (TC03b, SE1, S1): the 7 catalogue products whose name contains "hammer", Sledgehammer included. Actual: "6 products found for 'hammer'"; Sledgehammer is missing. Searching `ham` lists all 7 (TC03a), so the product is searchable. While designing the cases, the API's `/products/search?q=hammer` also returned 6, so the cause is probably server-side; not established. Evidence: `evidence/2026-12-09T175520Z_mcp_82d5362/TC03/TC03b.png`.

**D13.** Steps: search `Thor Hammer` (TC01) or `thor hammer` (TC02). Expected (S1: the name contains the whole term): Thor Hammer only. Actual: 6 products: Thor Hammer first, then Hammer, Claw Hammer with Fiberglass Handle, Court Hammer, Claw Hammer with Shock Reduction Grip, Claw Hammer. CMP01 gives the same 6 in Cypress and Selenium. **A defect only if the team confirms S1**; if a multi-word search may match any word, this is expected behaviour, but D12 still stands, since "hammer" then still misses Sledgehammer. Evidence: `evidence/2026-12-09T175520Z_mcp_82d5362/TC01/TC01.png`; CMP01 `error.txt` and screenshots in the Cypress and Selenium run folders.

**D14.** Steps: search `%`. Expected (TC05b, SE1, SE3): caption "Searched for: %" and a "no products found" message (no catalogue name contains "%"). Actual: the field shows `%`, but there is no caption and no message, and the unfiltered first page (pages 1–3) stays listed. Whether a request was sent is unknown; the agent could not read network or console. While designing, `<b>x</b>` behaved the same. Evidence: `evidence/2026-12-09T175520Z_mcp_82d5362/TC05/TC05b.png`.

**D15.** Steps: search `Pliers` (4 results); clear the field; click the search button; wait 3 s. Expected (TC06b, SE4): the unfiltered listing, no caption. Actual: "Searched for: Pliers" and the same 4 results stay. The reset button ("X") does restore the listing (TC06a), so there is a workaround. Evidence: `evidence/2026-12-09T175520Z_mcp_82d5362/TC06/TC06b.png`.

**D16.** Steps: open `#/product/999999` directly. Expected (TC07b, assumption D5): a visible "not found" message. Actual: no product data (correct), only the header, an empty "Reltded products" section and the footer; nothing tells the user the product does not exist. The console error count rose from 4 to 8 (messages not read). Evidence: `evidence/2026-12-09T175520Z_mcp_82d5362/TC07/TC07b.png`.

**D17.** Steps: open Combination Pliers; click "+" once (TC08a), or type 3, press Tab, and click "−" once (TC08b). Expected (PD2, D2): 2 in both. Actual: the quantity stays 1 and 3. Typing a quantity works (TC09, TC12), so there is a workaround. Also seen with a scripted click while designing the cases. Evidence: `evidence/2026-12-09T175520Z_mcp_82d5362/TC08/TC08a.png`, `TC08b.png`.

Seen in the same runs and not listed here: "Reltded products", the "Serch" button and "Add to favourites" covering part of "Add to cart" (usability, see UX01–UX06); the cart line total `$00.00` in TC12 (D02); "Home" linking to `#/contact` (noted above); the Slip Joint Pliers card without an image on the listing while its details page has one (to check by hand).
