# Team responsibilities

From PRD v1.0 (8 Dec 2026), sections 9.2, 13.3, 14 and 18.1. Change this file only by agreement, in a reviewed pull request.

## Who builds what

| Member | Implementation | Documentation and review |
|---|---|---|
| Ashok Kumar Meena | Environment and MCP setup; cart cases TC19–TC24; CMP04; Selenium coordination | Versions and README; prompt refinement; MV01; integration and submission checks |
| Dereck | API01–API12, data discovery and schema checks; CMP02 | API methods and results; test strategy and risks; P04 failure-analysis prompt; MV02 |
| Kartik | Search and details cases TC01–TC12; CMP01 | Requirements and test-plan draft; P01/P02 prompts; reviewed-case improvements; MV03 |
| Krishna Kumar | Filter and sort cases TC13–TC18; usability checks UX01–UX06; CMP03 | P03 execution prompt; usability and manual summary; report and slide assembly; MV04 |

Each member runs or supervises their own MCP cases, writes the results section for their work and can explain its evidence.

## Status

| Item | Owner | Status |
|---|---|---|
| MCP setup, cart cases TC19–TC24, CMP04 | Ashok | Done, results await review (PR #1); CMP04 measured over 3 rounds |
| Setup guide and MCP check for every member | Ashok (guide), everyone (check) | Guide done; each member to complete `docs/setup.md` by 11 Dec |
| Prompt refinement (P02) | Ashok | Done; rubric scores to fill in |
| MV01 | Ashok | Not started (manual) |
| TC01–TC12, CMP01 | Kartik | Done, results await review by Dereck (PRs #15, #21); 12 Pass, 8 Fail, 2 Blocked; defects D12–D17 (PR #22); CMP01 strict oracle, Fail in both tools |
| Requirements and test-plan draft; reviews of Krishna Kumar's work | Kartik | Test plan in review (PR #39); reviews of TC13–TC18 and D07–D11 done (PRs #14, #27); P01/P02 for search and details open |
| CMP02 (TC07/FR03) | Dereck | Implemented and merged in PR #37; Pass in Cypress and Selenium; independent review of automated verdicts remains pending |
| API01–API12, data discovery/schema checks | Dereck | Implemented and executed as a read-only scripted suite; corrected run 10 Pass, 2 Fail, 0 Blocked; case/PRD alignment and independent review pending |
| Report, P04 and presentation | Dereck | API/CMP02 methods and results, strategy/risks, P04 author analysis and 5:00–7:30 presentation drafted; peer review/rehearsal pending |
| Setup evidence | Dereck | Environment and successful installation recorded; supplemental direct MCP attempt blocked by ENOSPC; required interactive client/browser check remains incomplete |
| TC13–TC18, UX01–UX06, CMP03 | Krishna Kumar | Done, results await human review; reviewed by Kartik (PRs #14, #27). TC13–TC18 rerun on Sonnet; defects D07–D11; CMP03 Fail in Cypress and Selenium (D07) |
| MV02 | Dereck | Hand-check sheet prepared in results/manual/MV02.md; not performed |
| MV04 | Krishna Kumar | Not done by hand: replaced by the AI-driven visible-browser run of TC23b (PR #44, Fail) at Krishna's decision; deviation disclosed |
| MV03 | Kartik | Not done by hand: replaced by the AI-driven visible-browser run of TC16 (PR #42, Fail) at Karthik's decision; deviation disclosed |

## Peer review

| Reviewer | Reviews |
|---|---|
| Ashok | Dereck's API work and target configuration |
| Dereck | Kartik's requirements and cases |
| Kartik | Krishna's filter and usability cases |
| Krishna Kumar | Ashok's cart cases and setup reproducibility |

Every merged case, schema, prompt and piece of code needs one peer review.

## Manual verification

Done by hand in a normal browser; another automated run does not count. At least one row should use a failed or blocked case.

| ID | Operator | Module | Reproduces a case by |
|---|---|---|---|
| MV01 | Ashok | Product details | Kartik |
| MV02 | Dereck | Product search | Kartik |
| MV03 | Kartik | Filtering and sorting | Krishna Kumar |
| MV04 | Krishna Kumar | Shopping cart | Ashok |

## Comparison scripts

All four go in `cypress/e2e/comparison.cy.ts` and, if Selenium is used, `selenium/comparison.test.mjs`. Scenarios are frozen in `fixtures/comparison-scenarios.json`.

| ID | Reuses | Author |
|---|---|---|
| CMP01 | TC01 exact-name search | Kartik |
| CMP02 | TC07 listing/detail agreement | Dereck |
| CMP03 | TC16 price ascending | Krishna Kumar |
| CMP04 | TC19 add to cart | Ashok (done) |

## Presentation (10 minutes + 5 minutes questions)

| Time | Speaker | Content |
|---|---|---|
| 0:00–2:30 | Ashok | Scope, architecture, MCP evidence, one cart observation |
| 2:30–5:00 | Kartik | Requirements and review, search/details cases, prompt improvement |
| 5:00–7:30 | Dereck | API assertion and UI/API consistency example; comparison method |
| 7:30–10:00 | Krishna Kumar | Filter/usability findings, comparison replay, limitations and contributions |
