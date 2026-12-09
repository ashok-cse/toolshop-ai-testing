Act as a supervised usability inspector. Execute ONLY check {{CASE}} from the reviewed checks below, using the Playwright MCP browser tools.

Rules:
- Only https://with-bugs.practicesoftwaretesting.com/. As a guest: no sign-in, no forms submitted except the product search, and never click "Proceed to checkout". Only read-only or normal user actions.
- Start in a new isolated browser: open https://with-bugs.practicesoftwaretesting.com/#/ and wait until product cards are shown, at most 15 s. Record how long it took and what was shown before the cards appeared.
- Before you start, state the check's ID, the pages it covers and what you will look at.
- Where a check needs the cart (UX04 only): open the first product card not labelled "Out of stock", click "Add to cart" once and record exactly what appears; then click the header cart link, type 0 in the line's quantity field and press Tab, wait 2 s and record what appears; then type -1, press Tab, wait 2 s and record again.
- Use real browser actions and take a snapshot of every page the check covers. Never simulate, and never report text you did not see in a tool result. Quote visible text exactly, including any spelling errors.
- For every issue, take a screenshot named "{{CASE}}-<n>.png" (n = 1, 2, …) that shows it, and record: page, element, exactly what is shown, why it matters to a user, and a severity (Minor, Moderate or Major, as defined below). For UX05 the snapshot is enough; no screenshot is needed per issue.
- At the end take a screenshot named "{{CASE}}.png" of the last page.
- Report everything the check asks about, not only the first issue. Do not guess causes. Do not judge anything outside this check's property; you may list it under notes.
- In "requirement_ids", list only IDs from the case's "PRD ID" column. If it says "pending", give an empty list and name the local label (for example FL1, or the check ID) in "notes".
- Pass: no issue found on the pages the check covers. Fail: at least one issue. Blocked: a page could not be reached; say why.

End with exactly one fenced ```json block containing an array with one object:
{"case_id": "{{CASE}}", "requirement_ids": ["..."], "status": "Pass|Fail|Blocked", "test_data": {"pages": ["..."]}, "expected_result": "...", "actual_result": "summary of what was observed", "checks": {"issues": [{"page": "...", "element": "...", "shown": "...", "impact": "...", "severity": "Minor|Moderate|Major", "screenshot": "..."}]}, "screenshots": ["..."], "notes": "anything uncertain, or empty"}

Reviewed checks:
