# Test plan: Toolshop "with bugs" (draft 1)

Author: Karthik. Reviewer: to be agreed (suggested: Dereck, who owns the test strategy and risks).
**Status: draft, 9 Dec 2026.** It describes the plan as the team carries it out, for the report's method chapters. Where the PRD fixes a structure or requirement IDs that are not in this repository, the gap is marked **open**; nothing here replaces the PRD. Prepared with AI assistance (disclose under PRD 9.1).

## 1. Purpose and test object

Assess the quality of the Toolshop v5.0 "with bugs" demo shop through its user interface and API, using an AI agent (Claude, through Playwright MCP) as the main test executor, and compare it with Cypress, Selenium and manual testing.

| Item | Value |
|---|---|
| Website | https://with-bugs.practicesoftwaretesting.com |
| API | https://api-with-bugs.practicesoftwaretesting.com |
| Version | Toolshop v5.0, "with bugs" build (deliberate faults) |
| User role | Guest only |

The host guard in `lib/targets.mjs` stops any script pointed at another host.

## 2. Scope

**In scope**

| Module | Cases | Owner |
|---|---|---|
| Product search | TC01–TC06 | Kartik |
| Product details | TC07–TC12 | Kartik |
| Filtering and sorting | TC13–TC18 | Krishna Kumar |
| Shopping cart (up to the "Cart" step) | TC19–TC24 | Ashok |
| Usability inspection | UX01–UX06 | Krishna Kumar |
| API | API01–API12 | Dereck |
| Tool comparison | CMP01–CMP04 (reusing TC01, TC07, TC16, TC19) | one per member |
| Manual verification | MV01–MV04 | one per member |

**Out of scope, on purpose:** accounts and sign-in, checkout and payment, load, performance and security testing, any host other than the two above, and browsers other than Chrome. These follow the course limits in the README; they are not judged to be low risk.

## 3. Requirements and traceability

The PRD's functional requirement IDs were only partly available to the team. Each case file therefore keeps two columns: a **local label** that states the requirement as tested, and a **PRD ID** that holds only a confirmed ID or "pending". No ID is guessed; result records list only confirmed IDs (`requirement_ids`), and records made before this rule are explained in the case files, not rewritten.

| Module | Local labels | Confirmed PRD IDs |
|---|---|---|
| Search | SE1–SE4 | pending |
| Details | PD1–PD6 | PD1 = FR03 |
| Filter and sort | FL1–FL4, SO1–SO2 | pending |
| Cart | (cases cite PRD IDs directly) | FR08–FR12 |
| Usability | UX01–UX06 (check titles proposed by the team) | pending |
| API | AR1–AR11 (local consumer-profile labels) | pending |

Assumptions that fill gaps in the requirements are written next to the cases and need team confirmation: S1–S3 (search), D1–D6 (details), K1–K6 (filter and sort), C1–C6 (cart). A verdict that depends on an unconfirmed assumption says so (for example D13 depends on S1).

**Open:** obtain the PRD's requirement list, fill the PRD ID columns, and confirm or change every assumption.

## 4. Approach

**4.1 Design.** Cases are designed per module with named techniques: equivalence partitions, boundary values (quantities 0, -1, 1, 5, 10, 99, 100), state transitions (the cart), negative tests (unknown product, out of stock, empty and special searches), and order-of-actions checks (filter then sort, and sort then filter). Each child case lists numbered, observable checks, so that a verdict can be traced to what was seen.

**4.2 Oracles.** Expected results come from a source independent of the feature under test: the full product catalogue (`GET /products`, all pages), with the matching or ordering rule written down. The site's own search, filter or sort output is never the oracle. Two reviews found this rule broken and fixed it (CMP01's lenient check; the filter cases' use of the API's own filters). Because the shop's data is shared and changes, expected sets carry their date and are rebuilt before a rerun.

**4.3 AI-assisted design and review.** Claude may draft cases and prompts. A person reviews every draft against the live site before execution, and the corrections are recorded (for example the cart case corrections and the review notes in `docs/reviews/`). The prompt experiment (P02) is measured with a rubric.

**4.4 Execution with the AI agent.** `scripts/run-mcp-case.mjs` starts one isolated session per case with only browser tools that act like a user (no page scripts, console or network access). The agent sees the case file only up to its review notes, so it does not know which failures we expect. Each attempt keeps its transcript, page snapshots, screenshots and a result record; a "Pass" with no browser calls is turned into Blocked. A pilot case is run before a full module.

**4.5 Comparison.** CMP01–CMP04 replay one case per module in Cypress and Selenium against fixed scenarios (`fixtures/comparison-scenarios.json`), with the same oracle rule. Verdict, time, cost, steps and evidence are compared per run, and the figures describe only those runs.

**4.6 Manual verification.** Each member reproduces another member's case by hand in a normal browser, preferably a failed or blocked one (MV01–MV04). An automated run, even in a visible browser, does not count as manual; such runs may be kept as supporting evidence if labelled. **Deviation:** MV01, MV03 and MV04 were not done by hand; at each owner's decision, AI-driven runs in the member's own visible Chrome were used instead. They are disclosed as deviations from the PRD in `results/manual/` and in the report, and are not described as manual verification. MV02 is still to be done.

**4.7 Review of results.** Run records are append-only. A person's decision is a separate review record (`npm run review`), made after opening the evidence, never by an AI or a script loop, and never by the run's operator. Each Fail or Blocked gets a classification: application defect, locator or synchronization fault, AI reasoning error, data drift, environment blocker, unclear requirement, or unresolved.

