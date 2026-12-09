# Shared report chapters (assembly draft 1, Krishna Kumar)

**Status: draft.** Chapters 1, 6, 10 (usability part), 12 and 13 of `report/ASSEMBLY.md`. Facts are taken from the repository on 9 Dec 2026; align the wording with the PRD before the final version. Drafted with AI assistance (see chapter 12).

## 1. Introduction

This project assesses the quality of the Toolshop demo shop in its deliberately faulty "with bugs" version (v5.0): the website https://with-bugs.practicesoftwaretesting.com and its API https://api-with-bugs.practicesoftwaretesting.com. Its second aim is to evaluate an AI agent as a test executor: Claude, connected to a real Chrome browser through Playwright MCP, runs reviewed test cases the way a tester would, and its results are compared with conventional Cypress and Selenium scripts.

**Scope.** Four modules of the guest shopping journey: product search and details, filtering and sorting, the shopping cart, and the API behind them; plus usability checks on the same pages. Each member owns one area (chapter 13).

**Exclusions.** No accounts, sign-in, checkout or payment; no load or security testing; no other host than the two above. A host guard in the scripts (`lib/targets.mjs`) stops any run pointed elsewhere.

**Approach in brief.** Cases are drafted with AI assistance, reviewed and corrected by a second member, and only then executed. Every attempt, including failed and blocked ones, is kept as a record with its evidence: the full agent transcript, page snapshots and screenshots. Expected results come from stated requirements and assumptions, never from what the faulty site shows. Four scenarios (CMP01–CMP04) are run by all three tools to compare them, and one case per module is selected for repetition by hand (MV01–MV04); two of these were instead repeated by an AI agent in a visible browser, a disclosed deviation (chapter 12).

**A note on the test data.** The shop is a shared public demo whose data other users change. During this project categories and products were added, and on 9 Dec the whole Hand Tools category group disappeared from the category tree in the middle of a run, and returned about an hour later. Cases therefore compute their expected data shortly before each run, and runs blocked by such changes are recorded as Blocked, not as defects.

**Structure.** Chapter 2 describes the environment, chapter 3 the method; chapters 4–5 the test design and results per module; chapter 6 the defects; chapters 7–8 the review of AI output and the prompts; chapter 9 the tool comparison; chapter 10 manual verification and usability; chapter 11 the limitations.

## 3. Method

The same path is followed for every case, whichever member owns it. Each step leaves a file in the repository, so a reader can trace a verdict back to the case text the agent saw and to what the browser showed.

**1. Draft.** Cases are drafted with AI assistance from the requirements (prompts P01/P02 for search, details and cart; drafts of TC13–TC18 and UX01–UX06). Each case states its requirement, steps, expected results as numbered checks (for example E1–E10 in the cart cases), and the test-design technique: equivalence partitions, boundary values, state transitions and order of actions.

**2. Review before execution.** A second member reviews the draft against the requirements and the live site, and the author records every correction in the case file (`docs/reviews/`, and the "Corrections" section of each case file). Assumptions the requirements leave open are written down as numbered items (C1–C6 for the cart, K1–K5 for filter and sort) and decided by the reviewer. The review of TC13–TC18 changed the oracle itself (chapter 7).

**3. Oracle.** Expected results come from requirements and stated assumptions, never from what the faulty site shows. Where the expected data depends on the shop's changing catalogue, it is computed from the full product list (`GET /products`, every page) with a written rule, shortly before each run, and dated in the case file (`scripts/filter-sort-expected.mjs`). The API's own filters and sorts are not used as an oracle, because they are among the things under test.

**4. Execution by the agent.** `scripts/run-mcp-case.mjs` starts one AI session per case (Claude Code in print mode), connected only to the pinned Playwright MCP server, in a headless Chrome at 1280×900 with a new browser profile. The session runs in an empty folder, so no project instructions reach it, and may use only tools a user has: navigate, click, type, press a key, select, snapshot, screenshot, wait, find and close. Running scripts in the page is refused. The agent sees the case file only up to its review notes and observations, so it is not told which results we expect to fail. The model is recorded with every run: `claude-opus-5-5` at first, `claude-sonnet-5-5` as the default from 9 Dec evening, chosen for cost (chapter 11).

**5. Records and evidence.** Every attempt, including failed and blocked ones, becomes one JSON line in `results/runs/` in the PRD 10.3 schema: run ID, case, requirement IDs, tool and model, operator, times, test data, expected and actual result, status, evidence paths and the IDs of the browser tool calls. The run ID combines the time, the tool and the code version (`2026-12-09T190822Z_mcp_5bcc737`); a `-dirty` suffix marks uncommitted changes, which the saved `prompt.md` in each evidence folder makes traceable. The evidence folder keeps the full agent transcript, page snapshots and screenshots. Run records are never edited; a rerun is a new record that points to the earlier one (`retry_of`).

