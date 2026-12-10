# Report and slide assembly (Krishna Kumar)

Working plan for putting the final report and slides together. `npm run report:assemble` builds `report/REPORT.md` from the sections in this chapter order and lists the missing parts; rerun it after any section changes and never edit `REPORT.md` by hand. Krishna assembles (`docs/team-responsibilities.md`); each member writes the sections for their own work. **The chapter list below is a proposal; align it with the PRD's required report structure before writing more.**

Target: at least 25 pages without cover and references (`docs/submission-checklist.md`). At about 400–450 words per page with tables and figures, that is roughly 9,000–11,000 words. Assembled draft (`report/REPORT.md`): about 11,200 words, roughly 26 pages at 425 words/page, status 10 Dec 2026, with all of Dereck's sections (`report/sections/dereck.md` A–G: method, CMP02, risks, API design and results, P04 analysis, open work) and the shared overviews for chapters 7 and 11; rerun `npm run report:assemble` to recount. This is a draft estimate, not proof of the required 25 formatted pages. PRD alignment and independent review remain open.

## Proposed chapters

| # | Chapter | Source | Status |
|---|---|---|---|
| 1 | Introduction: goal, system under test, scope and exclusions | README, PRD; `report/sections/shared.md` | Draft (Krishna) |
| 2 | Environment and MCP setup | `report/sections/ashok.md` A; `results/environment/*.md` | Draft (Ashok); add Windows notes (Node PATH, Cypress download) |
| 3 | Method: AI-assisted design, review, supervised execution, evidence and records | `report/sections/shared.md` 3 (draws on Ashok A–B, Krishna D, Dereck A, `lib/recorder.mjs`) | Draft (Krishna); Dereck A placed after it with a bridging paragraph. Remaining overlap (target hosts, records, review) is in Dereck's text: his to trim if he agrees; peer review pending |
| 4 | Requirements and test design, per module | Search/details (Kartik), filter/sort and usability (Krishna A, C), cart (Ashok B), API (Dereck D) | API draft included; assumptions/PRD review pending |
| 5 | Execution results, per module | Krishna B, C; Ashok C; Kartik; Dereck E; `results/SUMMARY.md` | API evidence included; corrected run 10 Pass, 2 Fail, 0 Blocked; provisional verdicts |
| 6 | Defects D01–D18 | `results/defects.md`; `report/sections/shared.md` | Summary drafted (Krishna) |
| 7 | Review and corrections of AI output | `report/sections/shared.md` 7 (overview, Krishna); Kartik D; Krishna F; Ashok B (ch. 4) and Dereck B (ch. 9) referenced | Overview drafted (who reviewed what, five kinds of correction, what is not yet reviewed); members' sections follow |
| 8 | Prompt refinement (P02), execution prompts (P03), failure analysis (P04) | Ashok D; Krishna D; Dereck F; `prompts/P04-failure-analysis.md` | Rubric scored (AI-proposed scores adopted by Ashok; disclose); P04 applied as AI-assisted author analysis in Dereck F; no independent review or measured refinement gain claimed |
| 9 | Tool comparison CMP01–CMP04 | Ashok E (CMP04), Krishna E (CMP03), Kartik (CMP01); `report/sections/dereck.md` B (CMP02) | All four write-ups included; independent verdict review pending |
| 10 | Manual verification MV01–MV04 and usability summary | `results/manual/`; `report/sections/shared.md` | Usability summary drafted; MV01, MV03 and MV04 replaced by AI-driven runs (deviation, disclosed); MV02 not done |
| 11 | Limitations and threats to validity | `report/sections/shared.md` 11 (overview, Krishna); Ashok F, Kartik F, Krishna G; Dereck C and G | Overview drafted (cross-cutting threats by internal, construct and external validity); members' lists follow it. Each member may drop points the overview now covers |
| 12 | AI assistance disclosure (PRD 9.1) | `report/sections/shared.md` | Draft (Krishna) |
| 13 | Contribution statement | `report/sections/shared.md`; each member writes their own row | Dereck's verified work and open scope recorded in his row; each member confirms their own contribution |

## Figures to include

One representative screenshot per module (checklist item). They are placed in chapter 6 by `npm run report:assemble`; each was checked by eye against its caption. An API figure (Dereck) is still to choose.

| Module | Candidate | Shows |
|---|---|---|
| Cart | `evidence/2026-12-08T215321Z_mcp_nocommit/TC20/TC20a.png` | D01: quantity 2 instead of 3 |
| Filter/sort | `evidence/2026-12-09T190822Z_mcp_5bcc737/TC18/TC18b.png` (replaces TC16.png, which does not show the selected sort option) | D07: "Price (Low - High)" selected, Hammer prices falling from $20.14 |
| Usability | `evidence/2026-12-09T174518Z_mcp_1438621-dirty/UX02/UX02-2.png` | D10: 404 page from the Categories menu |
| Search/details | `evidence/2026-12-09T175520Z_mcp_82d5362/TC03/TC03b.png` (Kartik's choice) | D12: "hammer" finds 6 products, without Sledgehammer |

Also: the architecture diagram from Ashok's segment (prompt → agent → MCP → Chrome → transcript → record).

## Slides

Segments exist for all four members (`presentation/*-segment.md`). They are assembled into one slide list, `presentation/DECK.md` (16 slides, four per speaker, every asset checked to exist). Dereck's segment now includes actual API results; `DECK.md` (slides 9–12) still says he adds one API assertion only after the API results are reviewed. Still to do: peer review, and rehearse once end to end with a timer.

## Open before assembly

- PRD chapter structure and requirement IDs (all filter, sort, usability and search IDs are `pending`).
- Reviewer verdicts: see the current generated `results/SUMMARY.md`; API and CMP02 verdicts still await independent result review.
- MV02 (MV01, MV03 and MV04 replaced by AI-driven runs, disclosed).
- Dereck's required setup browser check: environment/installation recorded; direct transport attempt blocked by ENOSPC.
- Review API01–API12 consumer profiles, case definitions and raw results with Ashok; confirm the local requirement assumptions.
- Rerun of TC13, TC14b and TC18: done (run `2026-12-09T190822Z_mcp_5bcc737`) after the Hand Tools category returned.
