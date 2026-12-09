# Presentation segment 2:30–5:00: Karthik (draft)

| Time | Slide | Say | Show |
|---|---|---|---|
| 2:30–3:05 | Search and details: design | Twelve cases, 22 children: exact, partial, no-match and special-character searches; quantity boundaries 0, -1, 1, 99, 100; out of stock; unknown product. The expected sets come from the full catalogue with one written match rule, never from the search under test | The expected-set table from the case file |
| 3:05–3:45 | One search finding | "ham" finds all 7 hammers; "hammer" finds 6. Sledgehammer is missing (D12). And "Thor Hammer" lists six hammers, not one (D13, if our match rule holds) | TC03b.png: "6 products found for 'hammer'" |
| 3:45–4:15 | Results | 10 Pass, 10 Fail, 2 Blocked. The two Blocked are the agent's limit: it reads an accessibility snapshot and cannot see an empty field or an image; the screenshots show both were fine. Defects D12–D17, two of them Medium (Sledgehammer, the +/− buttons) | Results table; TC08a ("+" clicked, quantity still 1) |
| 4:15–5:00 | A false pass, caught in review | CMP01's first version checked only that Thor Hammer was among the results: Cypress and Selenium passed six times. Dereck's review caught it; with the full expected set, both fail, like the agent. I found the same weakness in Krishna's filter oracle, and his rerun turned a pass into D09. A test is only as strict as its oracle, whoever runs it | CMP01 table: 6 lenient Passes, then Fail in all three tools |

Back-up if the live site fails: the saved screenshots from run `2026-12-09T175520Z_mcp_82d5362`, labelled as earlier evidence.

Likely questions:
- Is the match rule S1 right? It is our assumption, stated with the cases. D12 does not depend on it: "ham" finds Sledgehammer and "hammer" does not.
- Why are two cases Blocked, not Pass? The agent's rule is to report Blocked when it cannot observe a check. A person decides from the screenshot; we did not let the agent guess.
- Why trust the agent's Fail? Each verdict links to its browser calls and screenshot, and the scripts agree on CMP01.
