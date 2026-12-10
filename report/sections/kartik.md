# Report sections: Karthik (draft 1)

**Status: draft.** The figures come from the records in `results/runs/` and `evidence/`. Verdicts are not yet reviewed by a person; update this draft after that review. MV03 was not done by hand (see section F). AI assistance was used to draft the cases, the execution prompt, the comparison code, the review notes and this text; disclose it in the report's method section (PRD 9.1).

## A. Search and product-details test design (TC01–TC12)

Twelve cases with 22 child cases cover product search (TC01–TC06, `docs/test-cases/search-TC01-TC06.md`) and the product details page (TC07–TC12, `docs/test-cases/product-details-TC07-TC12.md`).

**Requirements.** The PRD's search and details requirements were not in the repository, so the cases cite local working requirements: SE1–SE4 for search (matching, case and spaces, the no-match message, clearing) and PD1–PD6 for details (agreement with the listing, the +/− buttons, typed quantities, out of stock, related products, adding the chosen quantity). Only PD1 is mapped to a PRD ID (FR03). Each case table has a separate "PRD ID" column, and records list only confirmed IDs; no ID was guessed (PR #21, after Dereck's review).

**The oracle comes from the catalogue, not from the feature under test.** For search, the expected set for each term was built from the full catalogue (`GET /products`, all pages, 26 products on 9 Dec) with one stated rule, S1: a product matches when its name contains the whole term, ignoring case and surrounding spaces. Using the site's own search endpoint as the oracle would have hidden any search fault. The sets are written into the case file before the run, so the agent compares against fixed values and never opens the API.

