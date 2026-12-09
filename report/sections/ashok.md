# Report sections: Ashok Kumar Meena (draft 1)

**Status: draft.** The figures come from the records in `results/runs/` and `evidence/`. Verdicts are not yet reviewed by Krishna Kumar. Ashok's defect links were made with AI assistance and are labelled as such (`results/reviews/ai-check-for-ashok-kumar-meena.jsonl`). **MV01 was not done by hand:** at Ashok's decision it was replaced by an AI-driven run of TC08a in a visible Chrome (Fail; quantity stayed 1 after a click and after keyboard Enter on "+"), which this report discloses as a deviation from the PRD's manual-verification requirement. AI assistance used to write the scripts and this draft must be disclosed in the report's method section (PRD 9.1).

## A. Environment and MCP setup

The tests target only the assigned "with bugs" deployment: the website https://with-bugs.practicesoftwaretesting.com (Toolshop v5.0 with bugs) and its API https://api-with-bugs.practicesoftwaretesting.com. A host guard (`lib/targets.mjs`) stops any script pointed at another host, so the production-like Toolshop cannot be tested by mistake.

| Component | Version |
|---|---|
| Operating system | macOS 27.2.1 |
| Node.js / npm | 24.22.1 / 11.19.1 |
| Google Chrome | 158.0.8127.108 |
| AI client and model | Claude Code 2.1.339, claude-opus-5-5 |
| Playwright MCP | 0.0.86, Chrome, isolated sessions |
| Cypress / selenium-webdriver | 16.5.1 / 4.54.0 |

The MCP server version is pinned in `.mcp.json`, so every member and every later run uses the same browser tools; the brief's `@latest` would change between runs. Isolated sessions start each case with a new browser profile and so with an empty cart. A clean clone installed with `npm ci` and type-checked on 9 December 2026; another member still has to repeat this on their own machine (`docs/setup.md`).

Cart cases were run with `scripts/run-mcp-case.mjs`. It starts one AI session per case, connected only to the Playwright MCP server. The session runs in an empty folder, so no project or personal instructions can influence it. It may use only browser tools that act as a user would (navigate, click, type, press keys, snapshot, screenshot, wait, find, close). Tools that run JavaScript in the page were not allowed, so the agent could not change page state directly. The full session transcript, the page snapshots and the screenshots are kept for each case.

**How we know the agent really used the browser.** Each record lists the IDs of the browser tool calls, and the transcript shows every call with its real result. The runner turns a "Pass" into "Blocked" if a session made no browser calls. For example, TC19 in run `2026-12-08T215321Z` made 19 browser calls.

**Execution problem.** The first runs of TC21, TC23 and TC24 stopped without a verdict after 20 minutes, and one TC22 wait took about 15 minutes. The macOS power log shows the computer sleeping with the lid closed. These attempts are kept as Blocked and linked to the reruns (`retry_of`); later runs used `caffeinate` with the lid open. This is an environment problem, not an application defect.

## B. Shopping cart test design and review

Claude drafted the six cart cases from FR08–FR12 (prompt P02; see section D). I reviewed the draft against the live site and changed it before execution (`docs/test-cases/cart-TC19-TC24.md`):

| # | AI draft | Problem found | Correction |
|---|---|---|---|
| 1 | Return to the product list with the header link | The live "Home" link leads to the Contact page | Navigate to the list directly |
| 2 | Every case checks every amount | One line-total fault would fail every case and hide its purpose | Each case checks only what its requirement needs |
| 3 | The empty-cart message must contain "empty" | Requires wording no requirement gives | Any visible message that the cart is empty |
| 4 | Five quantity values for TC21 | 2 and 9 add nothing over 1, 5 and 10 | Kept 1, 5 and 10 |
| 5 | TC24 reloads the page | Outside FR12; two questions in one verdict | Removed |
| 6 | Pick a product with "Add to cart" enabled | The list has no such button | Use the "Out of stock" label |

Techniques: positive and negative tests; equivalence partitions and boundary values for quantity (0, -1, 1, 5, 10); a state-transition model of the cart (empty → one line → two lines → one line → empty); and unequal quantities in TC22, so that a total ignoring quantities is caught. Expected results were never copied from what the buggy site showed. Assumptions C1–C6 are listed with the cases and await team confirmation.

## C. Cart execution results

Results of the first complete MCP execution. Earlier Blocked attempts are kept.

