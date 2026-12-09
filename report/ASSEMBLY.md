# Report and slide assembly (Krishna Kumar)

Working plan for putting the final report and slides together. Krishna assembles (`docs/team-responsibilities.md`); each member writes the sections for their own work. **The chapter list below is a proposal; align it with the PRD's required report structure before writing more.**

Target: at least 25 pages without cover and references (`docs/submission-checklist.md`). At about 400–450 words per page with tables and figures, that is roughly 9,000–11,000 words. The earlier estimate was about 7,300 words before Dereck's draft was added. His CMP02/method/strategy/risk text is now in `report/sections/dereck.md`; the API results section remains open. Recount after chapter assembly rather than treating draft word counts as final pages.

## Proposed chapters

| # | Chapter | Source | Status |
|---|---|---|---|
| 1 | Introduction: goal, system under test, scope and exclusions | README, PRD; `report/sections/shared.md` | Draft (Krishna) |
| 2 | Environment and MCP setup | `report/sections/ashok.md` A; `results/environment/*.md` | Draft (Ashok); add Windows notes (Node PATH, Cypress download) |
| 3 | Method: AI-assisted design, review, supervised execution, evidence and records | Ashok A–B, Krishna D, Dereck A; `lib/recorder.mjs` schema | Drafts to merge |
| 4 | Requirements and test design, per module | Search/details (Kartik), filter/sort and usability (Krishna A, C), cart (Ashok B), API (Dereck) | API section missing |
| 5 | Execution results, per module | Krishna B, C; Ashok C; Kartik; `results/SUMMARY.md` | API section missing |
| 6 | Defects D01–D18 | `results/defects.md`; `report/sections/shared.md` | Summary drafted (Krishna) |
| 7 | Review and corrections of AI output | Ashok B and D; Krishna's review notes; Kartik's review of TC13–TC18 (oracle finding) | Drafts to merge |
| 8 | Prompt refinement (P02), execution prompts (P03), failure analysis (P04) | Ashok D; Krishna D; `prompts/P04-failure-analysis.md` (Dereck) | Rubric scored (AI-proposed scores adopted by Ashok; disclose); P04 draft prepared, with no execution/refinement result claimed |
| 9 | Tool comparison CMP01–CMP04 | Ashok E (CMP04), Krishna E (CMP03), Kartik (CMP01); `report/sections/dereck.md` B (CMP02) | All four write-ups drafted; API execution remains open |
| 10 | Manual verification MV01–MV04 and usability summary | `results/manual/`; `report/sections/shared.md` | Usability summary drafted; MV01 and MV04 replaced by AI-driven runs (deviation, disclosed); MV02 and MV03 not done by hand |
| 11 | Limitations and threats to validity | Ashok F, Krishna G; Dereck C; shared, changing data | Drafts to merge |
| 12 | AI assistance disclosure (PRD 9.1) | `report/sections/shared.md` | Draft (Krishna) |
| 13 | Contribution statement | `report/sections/shared.md`; each member writes their own row | Dereck's verified work and open scope recorded in his row; each member confirms their own contribution |

## Figures to include

One representative screenshot per module (checklist item), for example:

| Module | Candidate | Shows |
|---|---|---|
| Cart | `evidence/2026-12-08T215321Z_mcp_nocommit/TC20/TC20a.png` | D01: quantity 2 instead of 3 |
| Filter/sort | `evidence/2026-12-09T181036Z_mcp_49ef5d1-dirty/TC16/TC16.png` | D07: "Price (Low - High)" with $125.23 first |
| Usability | `evidence/2026-12-09T174518Z_mcp_1438621-dirty/UX02/UX02-2.png` | D10: 404 page from the Categories menu |
| Search/details | `evidence/2026-12-09T175520Z_mcp_82d5362/TC03/TC03b.png` (Kartik's choice) | D12: "hammer" finds 6 products, without Sledgehammer |

Also: the architecture diagram from Ashok's segment (prompt → agent → MCP → Chrome → transcript → record).

## Slides

Segments now exist for all four members (`presentation/*-segment.md`), including Dereck's 5:00–7:30 draft. His API example remains pending execution. Assemble into one deck and keep each segment to its time.

## Open before assembly

- PRD chapter structure and requirement IDs (all filter, sort, usability and search IDs are `pending`).
- Reviewer verdicts: 155 of 163 records await human review (the other 8 are superseded).
- MV02 and MV03 (MV01 and MV04 replaced by AI-driven runs, disclosed).
- Rerun of TC13, TC14b and TC18: done (run `2026-12-09T190822Z_mcp_5bcc737`) after the Hand Tools category returned.
