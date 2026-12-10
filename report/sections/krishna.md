# Report sections: Krishna Kumar (draft 1)

**Status: draft.** The figures come from the records in `results/runs/` and `evidence/`. Verdicts are not yet reviewed by a person. MV04 and the usability confirmation were replaced by AI-driven runs in a visible browser at my decision (a deviation, disclosed in sections C and F); MV03 is Kartik's. AI assistance was used to draft the cases, prompts, runner changes and this text; disclose it in the report's method section (PRD 9.1).

## A. Filter and sort test design (TC13–TC18)

Six cases with eleven child cases cover the category, brand and price filters, the four sort options, and filters combined with a sort (`docs/test-cases/filter-sort-TC13-TC18.md`).

**The oracle comes from the API, not from the page.** The shop's data is shared and changed while we worked: categories and products were added between 8 and 9 December, and the brand chosen by our rule changed from Brand name 2 to Brand name 1. Fixed expected lists would have gone stale, so each child first reads the expected set from the API (`by_category`, `by_brand`, `between=price,…`, `sort=…`), every page, and then compares it with the listing. This assumes the API and UI use the same data (K6).

Techniques:
- equivalence partitions: one category, one brand, both combined (AND, assumption K2);
- the default state (the slider's 1–100 at page load) and one reduced upper bound;
- order checks across page boundaries, not only on page 1 (K1);
- order of actions: filter then sort, and sort then filter (TC18a/b, K5).

Exact boundary prices were not targeted: with changing data, no product can be relied on to sit exactly at a bound. Assumptions K1–K5 are listed with the cases (K6, "the API is a correct oracle", was dropped after review) and await team confirmation; the cases cite local working requirements FL1–FL4 and SO1–SO2; their PRD IDs are pending, and records made before 9 Dec evening carry the placeholders `FR-F?`/`FR-S?`, which are not mappings.

## B. Filter and sort results

First MCP execution, 9 December 2026 (runs `2026-12-09T172941Z_mcp_eb6ebaf-dirty` for TC16, `2026-12-09T173114Z_mcp_bdf1736` for the rest).

| Case | Verdict | Observation |
|---|---|---|
| TC13 | Pass | Pliers: 5 of 5 products |
| TC14a | Pass | Brand name 1: 27 of 27 products over 3 pages |
| TC14b | Pass | Pliers and Brand name 1: 3 products |
| TC15a | Fail | Slider shows 1–100; all 26 products listed, three above $100 |
| TC15b | Fail | Slider moved to 1–50; listing unchanged |
| TC16 | Fail | "Price (Low - High)" lists $125.23 → $4.92 |
| TC17a | Fail | "Price (High - Low)" lists $4.92 → $125.23 |
| TC17b | Fail | "Name (A - Z)" lists Z–A |
| TC17c | Fail | "Name (Z - A)" lists A–Z |
| TC18a | Fail | Hammer filter correct; prices descending |
| TC18b | Fail | Same when the sort is chosen first |

3 of 11 child cases passed and 8 failed; none were Blocked.

**After review (draft 2).** Kartik's review showed that the oracle was the API's own filter, which is under test. With expected sets built from the full catalogue, a second run on Sonnet changed TC14a to **Fail**: Brand name 1 lists 27 products, 3 of them rentals that the unfiltered listing hides, against 24 expected. TC13 and TC14b still pass. TC15–TC17 fail exactly as before, so both faults reproduce on a second model. TC18 was Blocked: during the run, another user of the shared demo removed the Hand Tools category branch (Hammer, Pliers, …) from the category tree, so the Hammer checkbox no longer existed. Shared, changing test data is the main threat to repeatability in this project; regenerating the expected sets before each run handles changed products, but not removed controls. This is the clearest example in our work of a reviewer catching a weak oracle that a passing result had hidden.

**Rerun after the category returned (draft 3).** By 19:08 UTC the Hand Tools branch was back in `GET /categories/tree`, and the regenerated expected sets were identical to those in the case file. TC13, TC14 and TC18 were rerun on Sonnet (run `2026-12-09T190822Z_mcp_5bcc737`, $0.52 for three sessions). TC13 and TC14b pass again, and TC14a fails again (27 against 24, D09). TC18 now runs: in both orders of actions the Hammer filter shows exactly the 7 expected products, but in descending order under "Price (Low - High)" (D07), so TC18a and TC18b fail. TC18b's check P1 ("page 1 is current right after the filter change") was recorded false, but the shop hides the pagination when the results fit on one page, so P1 cannot be observed with 7 products. This is a gap in the case, not evidence against K5; P1 needs a filter with more than 9 products, and the reviewer should treat it as not observable.

The failures come from three defects:

| Defect | Fault | Cases | Severity |
|---|---|---|---|
| D07 | Every sort option gives the reverse order. The site's code pairs each label with the opposite value (`Price (Low - High)` = `price,desc`) | TC16, TC17a–c, TC18a–b, CMP03 | Medium |
| D08 | The price range has no effect on the listing | TC15a–b | Medium |
| D09 | The brand filter lists rental products that the unfiltered listing hides | TC14a (second run) | Low until the requirement is read |

All are recorded in `results/defects.md` (state New), together with D10 (Categories › "Chainsaws" opens a 404 page) and D11 (the eco-friendly filter changes nothing) from the usability checks.


## C. Usability checks (UX01–UX06)

Six inspection checks, each on one property across the listing, product page and cart: spelling, navigation, control state, feedback after actions, accessible names, and empty or loading states (`docs/test-cases/usability-UX01-UX06.md`). An issue is recorded with its page, element, the exact text shown, why it matters, and a severity (Minor, Moderate, Major).

The check titles are our proposal, because the PRD's UX definitions were not in the repository; only UX04 ("misleading feedback") was already fixed by D06.

Before the run, I listed 19 candidate observations from earlier snapshots. These were cut from what the agent saw, so they could not steer it; the run is an independent check of them. One candidate was wrong: I had written that every card shows an "ECO" badge, and the TC16 screenshot showed it does not.

Results (run `2026-12-09T174518Z_mcp_1438621-dirty`): all six checks fail.

| Check | Issues | Main finding |
|---|---|---|
| UX01 | 4 Minor | "Contakt", "Sorth", "Serch", "Reltded products" |
| UX02 | 2 Major | "Home" opens Contact; Categories › "Chainsaws" opens a 404 page |
| UX03 | 3 Major, 2 Moderate | Reversed sort; the eco-friendly filter changes nothing; slider state not applied |
| UX04 | 3 Moderate | Error alert after a successful add; 0 and -1 accepted silently |
| UX05 | 7 Moderate, 2 Minor | Unnamed controls; slider handles named "ngx-slider"; pagination not exposed as links |
| UX06 | 1 Minor | Empty search explained; first load shows an empty listing with no loading indicator |

New findings not in any earlier record: the Chainsaws 404 (D10) and the eco-friendly filter that has no effect (D11). Both screenshots were checked by eye.

**Confirmation in a real browser (deviation).** The plan was to confirm at least one issue by hand. At my decision this was replaced by an AI agent driving my real, visible Chrome (run `2026-12-09T191641Z_claude-in-chrome_364e9aa`). Both UX02 findings reproduced: "Home" opens the Contact page, and Categories › "Chainsaws" opens "404 Error / Page Not Found" (D10). This shows the findings do not depend on the headless browser, but it is not a person's check, and it is disclosed as such (chapter 12).

## D. Execution prompts (P03)

P03 started as a cart-only prompt. I wrote two variants:

- `prompts/P03-filter-sort-execution.md` forbids applying a filter by editing the URL, so that only the controls are tested. In draft 1 the agent read its expected sets from the API; after Kartik's review it uses only the dated sets written into the case file, and may not open the API at all.
- `prompts/P03-usability-execution.md` defines what an issue record must contain and spells out the cart steps that UX04 needs.

The runner (`scripts/run-mcp-case.mjs`, changes reviewed by Ashok) chooses the prompt and case file by case ID. Two design points matter for the validity of the results:

1. **The agent does not see our expectations of failure.** Each case file is cut before its review notes and observations. Without this, the filter file would have told the agent that the sort options are reversed.
2. **A pilot run before the full run.** One case was run first each time (TC16, then UX01). The UX01 pilot showed that the runner replaced only the first `{{CASE}}` in the prompt; the agent noticed it and worked around it, but the fix was made before the full run, and the pilot is kept as a record.

The agent tried to use tools the runner does not allow (opening a tab, running page scripts). It was refused and fell back to closing and reopening the browser. This confirms that the restriction holds, but it also means that no load times were measured.

## E. CMP03 comparison (price ascending)

CMP03 reuses page 1 of TC16. Every run of every tool gave the same verdict: Fail (D07).

| | Cypress | Selenium | MCP agent (TC16) |
|---|---|---|---|
| Runs | 4 | 3 | 2 (Opus, Sonnet) |
| Verdict | Fail every time | Fail every time | Fail both times |
| Timed run | 15.6–16.0 s | 16.1–26.8 s | 75 s (Opus), 42 s (Sonnet) |
| What the time covers | The test, including Cypress's 15 s retry before failing | Page load to failed check, including its retry | Whole agent session, all three pages |
| Cost per run | None | None | $0.71 (Opus), $0.15 (Sonnet) |
| Steps | Fixed | Fixed | 26 and 18 browser calls |
| Evidence | Screenshot, error | Screenshot, actual-vs-expected list | Transcript, snapshots, screenshot, full order across pages |

The figures only describe these runs. The scripts' times are dominated by waiting for a condition that never came true. The scripts report only that page 1 is out of order. The agent reported the whole order across three pages, noticed that it is the exact reverse of the expected order, and pointed out the slider/price mismatch on its own.

After Kartik's review, both scripts take the expected first product from the whole catalogue (the cheapest product, Phillips Screwdriver $4.92) instead of the API's own price sort, and treat a tie at the lowest price as Blocked. The last Cypress and Selenium runs (`2026-12-09T181603Z_cypress_f3e8621`, `2026-12-09T181626Z_selenium_f3e8621`) use this oracle; the verdict did not change.

## F. Review of the cart cases (TC19–TC24)

I reviewed Ashok's cart cases and defects from the stored evidence (`docs/reviews/cart-TC19-TC24-review-notes.md`). All nine cart screenshots agree with the recorded verdicts. The site's own code sets the cart field to `min="0" max="10"`, which settles C2 and explains D04. I suggested a missing boundary case (quantity 11). On 10 Dec, at my decision, an AI agent repeated the steps of all six cart defects D01–D06 in my real, visible Chrome (run `2026-12-10T071924Z_claude-in-chrome_9776264`); all six reproduced. Like MV04, this is a disclosed deviation and not a reproduction by hand, so the defects stay New.

MV04 repeats TC23b (remove a line from the cart), where the MCP agent was unsure whether its click reached the remove button. **MV04 was not done by hand:** at my decision, as Ashok did for MV01, an AI agent repeated the case in my real, visible Chrome instead (run `2026-12-09T190015Z`). This is a deviation from the PRD and is disclosed (chapter 12). One click on the red × left the cart unchanged (quantity 2, $28.30, badge 2, no empty-cart message), and the click point was confirmed to be on the button itself. This removes the doubt about the click; whether a person sees the same was not checked.

**Decisions on C1–C6** (9 Dec 2026; proposed with AI assistance and adopted by me, disclosed in chapter 12). C1, C3, C5 confirmed. C4 confirmed from the FR09 text ("aggregate product quantity"), so D01 stands. C6 confirmed: a fresh cart shows "The cart is empty. Nothing to display.", seen in a visible browser by an AI agent. C2 changed: a quantity above 10 may be rejected or lowered to 10, because FR12 asks only for valid totals and no negative quantities. This makes TC24c (11 lowered to 10, total $141.50, badge 10) a **Pass** instead of a Fail. Because the expected result was widened after the result was seen, I state it here; the silent lowering, without a message, is a Minor usability note rather than a cart defect.

## G. Limitations

- Several run IDs end in `-dirty`: the case or prompt files had uncommitted changes when they ran. The exact prompt is saved as `prompt.md` in each run's evidence folder, so these runs stay traceable.
- Every verdict awaits human review. Each case ran headless in Chrome at 1280×900; the usability checks ran once, the filter and sort cases two or three times (the repeats on a second model).
- The expected results depend on assumptions K1–K5 and on the catalogue (`GET /products`) listing every product with its true category, brand and price.
- The UX check titles are not yet matched to the PRD.
- The twelve counted MCP sessions (six filter/sort, six usability) cost $8.32 in total, $0.29–$1.91 each, plus $0.31 for the UX01 pilot. The TC16 pilot is one of the twelve. Cost depends on the account and the model.
- Two models were used: the first filter/sort run and the UX run on `claude-opus-5-5`, the second filter/sort run on `claude-sonnet-5-5` (runner default since PR #17). On the same cases Sonnet cost $0.12–$0.26 per session, about a third of Opus. The model is recorded in every run record's `tool` field.
- The second run was cut short by the account's 5-hour usage limit, which blocked TC15–TC18; they were rerun the same evening, when TC18 was blocked instead by the removed Hand Tools category. It ran once the category was restored (run `2026-12-09T190822Z_mcp_5bcc737`).
- On Windows, Node.js was installed but not on the shell's path, so the Playwright MCP server could not start from Claude Code until the path was set. This environment problem delayed the filter runs.
