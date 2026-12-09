# CMP04 comparison: add one product to an empty cart

Scenario frozen in `fixtures/comparison-scenarios.json`; MCP runs use TC19, which CMP04 reuses. Product: Combination Pliers ($14.15), found the same way by every tool. Chrome 158, 1280×900, guest, live site, one worker. Run unattended on 9 Dec 2026 by `scripts/compare-cmp04.sh`, with the tool order rotated each round. Three runs per tool, so these figures are descriptive only.

## Results

| Round | Order | Cypress | Selenium | MCP (TC19) |
|---|---|---|---|---|
| 1 | Cypress → Selenium → MCP | Pass, 5.6 s | Pass, 1.3 s | Pass, 34.1 s, 14 browser calls |
| 2 | Selenium → MCP → Cypress | Pass, 3.2 s | Pass, 1.6 s | Pass, 36.0 s, 18 browser calls |
| 3 | MCP → Cypress → Selenium | Pass, 7.8 s | Pass, 1.8 s | Pass, 35.4 s, 14 browser calls |

Earlier MCP runs of TC19 (8 Dec): 45.7 s and 39.1 s, both Pass. All three tools agreed in every run, so there are no disagreements to investigate.

## What the times include

The tools do not measure the same span, so compare them only with these limits in mind.

| Tool | Timed span | Source |
|---|---|---|
| Cypress | The test, including its page visit; Cypress start-up excluded | `duration_ms` in the run record |
| Selenium | From page load to the end of the checks; browser start-up and product discovery excluded | `duration_ms` in the run record |
| MCP | The whole agent session: start-up, reading the prompt, finding the product, every browser action, screenshot and written report | `duration_ms` of the session result in `transcript.jsonl` |

Including process start-up, the script log shows about 6–11 s per Cypress run, about 2–5 s per Selenium run and 36–37 s per MCP run.

## Other measurements

| Measure | Cypress | Selenium | MCP |
|---|---|---|---|
| Human interventions during runs | 0 | 0 | 0 |
| Retries | 0 | 0 | 0 |
| Usage cost per run | none | none | $0.23–$0.28 reported by the session (account-dependent) |
| Evidence | Screenshot; error text on failure | Screenshot; URL and error on failure | Full transcript, page snapshots, screenshot, written observations |
| Setup and authoring effort | Not measured | Not measured | Not measured |

Setup and authoring effort was not timed. All three were set up in one AI-assisted session on 8 Dec 2026, so per-tool human effort cannot be separated afterwards, and no estimate is given. The scripts were written with AI assistance and reviewed before running; this must be disclosed in the report (PRD 9.1).

## Observations (not conclusions)

- The scripted checks only test what they were written to test. The MCP agent also reported, outside TC19's checks, the $00.00 line total (D02), the duplicate "Total" column heading and the false error alert (D06).
- In MCP runs the number of browser calls varied (14–18) for the same case, while the scripts take the same steps every time.
- Three runs per tool are too few to claim one tool is faster or more reliable in general.

Raw records: `results/runs/2026-12-09T1649*` to `2026-12-09T1652*`.