Assumptions are stated with the cases and await team confirmation: S1–S3 for search (match rule, catalogue date, all results on one page) and D1–D6 for details (price formatting, step of the +/− buttons, valid range 1–99 from the field's own `min`/`max`, related products in the same category, a visible "not found" message, badge = sum of quantities).

Techniques:
- equivalence partitions: an exact name, a partial term, a term with no match, a special character (`%`), an empty search;
- case and surrounding spaces as separate children (`Thor Hammer` / `thor hammer`);
- boundary values for the quantity: 0, -1, 1, 99, 100 (TC08c, TC09a–d);
- an out-of-stock product as a negative partition (TC10), an unknown product ID (TC07b);
- first and last related product (TC11a/b), so that a list that works only for its first item is caught;
- one end-to-end check that the chosen quantity reaches the cart, stopping at the "Cart" step (TC12; no checkout).

**Checks are observable.** Each child lists numbered checks (E1–E8 for search, E1–E16 for details), each naming what must be seen on the page. Section C shows where two of them were still too weak.

What I saw while designing the cases (for example, that `hammer` misses Sledgehammer) is kept in the case files as design notes, and the runner cuts the file before those notes, so the agent did not see our expectations of failure.

## B. Search and product-details results

MCP execution, 9 December 2026, run `2026-12-09T175520Z_mcp_82d5362` (`claude-opus-5-5`, one session per case, 12 sessions). TC09 was rerun after review in `2026-12-09T181351Z_mcp_590fcef` (`claude-sonnet-5-5`).

| Case | Verdict | Observation |
|---|---|---|
| TC01 | Fail | `Thor Hammer`: 6 products, Thor Hammer and 5 other hammers |
| TC02 | Fail | `thor hammer`: same 6 |
| TC03a | Pass | `ham`: all 7 hammers |
| TC03b | Fail | `hammer`: 6 of 7; Sledgehammer missing |
| TC04 | Pass | No match: "0 products found", no cards |
| TC05a | Pass | `  Thor  ` (surrounding spaces): Thor Hammer only |
| TC05b | Fail | `%`: no caption, no message, unfiltered listing stays |
| TC06a | Blocked | Reset restored the listing; the agent could not read the empty field |
| TC06b | Fail | Empty search after `Pliers`: old results stay |
| TC07a | Blocked | Name, price and description agree; the agent could not tell whether the image rendered |
| TC07b | Fail | `#/product/999999`: empty page, no "not found" message |
| TC08a | Fail | "+" once: quantity stays 1 |
| TC08b | Fail | 3, then "−" once: quantity stays 3 |
| TC08c | Pass | "−" at 1: stays 1 (weak, see below) |
| TC09a–d | Pass | 0 and -1 become 1, 99 kept, 100 becomes 99; the cart badge then matches (rerun) |
| TC10 | Pass | Out of stock shown, "Add to cart" disabled |
| TC11a–b | Pass | First and last related products open their own pages, same category |
| TC12 | Pass | Quantity 3 reaches the cart (the line total `$00.00` is cart defect D02) |

Of 22 child cases, 12 passed, 8 failed and 2 were Blocked. As with the cart and filter cases, failures are expected on a site built with deliberate bugs; they are spread over search matching, empty and special inputs, the details page for an unknown ID, and the +/− buttons.

**The two Blocked results are a limit of the agent's view, not of the site.** The agent reads the page through an accessibility snapshot. It could not see the value of an empty search field (TC06a, check E6) or whether an image had loaded (TC07a, E4). In both cases the screenshot it saved shows the expected state (an empty field; the product image), so after human review both should become Pass. The checks will be reworded so that they name something in the snapshot.

**TC08c was a weak pass.** "−" at 1 left 1, as required, but TC08b shows that "−" does nothing at all, so the case did not show that the minimum is enforced. It was replaced by a case that types 2 and presses "−" twice; in the rerun it fails on the first step (D17), as a broken "−" should make it.

**Rewording the two Blocked checks did not help** (rerun `2026-12-09T185610Z_mcp_85ecf61`, Sonnet, $0.55 for three sessions). The checks now asked the agent to judge from a screenshot, but in this runner the screenshot tool saves the image without returning it to the agent, so TC06a and TC07a were Blocked again; TC07a's agent also tried a page script to read the image state, which the runner refused. The lesson for the method: an agent that sees the page only as an accessibility snapshot cannot judge visual properties, and those checks need a person or a runner that returns images. The other children of TC06–TC08 repeated their first-run verdicts on a second model.

Cost and time (the whole agent session): $0.19–$0.56 per session, $3.98 for the 12 Opus sessions, and $0.27 for the Sonnet TC09 rerun; 24–92 s per session, with 8–59 browser calls.

## C. Defects D12–D17

The failures come from six defects, recorded in `results/defects.md` (state New, numbers to be agreed with Ashok, PR #22):

| Defect | Fault | Cases | Severity |
|---|---|---|---|
| D12 | Searching "hammer" misses Sledgehammer, while "ham" finds it | TC03b | Medium |
| D13 | A multi-word search lists products matching any one word | TC01, TC02, CMP01 | Low until S1 is confirmed |
| D14 | Searching "%" does nothing | TC05b | Low |
| D15 | An empty search after a search keeps the old results | TC06b | Low |
| D16 | An unknown product ID shows no "not found" message | TC07b | Low |
| D17 | The "+" and "−" buttons do not change the quantity | TC08a, TC08b | Medium |

D13 depends on the match rule: if the team decides that a multi-word search may match any word, it is expected behaviour, but D12 still stands, since "hammer" still misses Sledgehammer. Severity uses the same reading as D01–D11: wrong results the user asked for are Medium, unclear or cosmetic ones Low.

Seen in the same runs and left to their owners: "Reltded products" and "Serch" (usability, UX01), and "Add to favourites" partly covering "Add to cart".

## D. Review and corrections

**My cases, reviewed by Dereck** (PR #15). Three points changed the work:

1. **CMP01 gave a false pass.** The first version searched for one product's name and passed if that name was among the results. Six runs (Cypress and Selenium) passed, although the search also listed five other hammers. CMP01 now reuses TC01's input and checks the complete expected set from the catalogue through one shared oracle (`lib/search-oracle.mjs`, seven unit checks in `tests/search-oracle.test.mjs`, one of them the old false pass). Both tools now fail, as the agent did. The six Pass records are kept, not deleted.
2. **TC09 accepted a message as rejection.** E6 now requires that after Tab the field shows a whole number from 1 to 99, not the typed value, and a new check E16 requires the cart badge to equal that number after "Add to cart". The rerun passed all four children; in TC09d the "Oeps, something went wrong." alert partly hid the badge, which the agent reported.
3. **Traceability.** Local labels and PRD IDs were mixed. They are now in separate columns, and older records are explained, not rewritten (PR #21).

**Krishna's cases, reviewed by me** (`docs/reviews/filter-sort-TC13-TC18-review-notes.md`, PR #14). The filter cases read their expected sets from the API's own filters, which are part of what is under test. With sets built from the full catalogue, Krishna's rerun changed TC14a from Pass to Fail: the brand filter lists three rental products that the unfiltered listing hides (D09). This is the clearest case in the project of a review catching an oracle that a pass had hidden, and it is the same lesson as CMP01 above, found in each other's work.

**Krishna's defects D07–D11, reviewed by me** (`docs/reviews/defects-D07-D11-review-notes.md`, PR #27). All cited records and evidence exist, and all five defects still occurred on the live site on 9 Dec. Suggested changes: a D07 screenshot that shows the chosen sort option, "go to page 3" in D08's steps, evidence for D09 that shows the rentals (and an independent check, since D09 came from my own review), and the API fact for D11.

## E. CMP01 comparison (search by exact name)

CMP01 reuses TC01: search `Thor Hammer`, expect only Thor Hammer. All three tools gave the same verdict after the fix: Fail (D13).

| | Cypress | Selenium | MCP agent (TC01) |
|---|---|---|---|
| Run | `2026-12-09T181112Z_cypress_4c66f26-dirty` | `2026-12-09T181148Z_selenium_4c66f26-dirty` | `2026-12-09T175520Z_mcp_82d5362` |
| Verdict | Fail | Fail | Fail |
| Timed run | 17.2 s | 16.6 s | 34 s |
| What the time covers | Catalogue read, search, the 15 s retry before failing | Catalogue read, search, its retry | Whole agent session |
| Cost per run | None | None | $0.22 (Opus) |
| Steps | Fixed | Fixed | 10 browser calls |
| Evidence | Screenshot, error with actual names | Screenshot, actual-vs-expected list | Transcript, snapshots, screenshot, names and prices in order |

The figures describe these runs only. The scripts' times are mostly the wait for a condition that never came true; the earlier, lenient versions finished in 1.7–14.7 s because they passed. The main result is not speed: a weak oracle let both scripts pass for six runs, while the agent, given a case with a complete expected set, failed correctly on its first run. A script is only as strict as its assertion; the agent is only as strict as its case.

## F. Limitations

- Every verdict awaits human review. Each case was run once (TC09 twice), headless, in Chrome at 1280×900.
- The expected results depend on S1–S3 and D1–D6, which are not yet confirmed by the team, and on the catalogue of 9 Dec; the shop's data is shared and changed during the project.
- Only PD1 has a PRD ID. The others are local labels until the PRD mapping is confirmed.
- The agent could not read empty field values or image loading from the accessibility snapshot (TC06a, TC07a), even when the check named a screenshot, and could not read the browser console or network, so D14 does not say whether a request was sent.
- Two models were used: Opus for TC01–TC12, Sonnet for the TC09 and TC06–TC08 reruns. The model is recorded in each record's `tool` field.
- Two cited runs end in `-dirty`: files had uncommitted changes when they ran. The exact prompt is saved with each run.

- **MV03 is not manual verification.** At my decision, as for MV01 and MV04, it was replaced by an AI-driven run of TC16 in my real, visible Chrome (`2026-12-09T184819Z_claude-in-chrome_6512812`): with "Price (Low - High)" selected, the 26 products ran $125.23 → $4.92 over three pages, the exact reverse of the expected order, and the option stayed selected. This is a deviation from the PRD's requirement of a person's own input, disclosed here. It confirms D07 in a fourth setting (headless MCP on two models, Cypress, Selenium, visible Chrome), but not what a person sees.
- My defect links for TC01–TC08 and CMP01 are labelled AI-assisted records (`results/reviews/ai-check-for-karthik.jsonl`), not human reviews.

*To add:* the human review of the TC01–TC12 records.

## Figure

Suggested search/details screenshot for the report (`report/ASSEMBLY.md`): `evidence/2026-12-09T175520Z_mcp_82d5362/TC03/TC03b.png`, "6 products found for 'hammer'" without Sledgehammer (D12). Alternative: `TC07/TC07b.png` (D16, empty page for an unknown product).