## 5. Pass, fail and blocked criteria

| Verdict | When |
|---|---|
| Pass | Every listed check of the child case is true |
| Fail | At least one listed check is false; the agent reports every check, not only the first false one |
| Blocked | A check could not be observed or a step could not be done (missing control, page not loaded, usage limit, tool limit). Blocked is never counted as Pass or Fail |

A Pass that rests on a weak check (for example TC08c, where "−" never works) is marked as such in review, and the case is improved.

## 6. Defects

Defects go in `results/defects.md` with steps, expected and actual result, run IDs and evidence, and start as **New**. A defect becomes **Reproduced** after a human reproduction or an independent check. Severity follows PRD 13.2 as the team reads it: wrong money or cart contents = High; wrong results the user asked for = Medium; unclear or cosmetic = Low. Numbering is agreed with Ashok (D01–D17 so far). Minor usability issues stay in the usability case file.

## 7. Suspension and resumption

| Cause | Action |
|---|---|
| Account usage limit reached during a run | Stop; record the affected children as Blocked (environment blocker); rerun later and link with `retry_of` |
| Computer sleeps during a run | Same; later runs use `caffeinate` with the lid open |
| Shop data changed (product, category or control missing) | Record Blocked (data drift); rebuild the expected sets; rerun when the control exists again |
| Site or API not reachable | Suspend the module; do not test any other host |

Failed or Blocked attempts are never deleted or silently retried.

## 8. Environment

As tested on 8–9 Dec 2026: macOS, Node.js 24, Google Chrome 158, Claude Code with Playwright MCP 0.0.86 (pinned in `.mcp.json`), Cypress 16.5.1, selenium-webdriver 4.54.0; headless Chrome at 1280×900 for MCP runs. Each member records their own versions in `results/environment/<name>.md` after `docs/setup.md`. Models: `claude-opus-5-5` and `claude-sonnet-5-5`; the model is stored in each record's `tool` field.

## 9. Deliverables

| Deliverable | Where |
|---|---|
| Test plan (this document) | `docs/test-plan.md` |
| Case files with assumptions and corrections | `docs/test-cases/` |
| Prompts (P01–P04) | `prompts/` |
| Run records and evidence | `results/runs/`, `evidence/<run-id>/` |
| Review records and review notes | `results/reviews/`, `docs/reviews/` |
| Defect list | `results/defects.md` |
| Manual verification | `results/manual/MV01–MV04.md` |
| Result summary | `results/SUMMARY.md` (`npm run report:summary`) |
| Report and slides | `report/`, `presentation/` |

## 10. Responsibilities and schedule

Ownership, peer reviews, manual verification pairs and presentation slots are in `docs/team-responsibilities.md`; integration checks are in `docs/submission-checklist.md`. Key dates there: every member's setup check by 11 Dec 2026; course sheet entry by 24 Dec 2026.

| Phase | State on 9 Dec 2026 |
|---|---|
| Setup and MCP check | Done for Ashok, Kartik, Krishna Kumar; Dereck installation/environment recorded, required MCP browser check blocked |
| Case design and review | Cart, search/details, filter/sort, usability done; API01–API12 case file and scripted runner implemented, cases/assumptions awaiting peer review and PRD alignment |
| MCP execution | 24 UI cases and UX01–UX06 run at least once |
| API execution | Twelve read-only scripted API cases recorded; corrected run 10 Pass, 2 Fail, 0 Blocked; independent result review pending |
| Comparison | CMP01–CMP04 in Cypress and Selenium (CMP02 merged last, PR #37) |
| Human review of verdicts | Review tool in place (`npm run review`); labelled AI-assisted review records exist; human verdict review remains pending |
| Manual verification | MV01, MV03 and MV04 replaced by AI-driven visible-browser runs, disclosed as deviations; MV02 open; supporting AI runs are not counted as hand checks |
| Report and slides | Drafts per member; assembly by Krishna Kumar |

## 11. Risks

Dereck owns the test strategy and the risk analysis. His method and extended risk
contribution is drafted in [report/sections/dereck.md](../report/sections/dereck.md),
sections A and C. API case design/results are in sections D and E; source PRD
alignment and independent review remain open.

| Risk | Effect | Mitigation |
|---|---|---|
| Shared, changing shop data | Stale expected sets; missing controls | Dated sets rebuilt before reruns; Blocked (data drift) recorded |
| Oracle taken from the feature under test | False passes | Catalogue-based oracles; review checks the oracle first |
| AI agent misreads or cannot see the page | Wrong or Blocked verdicts | Screenshots and transcripts kept; every verdict reviewed by a person |
| Agent sees expected failures | Biased verdicts | Case files cut before notes |
| Missing PRD IDs and unconfirmed assumptions | Weak traceability; disputed defects | Local labels kept apart; assumptions listed and confirmed |
| Usage limits and cost of AI runs | Incomplete runs | Pilots first; cheaper model for reruns; Blocked attempts kept |
| One run per case | Flaky results unnoticed | Reruns on a second model for key cases; comparison tools; manual checks |

## 12. Open points

1. Map this plan to the PRD's required test-plan structure, if it prescribes one.
2. Fill the PRD ID columns and confirm S1–S3, D1–D6, K1–K6 and C1–C6.
3. Review the API consumer-profile assumptions and map API01–API12 to the source PRD before claiming requirement coverage.
4. Agree the reviewer of this plan.
