# Presentation segment 7:30–10:00: Krishna Kumar (draft)

| Time | Slide | Say | Show |
|---|---|---|---|
| 7:30–8:10 | Filter and sort | The expected sets come from the full catalogue, regenerated before each run, because the shared data changed under us; Kartik's review showed that the API's own filter was a weak oracle. Category filters pass; the brand filter shows hidden rentals; every sort option gives the reverse order, also after filtering; the price slider filters nothing | TC16-page1.jpg from the visible-Chrome run `2026-12-09T184819Z_claude-in-chrome_6512812` ("Price (Low - High)" selected, $125.23 first; AI-driven, not manual) next to the expected ascending list; TC18b.png from run `2026-12-09T190822Z_mcp_5bcc737` (Hammer, $20.14 first). Not the MCP TC16.png: it shows neither the selected option nor the first prices |
| 8:10–8:50 | Usability | Six inspection checks, all failing. Most striking: "Chainsaws" in the menu opens a 404 page, and "Show only eco-friendly products" changes nothing. Our earlier candidates were hidden from the agent, so the run checked them independently, and it corrected one of mine (the ECO badge) | UX02-2.png (404); UX03-4.png (eco filter ticked, drills without an ECO badge) |
| 8:50–9:25 | Comparison replay | CMP03: Cypress, Selenium and the agent all fail on the same fault. The scripts say "page 1 out of order" in 16–27 s; the agent takes 75 s and $0.71, but reports the full reversed order and the slider mismatch on its own | CMP03 table; one Cypress error line beside the agent's summary |
| 9:25–10:00 | Limitations and contributions | Headless Chrome, one to three runs per case, verdicts awaiting review, assumptions K1–K5 reviewed but not confirmed against the PRD, UX titles not yet matched to the PRD. Three of the four manual checks (MV01, MV03, MV04) were replaced by AI-driven runs in a visible browser: a disclosed deviation, not manual verification. My contributions: TC13–TC18, UX01–UX06, CMP03, the P03 prompt variants and runner changes, the review of the cart cases, and the assembly of the report and this deck | Contribution table from `docs/team-responsibilities.md` |

Back-up if the live site fails: the saved screenshots from runs `2026-12-09T173114Z_mcp_bdf1736` and `2026-12-09T174518Z_mcp_1438621-dirty`, labelled as earlier evidence.

Likely questions:
- Why trust your oracle? After review we stopped using the API's filter and sort, which are under test, and built the expected sets from the full product catalogue. The sort faults are also visible without any oracle: "Low - High" plainly lists high prices first.
- Could the agent have been biased towards failures? No: the observations and review notes were cut from what it saw (section D of the report).
- Is a 0 % sort pass rate a test problem? No. The filters pass in the same runs, and two script tools agree with the agent.
