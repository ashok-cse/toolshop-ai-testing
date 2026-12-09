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
