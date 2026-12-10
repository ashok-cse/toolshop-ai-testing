# Review notes: cart cases TC19–TC24 and defects D01–D06

Reviewer: Krishna Kumar. **Status: signed off 10 Dec 2026, except the reproduction by hand.** Assumption decisions made on 9 Dec (section 1). The decisions, the evidence check of the verdicts (section 3) and the defect reproduction (section 4) were done with AI and adopted at Krishna Kumar's decision, as Ashok did with the P02 rubric scores; this is disclosed under PRD 9.1. No defect has been reproduced by hand, so all stay New. This sign-off is not a human review record (
pm run review) of the run results.
These notes check the recorded evidence against the claims in `docs/test-cases/cart-TC19-TC24.md`, `results/runs/` and `results/defects.md`. They were prepared with AI assistance (disclose under PRD 9.1). Each box is ticked only by the reviewer, after looking at the evidence.
Nothing was rerun against the website for these notes; they are based only on the stored evidence.

## 1. Assumptions C1–C6

| ID | What the evidence shows | Suggested decision | Decision (Krishna) |
|---|---|---|---|
| C1 | In every cart screenshot the badge equals the sum of the quantities (TC20a: 2, TC21b: 5, TC23a: 3). After SET(0) the badge disappeared (TC24a.png). | Confirm | [x] confirm |
| C2 | Not shown in any MCP evidence, but the site's own code (`main-*.js`, read 9 Dec) renders the cart field as `type="number" min="0" max="10"`. So 10 is the upper limit, and `min="0"` explains why 0 is accepted (D04). No value above 10 was tried. | Confirm; cite `min="0"` in D04. Check the product-page field in DevTools too | [x] change: valid quantities are 1–10; **a value above 10 is either rejected (previous quantity kept) or lowered to 10**, as long as quantity, total and badge agree. Reason: FR12 asks only that invalid quantities do not produce invalid totals or negative quantities. Settles TC24c (see below) |
| C3 | Every cart total agrees with unit price × quantity (5 × 14.15 = 70.75; 2 × 14.15 + 12.01 = 40.31). Line totals do not (D02). | Confirm | [x] confirm |
| C4 | Not a property of the site; it is the requirement as the team reads FR09. D01 depends on it entirely. | Confirm only if the FR09 text says that quantities add up; otherwise D01 is not a defect | [x] confirm: FR09 reads "Repeated addition updates aggregate product quantity without losing items or double-counting totals" (`prompts/P02-refinement/v1-prompt.md`), so quantities add up and D01 stands |
| C5 | Either outcome for 0 is accepted, which is reasonable. For -1 only "restore" is accepted; an error message without restoring would fail TC24b. | Confirm, or also accept "a visible error message" for -1 | [x] confirm as written (FR12: no negative quantities) |
| C6 | Never observed: removal never worked (D03), so no empty cart was reached after adding items. | Check by opening the cart link in a new guest session in a normal browser; if no message appears, decide whether E8 still applies | [x] confirm: a fresh session opening `#/checkout` (9 Dec 2026, 19:21 UTC, AI agent in a visible Chrome 159) shows "The cart is empty. Nothing to display.", no rows and no badge (`docs/reviews/cart-C6-empty-cart.jpg`). E8 applies |

**TC24c decision.** With C2 as changed, lowering 11 to 10 is an acceptable rejection: run `2026-12-09T185627Z_mcp_8505d9e` shows quantity 10, total $141.50 (= 10 × $14.15) and badge 10, all consistent (TC24c.png). TC24c should therefore be **Pass**, not Fail. This widens the expected result *after* the result was seen; the reason is the FR12 text, and the change is disclosed in the report. The silent change (no message that 11 was too many) is a usability note for UX04, Minor, not a cart defect. The verdict change still needs a reviewer record (`npm run review`), and Ashok updates the case file.

## 2. Test design comments

1. **The upper invalid boundary is missing.** TC21c tests 10, but nothing tests 11. Boundary value analysis needs the value just outside the valid range. Suggest adding **TC24c: ADD(P1,3); CART; SET(11)**, expected "rejected" (E1, E2, E5, E6 for P1×3). Add it after C2 is settled.
2. Non-numeric or decimal input (for example `2.5`) is not covered. It is optional; record it as a gap if it is left out.
3. The case table calls the remove control a "red remove button", but its column header in the cart reads "Total", the same as the line-total column (see any cart screenshot). This could be added as a low-severity UI observation (D07?), or left out.
4. The data rules differ: the comparison fixture uses the API ("stock > 0 and is_rental = 0"), while the cart cases use "not labelled Out of stock". Both chose Combination Pliers in every run, so this is not a problem now, but the report should mention it.

## 3. Verdicts: evidence check