**6. Verdicts.** A child case is Pass when all its checks hold, Fail when one does not, and Blocked when it could not be judged, for example because the shared data changed or the environment failed. The runner itself turns a claimed Pass into Blocked when the session made no browser calls. `npm run report:summary` lists every record with its evidence and reports broken evidence links.

**7. Human review.** A verdict is final only after a person has looked at the evidence and added a review record (`npm run review`, `results/reviews/`). The tool refuses a review by the run's own operator, and asks for a cause for every Fail and Blocked: application defect, locator or synchronisation fault, AI reasoning error, data drift, environment blocker, unclear requirement, or unresolved. A reviewer can confirm, change or supersede a result; the run record itself stays as it was.

**8. Defects.** A failure that the reviewer attributes to the application becomes a defect in `results/defects.md` with steps, expected and actual result, severity and evidence. Defects start in state New and become Reproduced only after a person repeats them (chapter 6).

**Comparison and repetition.** Four scenarios (CMP01–CMP04) are frozen in `fixtures/comparison-scenarios.json` and run by the agent, by Cypress and by Selenium, so that the tools can be compared on the same task with the same oracle (chapter 9). Some cases were repeated on a second model, or in the member's own visible Chrome through a browser extension, to see whether a result depends on the model, on headless mode or on how a click is made. These repetitions are separate records and are labelled as such.

## 6. Defects (summary)

Eighteen defects are recorded in `results/defects.md`, all in state **New**: each still needs a reviewer and a reproduction by hand before it is marked Reproduced. Details, steps and evidence are in that file; this chapter gives the overview.

| ID | Module | Defect | Severity |
|---|---|---|---|
| D01 | Cart | Re-adding a product replaces its quantity instead of adding to it | High |
| D02 | Cart | Every cart line total shows $00.00 | High |
| D03 | Cart | The remove button does not remove the line | High |
| D04 | Cart | Quantity 0 is accepted; the line stays at $0.00 and the cart link disappears | High |
| D05 | Cart | Quantity -1 is accepted without a message | Medium |
| D06 | Cart | "Oeps, something went wrong." after every successful add | Low |
| D07 | Sort | Every sort option gives the reverse order | Medium |
| D08 | Filter | The price range has no effect on the listing | Medium |
| D09 | Filter | The brand filter lists rental products the unfiltered listing hides | Low until the requirement is read |
| D10 | Navigation | Categories › "Chainsaws" opens a 404 page | Medium |
| D11 | Filter | "Show only eco-friendly products" changes nothing | Medium |
| D12 | Search | "hammer" misses Sledgehammer, while "ham" finds it | Medium |
| D13 | Search | A multi-word search matches any one word | Low until the requirement is confirmed |
| D14 | Search | Searching "%" does nothing visible | Low |
| D15 | Search | An empty search after a search keeps the old results | Low |
| D16 | Details | An unknown product ID shows an empty page, no "not found" | Low |
| D17 | Details | The "+" and "−" quantity buttons do not change the quantity | Medium |
| D18 | Cart | The remove control has no name or role and sits under a second "Total" heading | Low |

By severity: 4 High, 7 Medium, 7 Low (two of them Low only until a requirement is read). By module: cart 7, filter and sort 4, search 4, product details 2, navigation 1.

The High defects all concern money or contents in the cart, which PRD 13.2 ranks highest. Most Medium defects are controls that do the opposite of what they say (D07) or nothing at all (D08, D11, D17); the site still works, but the user gets a wrong answer without being told. On a site built with deliberate bugs, these counts describe what our cases reached, not the site's total defect density.

Severities follow one reading throughout: a wrong amount in the cart is High, wrong results the user asked for are Medium, and cosmetic or unclear behaviour is Low.

## 10. Usability (summary; manual verification to follow)

Six inspection checks (UX01–UX06) were run by the agent on 9 Dec; all six fail (`docs/test-cases/usability-UX01-UX06.md`). The most important issues by effect on the user:

1. **Controls that mislead.** The sort options give the reverse order and the price and eco-friendly filters change nothing (D07, D08, D11), while the controls themselves show the chosen state. A user has no sign that the listing is wrong.
2. **Navigation that goes elsewhere.** "Home" opens the Contact page, and "Chainsaws" opens a 404 page (D10).
3. **Feedback that contradicts the result.** "Oeps, something went wrong." after a successful add (D06); invalid quantities accepted without a message (D04, D05).
4. **Controls without accessible names.** The sort list, search field, quantity field, minus button and related-product links have no name; the slider handles are named "ngx-slider"; pagination items are not links or buttons. Screen-reader users cannot tell what these do.
5. **Cosmetic.** "Contakt", "Sorth", "Serch", "Reltded products"; a broken logo on every page; no loading indicator while the listing is empty at first load.

