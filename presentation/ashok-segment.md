# Presentation segment 0:00–2:30: Ashok (draft)

| Time | Slide | Say | Show |
|---|---|---|---|
| 0:00–0:30 | Scope | Toolshop "with bugs", guest user, four modules; nothing outside the assigned site | Site home page; the host guard |
| 0:30–1:10 | Architecture | Claude + Playwright MCP runs the required browser cases. Cypress and Selenium replay four shared scenarios. Every attempt is recorded, including failures | Diagram: prompt → agent → MCP → Chrome → transcript and screenshots → record |
| 1:10–1:45 | Proof of real MCP use | Each verdict links to tool-call IDs in the transcript; a Pass with no browser calls becomes Blocked | One transcript excerpt from TC19: navigate, click, snapshot |
| 1:45–2:30 | One cart finding | TC20a: add 1, then add 2 of the same product. Expected 3, the cart shows 2 (D01). The agent also noticed the $00.00 line total that the scripts did not check | TC20a.png, side by side with the expected values |

Back-up if the live site fails: the saved screenshots and transcript from run `2026-12-08T215321Z`, labelled as earlier evidence.

Likely questions:
- How do we know Claude really used MCP? The transcript, the tool-call IDs, and the rule that turns a Pass without browser calls into Blocked.
- What did I correct? The six review corrections (Home link, per-requirement checks, wording, values, reload, stock label).
- Why are expected results valid on a buggy site? They come from requirements and stated assumptions, never from the site's output.