| Child | Recorded verdict | Evidence agrees? | Note |
|---|---|---|---|
| TC19 | Pass | Yes (TC19.png, run 215321Z) | The pilot run 215220Z has no screenshots ("missing screenshots" in its notes); count only 215321Z |
| TC20a | Fail | Yes: TC20a.png shows qty 2, total $28.30, badge 2 | Depends on C4 |
| TC20b | Fail | Yes: TC20b.png shows Combination Pliers qty 1 and Pliers qty 1, line totals $00.00, total $26.16, badge 2 | Depends on C4 |
| TC21a–c | Fail (E4 only) | TC21b.png checked: qty 5, line $00.00, total $70.75, badge 5 | Fails only through D02; all other checks pass |
| TC22 | Fail (E4 only) | Yes: TC22.png shows Combination Pliers qty 2 and Pliers qty 1, line totals $00.00, total $40.31, badge 3 | Same as TC21 |
| TC23a | Fail | TC23a.png: both lines still present, total $40.31, badge 3. The P1 remove button is drawn darker (hover/focus state), which suggests that the click did reach the button | Reproduce by hand (see D03) |
| TC23b | Fail | Yes: TC23b.png shows the Combination Pliers line still present, qty 2, total $28.30, badge 2, no empty-cart message | As in TC23a, the row and its remove button are drawn in the hover state |
| TC24a | Fail | Yes: TC24a.png shows qty 0, total $0.00, cart icon gone, line still shown | |
| TC24b | Fail | Yes: TC24b.png shows qty field -1, line total $00.00, total $42.45, badge 3, no message | "Proceed to checkout" has a focus ring; the transcript has no click on it (Tab moved focus there), so the rule was kept |

All nine screenshots have now been compared with the recorded results (TC20b, TC22, TC23b and TC24b added on 9 Dec, AI-assisted). Before ticking "Every cart verdict reviewed by a person", open them yourself.

On 10 Dec the six screenshots of the counted runs that the table does not cover were also compared with their records (AI-assisted, at Krishna Kumar's decision): TC21a.png (quantity 1, total $14.15, badge 1), TC21c.png (quantity 10, total $141.50, badge 10), TC23a-before-remove.png (P1 ×2 and P2 ×1, total $40.31, badge 3), TC23a-p1-row.png (P1 quantity 2, line total $00.00), TC23b-before-remove.png (P1 ×2, total $28.30, badge 2), all in run 2026-12-09T052004Z_mcp_nocommit; and TC22-after-add-p1.png in run 2026-12-08T215321Z_mcp_nocommit (product page, quantity 2, badge 2). All agree. Screenshots of the unfinished attempts in run 2026-12-08T215321Z (TC21a, TC21b, TC23a) do not carry a counted verdict and were not compared.

Also visible in every cart screenshot: the header logo is a broken image (the console logs a 404 for `/broken.png`). Not a cart defect; recorded under UX01–UX06.

## 4. Defects

| ID | Evidence consistent? | Comment | Reproduced by hand (Krishna) |
|---|---|---|---|
| D01 | Yes | Valid only if C4 is confirmed. The title says "replaces"; the text correctly says that the cause is not established | [ ] |
| D02 | Yes, in every cart screenshot | The value is also badly formatted (`$00.00`, not `$0.00`); worth noting in the report | [ ] |
| D03 | Yes | The hover state in TC23a.png and the scripted triage both point to a real defect, not a missed click | [ ] |
| D04 | Yes | Severity High is reasonable: the item remains in the cart at $0.00 | [ ] |
| D05 | Yes (TC24b.png) | Medium is reasonable | [ ] |
| D06 | Snapshots only | Low is reasonable | [ ] |

**AI-driven reproduction, 10 Dec 2026 (deviation, not a reproduction by hand).** At Krishna Kumar's decision, as for MV04, an AI agent repeated the steps of D01–D06 in Krishna's real, visible Chrome (run `2026-12-10T071924Z_claude-in-chrome_9776264`, Chrome 159, Windows 11, new tab with an empty cart). All six reproduced: after adding P1 ×1 then ×2 the cart showed quantity 2, total $28.30, badge 2 (D01); every line total read $00.00 (D02); one click on the red ×, which hit-tests to the control, changed nothing (D03); quantity 0 left the line at 0 with total $0.00 and the cart link gone, no message (D04); -1 was kept in the field with total $42.45 and badge 3, no message (D05); "Oeps, something went wrong." appeared after a successful add (D06). The boxes above stay empty: they are for a person's own reproduction, and the defects stay New until then.

Record-keeping issues to fix before `npm run report:summary` is final:

- In every run record in `results/runs/`, `defect_ids` is `[]`, including the failed children. The defect links exist only in `cart-TC19-TC24.md` and `defects.md`.
- `reviewer` is `null` everywhere. Fill it in once the review is actually done. The run files are append-only records, so agree with Ashok whether to edit them or to add review records.

## 5. Sign-off

- [x] All assumption decisions above made (9 Dec 2026, AI-proposed, adopted by Krishna Kumar); `cart-TC19-TC24.md` still to be updated by Ashok
- [x] Screenshots that were not checked here opened and compared (10 Dec 2026, AI-assisted at Krishna Kumar's decision: the six remaining screenshots of the counted runs, see the end of section 3; all agree with their records)
- [ ] Defects reproduced by hand in a normal browser, with date and browser noted (not done; replaced by the AI-driven run of 10 Dec in section 4, a disclosed deviation)
- [x] Status line at the top dated (10 Dec 2026)
