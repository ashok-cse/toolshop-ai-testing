# Review notes: defects D07–D11 (filter, sort, usability)

Reviewer: Karthik. **Status: draft. The decisions below are not made yet.**
Reviewed: the "Filter, sort and usability defects" section of `results/defects.md`, as merged in PR #20.
Prepared with AI assistance (disclose under PRD 9.1). Each box is ticked only by Krishna (author) or Ashok (numbering) after reading the evidence.
On 9 Dec 2026 every cited run record and evidence file was opened, the cited screenshots were looked at, and the main facts were rechecked on the live site (headless Chrome, guest) and the API. These are review checks, not a human reproduction; MV03 is still to be done by hand.

## 1. Evidence check

All five evidence paths exist, and every cited run record says what the table claims.

| ID | Cited records agree? | Screenshot shows the defect? | Rechecked live, 9 Dec |
|---|---|---|---|
| D07 | Yes. CMP03 counts are right: Cypress 4 runs (171457Z, 173415Z, 181112Z, 181603Z), Selenium 3 (170015Z, 173443Z, 181626Z), all Fail | Partly: `181036Z…/TC16/TC16.png` is scrolled to the bottom of page 1, so the chosen sort option is not visible | Yes: the four options pair each label with the opposite value |
| D08 | Yes (TC15a/b in both runs) | Yes: `TC15b-page3.png` shows the slider at 1–50 and $58.48–$125.23 on page 3 | Yes: slider 1–50, listing unchanged |
| D09 | Yes (TC14a Fail in 175959Z; Pass against the API filter in 173114Z) | **No**: `TC14a.png` shows only the filter panel with "Brand name 1" ticked, not the rental products | Yes: `by_brand=1` returns 27 |
| D10 | Yes (UX02) | Yes: `UX02-2.png` shows "404 Error / Page Not Found" (the URL is not visible; the record gives `#/chainsaws`) | Yes: "Chainsaws" links to `#/chainsaws`; the other categories use `#/category/…` |
| D11 | Yes (UX03) | Yes: `UX03-4.png` shows the box ticked and the four Cordless Drills without ECO badges on page 3 | Yes: page 1 is identical with the box ticked |

## 2. Per defect

| ID | Agree? | Suggested change | Decision (Krishna) |
|---|---|---|---|
| D07 | Yes, one defect for all sort options is right; Medium agreed | Cite `evidence/2026-12-09T172941Z_mcp_eb6ebaf-dirty/TC16/TC16.png` as the main screenshot: it shows "Price (Low - High)" selected and $125.23, $119.24, $100.79 first. Keep the 181036Z one as a second run. | [ ] accept / [ ] reject |
| D08 | Yes; Medium agreed | Add to the steps: "go to page 3". With the slider at 1–50 every price on page 1 is already $48.41 or less, so page 1 alone cannot show the defect (checked live). | [ ] accept / [ ] reject |
| D09 | Yes, as "Low until the requirement is read" | Cite the page snapshots that list the rentals, `evidence/2026-12-09T175959Z_mcp_b493768-dirty/TC14/page-2026-12-09T18-01-02-672Z.yml` and `page-2026-12-09T18-01-04-692Z.yml`, or add a screenshot of page 3. The snapshots also show the rentals labelled "Out of stock"; worth one sentence. **Note:** this finding came from my review of TC13–TC18 (PR #14), so my review of it is not independent; Ashok or Dereck should confirm it. | [ ] accept / [ ] reject |
| D10 | Yes; Medium agreed | None for D10 itself; the details already name the link difference (`#/chainsaws` versus `#/category/…`). Separately, decide whether Categories › "UNDEFINED" (link `#/category/undefined`, opens "Category: Undefined" with no products) should stay "not counted" in the UX notes or become a Low defect next to D10, since it is the same menu. | [ ] keep as is / [ ] add a Low defect |
| D11 | Yes; Medium agreed | Add to the details: `GET /products?is_eco_friendly=0` also returns all 26 (checked 9 Dec), so the API ignores the parameter in both directions. That points to the server, without establishing the cause. | [ ] accept / [ ] reject |

## 3. General

1. **Run IDs ending in `-dirty`** (172941Z, 181036Z, 175959Z, 174518Z): the case or prompt files had uncommitted changes when these ran. The exact prompt is saved as `prompt.md` in each evidence folder, so the runs stay traceable; the report should say so.
2. **Blocked attempts not cited, correctly:** 175959Z TC15–TC18 ("No result block") and 181036Z TC18a/b (the Hammer checkbox was missing from Sonnet's snapshot). They should still appear as Blocked in the results chapter, with their reasons.
3. **Human reproduction:** MV03 (mine) will reproduce one of these by hand. I suggest D07 (clear, and the most children) unless Krishna prefers D08.
4. Severity follows the stated reading (wrong results = Medium, cosmetic or unclear = Low) consistently, and D12–D17 use the same reading.

## 4. Summary

D07–D11 are well supported: every record and evidence path checks out, and all five reproduce on the live site today. Before they are marked Reproduced: better D07 and D09 evidence (section 2), "go to page 3" for D08, the API sentence for D11, an independent check of D09, and the MV03 reproduction.