The empty-search state is handled well ("0 products found for 'zzqx'").

The check titles are our proposal and their PRD IDs are pending. UX02 was repeated in a real, visible browser by an AI agent instead of by hand (a deviation, see chapter 12); both of its findings reproduced. *To add:* the MV02 and MV03 results (`results/manual/`); MV01 and MV04 were replaced by AI-driven runs (chapter 12).

## 12. Use of AI assistance (PRD 9.1)

AI assistance was used throughout and is disclosed here in one place. Every use listed below was followed by human review before the result was relied on.

| Use | Tool | Human control |
|---|---|---|
| Executing reviewed test cases in a real browser | Claude Code (`claude -p`) with Playwright MCP 0.0.86; models `claude-opus-5-5` and, from 9 Dec evening, `claude-sonnet-5-5` | Restricted tools (no page scripts), isolated browser, case file cut before review notes, transcript kept; every verdict awaits human review; selected screenshots checked by eye |
| Drafting test cases (P01/P02 for search, details and cart; drafts of TC13–TC18 and UX01–UX06) | Claude | Peer review by another member, recorded in `docs/reviews/` and in each case file's corrections section |
| Writing scripts: runner, recorder, summary, comparison scripts, expected-set generator | Claude Code | Read and reviewed before running; changes merged only through reviewed pull requests |
| Drafting documents: case files, review notes, report sections, this chapter | Claude Code | Edited and checked against the evidence by the member who owns the section |
| Proposing reviewer decisions: P02 rubric scores (Ashok), cart assumptions C1–C6 and the TC24c oracle (Krishna Kumar) | Claude Code | Adopted by the member responsible, who is named with each decision; the reasons and evidence are written next to it (`prompts/P02-refinement/README.md`, `docs/reviews/cart-TC19-TC24-review-notes.md`) |
| **Deviation:** checks the PRD asks to be done by hand. MV01 (TC08a, Ashok), MV04 (TC23b, Krishna Kumar) and the usability confirmation (UX02, Krishna Kumar) were run by an AI agent driving the member's real, visible Chrome | Claude in Chrome | The member's own decision; each is recorded as a separate run, kept apart from the manual sheets, and not counted as manual verification |

What AI was not trusted with: expected results were never taken from the agent's own reading of the site; verdicts are not final until a person has reviewed them; defects are recorded as New until reproduced by hand.

Examples where review changed the outcome: Ashok's six corrections to the AI-drafted cart cases (chapter 7); Kartik's review of TC13–TC18, which showed that the expected sets came from the API filter under test; the rerun then turned TC14a from Pass into Fail (D09).

## 13. Contribution statement

Each member writes their own row; the responsibilities are those agreed in `docs/team-responsibilities.md`. Commit and pull-request counts are not a measure of effort and are not listed.

| Member | Contribution |
|---|---|
| Krishna Kumar | Filter and sort cases TC13–TC18 (two drafts, three MCP runs) and the expected-set generator; usability checks UX01–UX06 and their MCP run; CMP03 in Cypress and Selenium; the P03 execution prompts for filter/sort and usability, and the runner changes to execute them (model choice included); review of the cart cases TC19–TC24; defects D07–D11; report assembly plan, shared chapters 1, 12, 13 and own sections; presentation segment 7:30–10:00; MV04 and the usability confirmation replaced by AI-driven visible-browser runs (deviation, disclosed) |
| Ashok Kumar Meena | Environment and MCP setup (pinned Playwright MCP, host guard, the MCP case runner and result recorder); cart cases TC19–TC24 (AI draft, six review corrections, runs, defects D01–D06); P02 prompt-refinement experiment; CMP04 in Cypress and Selenium and its three-round comparison; setup guide and environment template for all members; review-record tool; review of Dereck's CMP02; README, team responsibilities and submission checklist; report sections and presentation segment 0:00–2:30; MV01 replaced by an AI-driven visible-browser run (deviation, disclosed) |
| Kartik | *(to be written by Kartik)* |
| Dereck Boateng | CMP02 / TC07 listing/detail comparison in Cypress and Selenium (PR #37), shared detail oracle and six regression checks, per-case observations and evidence, integration with the other comparison cases; peer review of Kartik's search/details work (PR #15); API01–API12 read-only runner, schema/discovery and consistency checks, twelve API regressions, raw execution evidence (including the original attempt and corrected rerun); API/CMP02 methods/results and strategy/risk report text, P04 prompt and author analysis, presentation segment 5:00–7:30; environment and failed MCP setup evidence. API case/PRD alignment, peer/result review, the required setup browser check and MV02 hand check remain open. |
