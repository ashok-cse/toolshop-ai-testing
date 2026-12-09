# Shared report chapters (assembly draft 1, Krishna Kumar)

**Status: draft.** Chapters 1, 12 and 13 of `report/ASSEMBLY.md`. Facts are taken from the repository on 9 Dec 2026; align the wording with the PRD before the final version. Drafted with AI assistance (see chapter 12).

## 1. Introduction

This project assesses the quality of the Toolshop demo shop in its deliberately faulty "with bugs" version (v5.0): the website https://with-bugs.practicesoftwaretesting.com and its API https://api-with-bugs.practicesoftwaretesting.com. Its second aim is to evaluate an AI agent as a test executor: Claude, connected to a real Chrome browser through Playwright MCP, runs reviewed test cases the way a tester would, and its results are compared with conventional Cypress and Selenium scripts.

**Scope.** Four modules of the guest shopping journey: product search and details, filtering and sorting, the shopping cart, and the API behind them; plus usability checks on the same pages. Each member owns one area (chapter 13).

**Exclusions.** No accounts, sign-in, checkout or payment; no load or security testing; no other host than the two above. A host guard in the scripts (`lib/targets.mjs`) stops any run pointed elsewhere.

**Approach in brief.** Cases are drafted with AI assistance, reviewed and corrected by a second member, and only then executed. Every attempt, including failed and blocked ones, is kept as a record with its evidence: the full agent transcript, page snapshots and screenshots. Expected results come from stated requirements and assumptions, never from what the faulty site shows. Four scenarios (CMP01–CMP04) are run by all three tools to compare them, and one case per module is repeated by hand (MV01–MV04).

**A note on the test data.** The shop is a shared public demo whose data other users change. During this project categories and products were added, and on 9 Dec the whole Hand Tools category group disappeared from the category tree in the middle of a run. Cases therefore compute their expected data shortly before each run, and runs blocked by such changes are recorded as Blocked, not as defects.

**Structure.** Chapter 2 describes the environment, chapter 3 the method; chapters 4–5 the test design and results per module; chapter 6 the defects; chapters 7–8 the review of AI output and the prompts; chapter 9 the tool comparison; chapter 10 manual verification and usability; chapter 11 the limitations.

## 12. Use of AI assistance (PRD 9.1)

AI assistance was used throughout and is disclosed here in one place. Every use listed below was followed by human review before the result was relied on.

| Use | Tool | Human control |
|---|---|---|
| Executing reviewed test cases in a real browser | Claude Code (`claude -p`) with Playwright MCP 0.0.86; models `claude-opus-5-5` and, from 9 Dec evening, `claude-sonnet-5-5` | Restricted tools (no page scripts), isolated browser, case file cut before review notes, transcript kept; every verdict awaits human review; selected screenshots checked by eye |
| Drafting test cases (P01/P02 for search, details and cart; drafts of TC13–TC18 and UX01–UX06) | Claude | Peer review by another member, recorded in `docs/reviews/` and in each case file's corrections section |
| Writing scripts: runner, recorder, summary, comparison scripts, expected-set generator | Claude Code | Read and reviewed before running; changes merged only through reviewed pull requests |
| Drafting documents: case files, review notes, report sections, this chapter | Claude Code | Edited and checked against the evidence by the member who owns the section |

What AI was not trusted with: expected results were never taken from the agent's own reading of the site; verdicts are not final until a person has reviewed them; defects are recorded as New until reproduced by hand.

Examples where review changed the outcome: Ashok's six corrections to the AI-drafted cart cases (chapter 7); Kartik's review of TC13–TC18, which showed that the expected sets came from the API filter under test; the rerun then turned TC14a from Pass into Fail (D09).

## 13. Contribution statement

Each member writes their own row; the responsibilities are those agreed in `docs/team-responsibilities.md`. Commit and pull-request counts are not a measure of effort and are not listed.

| Member | Contribution |
|---|---|
| Krishna Kumar | Filter and sort cases TC13–TC18 (two drafts, three MCP runs) and the expected-set generator; usability checks UX01–UX06 and their MCP run; CMP03 in Cypress and Selenium; the P03 execution prompts for filter/sort and usability, and the runner changes to execute them (model choice included); review of the cart cases TC19–TC24; defects D07–D11; report assembly plan, shared chapters 1, 12, 13 and own sections; presentation segment 7:30–10:00; MV04 *(to do)* |
| Ashok Kumar Meena | *Draft, for Ashok to confirm:* environment and MCP setup (pinned Playwright MCP, host guard, the MCP case runner and result recorder); cart cases TC19–TC24 (AI draft, six review corrections, runs, defects D01–D06); P02 prompt-refinement experiment; CMP04 in Cypress and Selenium and its three-round comparison; setup guide and environment template for all members; review-record tool; review of Dereck's CMP02; README, team responsibilities and submission checklist; report sections and presentation segment 0:00–2:30; MV01 *(to do)* |
| Kartik | *(to be written by Kartik)* |
| Fourth member | *(to be written by the member)* |
