# Presentation deck: 10 minutes + 5 minutes questions (assembly, Krishna Kumar)

One slide list for the whole talk, in speaking order, built from the four segments in this folder. Each speaker's words and likely questions stay in their own `*-segment.md`; change those first, then this list. Every file named below was checked to exist on 10 Dec 2026. Paths are relative to the repository root.

## Timing

| Time | Speaker | Slides | Segment |
|---|---|---|---|
| 0:00–2:30 | Ashok Kumar Meena | 1–4 | `presentation/ashok-segment.md` |
| 2:30–5:00 | Karthik | 5–8 | `presentation/kartik-segment.md` |
| 5:00–7:30 | Dereck Boateng | 9–12 | `presentation/dereck-segment.md` |
| 7:30–10:00 | Krishna Kumar | 13–16 | `presentation/krishna-segment.md` |

Sixteen slides in ten minutes is about 37 s a slide; each speaker has four. Rehearse once end to end with a timer before the final version.

## Slides

| # | Time | Title | Show | Source |
|---|---|---|---|---|
| 1 | 0:00–0:30 | Scope | Site home page (live, or a saved screenshot); the host guard, `lib/targets.mjs` | Ashok |
| 2 | 0:30–1:10 | Architecture | Diagram below | Ashok |
| 3 | 1:10–1:45 | Proof of real MCP use | Excerpt of `evidence/2026-12-08T215321Z_mcp_nocommit/TC19/transcript.jsonl`: navigate, click, snapshot with their tool-call IDs | Ashok |
| 4 | 1:45–2:30 | One cart finding (D01) | `evidence/2026-12-08T215321Z_mcp_nocommit/TC20/TC20a.png` beside the expected values | Ashok |
| 5 | 2:30–3:05 | Search and details: design | Expected-set table from `docs/test-cases/search-TC01-TC06.md` | Karthik |
| 6 | 3:05–3:45 | One search finding (D12, D13) | `evidence/2026-12-09T175520Z_mcp_82d5362/TC03/TC03b.png` | Karthik |
| 7 | 3:45–4:15 | Results | Results table from `report/sections/kartik.md` B; `evidence/2026-12-09T185610Z_mcp_85ecf61/TC08/TC08a.png` | Karthik |
| 8 | 4:15–5:00 | A false pass, caught in review | CMP01 table from `report/sections/kartik.md` E | Karthik |
| 9 | 5:00–5:40 | Data and independent expectations | `evidence/2026-12-09T184534Z_cypress_0004e28/CMP02/CMP02-listing.png` with an arrow to the detail page | Dereck |
| 10 | 5:40–6:20 | CMP02 result | `evidence/2026-12-09T184534Z_cypress_0004e28/CMP02/CMP02-detail.png`; `observed.json` from the Cypress and Selenium runs | Dereck |
| 11 | 6:20–7:00 | Comparison and review | Four-case outcome table from `report/sections/dereck.md` B | Dereck |
| 12 | 7:00–7:30 | Limits and handover | Text only | Dereck |
| 13 | 7:30–8:10 | Filter and sort (D07, D09, D08) | `evidence/2026-12-09T184819Z_claude-in-chrome_6512812/TC16/TC16-page1.jpg` (AI-driven visible-Chrome run, label it so) beside the expected ascending list; `evidence/2026-12-09T190822Z_mcp_5bcc737/TC18/TC18b.png` | Krishna Kumar |
| 14 | 8:10–8:50 | Usability (D10, D11) | `evidence/2026-12-09T174518Z_mcp_1438621-dirty/UX02/UX02-2.png`; `evidence/2026-12-09T174518Z_mcp_1438621-dirty/UX03/UX03-4.png` | Krishna Kumar |
| 15 | 8:50–9:25 | Comparison replay (CMP03) | CMP03 table from `report/sections/krishna.md` E; one Cypress error line beside the agent's summary | Krishna Kumar |
| 16 | 9:25–10:00 | Limitations and contributions | Contribution table from `report/sections/shared.md` 13 | Krishna Kumar |

## Architecture diagram (slide 2, draft for Ashok to confirm)

```mermaid
flowchart LR
  C[Reviewed case file<br/>cut before review notes] --> R[run-mcp-case.mjs<br/>prompt]
  R --> A[Claude agent<br/>user tools only]
  A --> M[Playwright MCP<br/>pinned]
  M --> B[Headless Chrome<br/>1280×900, host guard]
  B --> E[Transcript, snapshots,<br/>screenshots]
  E --> J[Run record<br/>results/runs/]
  J --> H[Human review<br/>results/reviews/]
  F[fixtures/comparison-scenarios.json] --> CY[Cypress] & SE[Selenium]
  CY --> J
  SE --> J
```

## Before the final version

- **Slide 2:** Ashok confirms or redraws the diagram.
- **Slides 9–12:** Dereck adds one real API assertion only after API01–API12 have reviewed results (his segment says the same). Until then the segment must not present API execution as done.
- **Every speaker:** do not call an AI-driven visible-browser run "manual verification" (MV01, MV03, MV04); state that MV02 is not done.
- **Back-up:** if the live site fails, show the saved screenshots named above, labelled as earlier evidence.
- **Slide format:** build the slides from this list in the tool the team chooses, and keep this file as the speaking plan.
