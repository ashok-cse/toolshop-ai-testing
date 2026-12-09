# Report and slide assembly (Krishna Kumar)

Working plan for putting the final report and slides together. Krishna assembles (`docs/team-responsibilities.md`); each member writes the sections for their own work. **The chapter list below is a proposal; align it with the PRD's required report structure before writing more.**

Target: at least 25 pages without cover and references (`docs/submission-checklist.md`). At about 400–450 words per page with tables and figures, that is roughly 9,000–11,000 words. Drafts so far: about 3,400 words (Ashok 1,570, Krishna 1,820), status 9 Dec 2026.

## Proposed chapters

| # | Chapter | Source | Status |
|---|---|---|---|
| 1 | Introduction: goal, system under test, scope and exclusions | README, PRD; `report/sections/shared.md` | Draft (Krishna) |
| 2 | Environment and MCP setup | `report/sections/ashok.md` A; `results/environment/*.md` | Draft (Ashok); add Windows notes (Node PATH, Cypress download) |
| 3 | Method: AI-assisted design, review, supervised execution, evidence and records | Ashok A–B, Krishna D; `lib/recorder.mjs` schema | Drafts to merge |
| 4 | Requirements and test design, per module | Search/details (Kartik), filter/sort and usability (Krishna A, C), cart (Ashok B), API (its owner) | Kartik and API sections missing |
| 5 | Execution results, per module | Krishna B, C; Ashok C; `results/SUMMARY.md` | Kartik and API sections missing |
| 6 | Defects D01–D17 | `results/defects.md`; `report/sections/shared.md` | Summary drafted (Krishna) |
| 7 | Review and corrections of AI output | Ashok B and D; Krishna's review notes; Kartik's review of TC13–TC18 (oracle finding) | Drafts to merge |
| 8 | Prompt refinement (P02) and execution prompts (P03) | Ashok D; Krishna D | Rubric scores pending |
| 9 | Tool comparison CMP01–CMP04 | Ashok E (CMP04), Krishna E (CMP03); CMP01/CMP02 owners | CMP01/CMP02 write-ups missing |
| 10 | Manual verification MV01–MV04 and usability summary | `results/manual/`; `report/sections/shared.md` | Usability summary drafted; MV01–MV04 not done |
| 11 | Limitations and threats to validity | Ashok F, Krishna G; shared, changing data | Drafts to merge |
| 12 | AI assistance disclosure (PRD 9.1) | `report/sections/shared.md` | Draft (Krishna) |
| 13 | Contribution statement | `report/sections/shared.md`; each member writes their own row | Krishna's row drafted |

## Figures to include

One representative screenshot per module (checklist item), for example:

| Module | Candidate | Shows |
|---|---|---|
| Cart | `evidence/2026-12-08T215321Z_mcp_nocommit/TC20/TC20a.png` | D01: quantity 2 instead of 3 |
| Filter/sort | `evidence/2026-12-09T181036Z_mcp_49ef5d1-dirty/TC16/TC16.png` | D07: "Price (Low - High)" with $125.23 first |
| Usability | `evidence/2026-12-09T174518Z_mcp_1438621-dirty/UX02/UX02-2.png` | D10: 404 page from the Categories menu |
| Search/details | (Kartik to choose) | |

Also: the architecture diagram from Ashok's segment (prompt → agent → MCP → Chrome → transcript → record).

## Slides

Segments exist for Ashok (`presentation/ashok-segment.md`) and Krishna (`presentation/krishna-segment.md`); the 2:30–5:00 and 5:00–7:30 segments still to come. Assemble into one deck once all four exist; keep each segment to its time.

## Open before assembly

- PRD chapter structure and requirement IDs (all filter, sort, usability and search IDs are `pending`).
- Reviewer verdicts: all 114 records await human review.
- MV01–MV04.
- Rerun of TC13, TC14b and TC18 once the Hand Tools category is back in the shop.