| Case | Requirement | Verdict | Observation |
|---|---|---|---|
| TC19 | FR08 | Pass | One Combination Pliers line, quantity 1, badge 1 |
| TC20a | FR09 | Fail | Adding 1 then 2 gave quantity 2 (expected 3), total $28.30, badge 2 |
| TC20b | FR09 | Fail | Re-adding P1 with P2 in the cart left P1 at 1 (expected 2), badge 2 |
| TC21a | FR10 | Fail | Quantity 3 → 1: total $14.15 correct, line total $00.00 |
| TC21b | FR10 | Fail | Quantity 3 → 5: total $70.75 correct, line total $00.00 |
| TC21c | FR10 | Fail | Quantity 3 → 10: total $141.50 correct, line total $00.00 |
| TC22 | FR10 | Fail | Total $40.31 correct, both line totals $00.00 |
| TC23a | FR11 | Fail | Remove did nothing; both lines, $40.31 and badge 3 remained |
| TC23b | FR11 | Fail | Remove did nothing; no empty state |
| TC24a | FR12 | Fail | 0 accepted: line kept at 0, total $0.00, cart link gone, no message |
| TC24b | FR12 | Fail | -1 shown in the field with no message; total and badge unchanged |

1 of 11 child cases passed and 10 failed; none remain Blocked. On a site built with deliberate bugs, a low pass rate is an expected and valid result. The failures are spread over all five cart requirements.

Defects (`results/defects.md`, all New, awaiting review):

| ID | Defect | Severity |
|---|---|---|
| D01 | Re-adding a product replaces its quantity instead of adding to it | High |
| D02 | Every cart line total shows $00.00 | High |
| D03 | The remove button does nothing | High |
| D04 | Quantity 0 is accepted | High |
| D05 | Quantity -1 is accepted without a message | Medium |
| D06 | "Oeps, something went wrong." appears after every successful add | Low |
| D18 | The remove control has no name or role, under a second "Total" heading | Low |

For D03, the agent noted it could not be sure its click hit the button. A separate scripted click on the button gave the same result, which rules out an automation error. That check is reported as triage, not as MCP evidence.

The agent also reported problems that no listed check covered: the $00.00 line total in TC19, the error alert, and two table columns both titled "Total". It flagged each as outside the case, rather than changing the verdict.

*To add after review:* reviewer verdict agreement, failure classifications, and the MV04 manual reproduction of a cart case by Krishna Kumar.

## D. Prompt refinement experiment

The same test-design task (P02, cart cases) was given to two fresh sessions on 8 December 2026. Both prompts and the unedited responses are in `prompts/P02-refinement/`.

Response 1 was well structured, but:
- TC22 was linked to the wrong requirement;
- TC22 used one of each product, so a total that ignored quantities would still pass;
- the upper quantity limit was marked Blocked;
- TC24 accepted almost any outcome;
- the header badge was never checked;
- the steps did not say how to confirm a quantity.

Prompt 2 named these weaknesses, supplied the observed controls and limits, and asked for numbered true/false checks. Response 2 fixed all six. It still assumed a working "Home" link and checked every amount in every case, so human review remained necessary (section B).

Part of the improvement came from giving the model more facts about the site, not only from better wording.

Rubric scores (0–2 per criterion, 16 maximum): **11 for V1 and 15 for V2**. Biggest gains: requirement linkage, observable oracle, negative and boundary coverage, and reproducibility. Neither version scored 2 on preconditions and steps, because V2 still relied on the broken "Home" link. The scores were proposed by an AI review and adopted without independent rescoring (`prompts/P02-refinement/README.md`).

## E. CMP04 comparison (cart addition)

Each tool ran three times, with the tool order rotated each round (`results/comparison-CMP04.md`). All nine runs passed, so the tools agreed.

| | Cypress | Selenium | MCP agent |
|---|---|---|---|
| Timed run | 3.2–7.8 s | 1.3–1.8 s | 34–36 s |
| What the time covers | The test | Page load to checks | Whole agent session |
| Cost per run | None | None | $0.23–$0.28 |
| Steps | Fixed | Fixed | 14–18 browser calls |

Both tools chose Combination Pliers: the comparison script picks the first in-stock, non-rental product from the API, while the cart cases pick the first product not labelled "Out of stock" on the listing. The two rules gave the same product in every run.

The timings cover different spans and come from three runs each, so they only describe these runs. They show that the scripts replay the fixed check quickly and identically every time. The agent is slower and varies its steps, but it also reports problems outside the case's checks. Those extra reports still need human confirmation.

Setup and authoring effort was not measured. All three tools were set up in one AI-assisted session, so per-tool human effort cannot be separated afterwards.

## F. Limitations

- Verdicts await human review. Each case was run once per complete execution, and the agent ran headless at a single viewport, in Chrome only.
- Expected results depend on assumptions C1–C6 that the team has not yet confirmed.
- Ten MCP sessions cost about $4.46 in total; the cost depends on the account and the model.
- The cart is stored in the browser session. No cart API was tested, as the brief's scope requires.
