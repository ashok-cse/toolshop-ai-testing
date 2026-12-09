# Author response: cart review notes (draft for Ashok)

Responds to `docs/reviews/cart-TC19-TC24-review-notes.md` (Krishna Kumar). Prepared with AI assistance (disclose under PRD 9.1); **adopted at Ashok's instruction on 9 Dec 2026**.

## 1. Assumptions C1–C6

No author action until Krishna ticks the decisions. Then I update `cart-TC19-TC24.md`. If C4 is rejected, D01 is withdrawn and TC20a/b are reclassified as "unclear requirement".

## 2. Test design comments

| # | Comment | Response | Status |
|---|---|---|---|
| 1 | The upper invalid boundary 11 is missing | Agreed. TC24c is added below as **proposed**, and will be run once C2 is confirmed | Waiting for C2 |
| 2 | Decimal and non-numeric quantities | Left out on purpose; recorded as gap G1 below. Kartik's product page notes show 2.5 becoming 2 there, so the cart field may behave differently, which is worth a later case | Done |
| 3 | The remove column is headed "Total" | Recorded as **D18 (Low)**. The snapshot also shows that the remove control has no name or role, which makes it more than a cosmetic heading problem | Done |
| 4 | The comparison script and the cart cases choose their product by different rules | Agreed. Both selected Combination Pliers in every run, and the report will say so (chapter 9 and section E of `report/sections/ashok.md`) | Report text to add |

### Proposed TC24c (not yet in the case table)

| ID | Req. | Steps | Expected | Technique |
|---|---|---|---|---|
| TC24c | FR12 | ADD(P1,3); CART; SET(11) | E1, E2, E5, E6 for P1×3 (rejected), assuming C2 (1–10) | Invalid; just above the maximum |

Run it with `MCP_MODEL=claude-opus-5-5`, so that it matches the model of the other cart runs, which predate the Sonnet default.

### Gaps (to add to the case file)

| ID | Gap |
|---|---|
| G1 | Decimal (2.5), empty and non-numeric quantities in the cart field are not tested |
| G2 | Values above 10 reached by repeated adds from the product page (which allows 99) are not tested |

## 3. Verdicts

- **TC19 pilot:** agreed. Pilot run `2026-12-08T215220Z_mcp_nocommit` is to be marked **superseded** with a review record; only `215321Z` counts for TC19. The three comparison runs of TC19 on 9 Dec are CMP04 measurements, not separate TC19 verdicts.
- The remaining verdicts await Krishna's review. Krishna records it with `npm run review` (`results/reviews/README.md`).

## 4. Record keeping

The empty `defect_ids` and `reviewer: null` in the run records are now handled by **review records** (`results/reviews/`), so run records stay unedited:
- the reviewer adds a `reviewer` record for each child, with its classification and defect IDs;
- as author, Ashok can add `author` records that link D01–D06 to the failing children. Only reviewer records count as reviewed;
- `npm run report:summary` shows the recorded verdict, the verdict after review and the defects side by side.

Author defect links (Ashok adds them with `npm run review -- --role author ...`; they are not added automatically):

| Run | Child | Defects |
|---|---|---|
| 2026-12-08T215321Z_mcp_nocommit | TC20a, TC20b | D01 |
| 2026-12-08T215321Z_mcp_nocommit | TC22 | D02 |
| 2026-12-09T052004Z_mcp_nocommit | TC21a, TC21b, TC21c | D02 |
| 2026-12-09T052004Z_mcp_nocommit | TC23a, TC23b | D03 |
| 2026-12-09T052004Z_mcp_nocommit | TC24a | D04 |
| 2026-12-09T052004Z_mcp_nocommit | TC24b | D05 |
