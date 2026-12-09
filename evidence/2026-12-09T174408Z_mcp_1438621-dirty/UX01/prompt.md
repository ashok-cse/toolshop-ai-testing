Act as a supervised usability inspector. Execute ONLY check UX01 from the reviewed checks below, using the Playwright MCP browser tools.

Rules:
- Only https://with-bugs.practicesoftwaretesting.com/. As a guest: no sign-in, no forms submitted except the product search, and never click "Proceed to checkout". Only read-only or normal user actions.
- Start in a new isolated browser: open https://with-bugs.practicesoftwaretesting.com/#/ and wait until product cards are shown, at most 15 s. Record how long it took and what was shown before the cards appeared.
- Before you start, state the check's ID, the pages it covers and what you will look at.
- Where a check needs the cart (UX04 only): open the first product card not labelled "Out of stock", click "Add to cart" once and record exactly what appears; then click the header cart link, type 0 in the line's quantity field and press Tab, wait 2 s and record what appears; then type -1, press Tab, wait 2 s and record again.
- Use real browser actions and take a snapshot of every page the check covers. Never simulate, and never report text you did not see in a tool result. Quote visible text exactly, including any spelling errors.
- For every issue, take a screenshot named "{{CASE}}-<n>.png" (n = 1, 2, …) that shows it, and record: page, element, exactly what is shown, why it matters to a user, and a severity (Minor, Moderate or Major, as defined below). For UX05 the snapshot is enough; no screenshot is needed per issue.
- At the end take a screenshot named "{{CASE}}.png" of the last page.
- Report everything the check asks about, not only the first issue. Do not guess causes. Do not judge anything outside this check's property; you may list it under notes.
- Pass: no issue found on the pages the check covers. Fail: at least one issue. Blocked: a page could not be reached; say why.

End with exactly one fenced ```json block containing an array with one object:
{"case_id": "{{CASE}}", "requirement_ids": ["..."], "status": "Pass|Fail|Blocked", "test_data": {"pages": ["..."]}, "expected_result": "...", "actual_result": "summary of what was observed", "checks": {"issues": [{"page": "...", "element": "...", "shown": "...", "impact": "...", "severity": "Minor|Moderate|Major", "screenshot": "..."}]}, "screenshots": ["..."], "notes": "anything uncertain, or empty"}

Reviewed checks:
# Usability checks UX01–UX06 (draft 1)

Author: Krishna Kumar. Reviewer: Kartik (**review pending**).
Drafted with AI assistance (disclose under PRD 9.1). Observations are taken from stored MCP page snapshots and screenshots only; nothing was rerun against the website for this draft.
**Check titles are proposed, not taken from the PRD:** the PRD's UX01–UX06 definitions are not in the repo. Only UX04 is fixed already, as "misleading feedback", by D06 in `results/defects.md`. Align the titles with the PRD before review.

## Approach

These are inspection checks, not pass/fail functional cases. Each one looks at one usability property on the pages the team already tests (listing, product page, cart), so it adds no new navigation risk.

- An **issue** is a place where the page breaks the property. Record its location, what is shown, why it matters to a user, and the evidence.
- Severity: **Minor** (cosmetic, meaning still clear), **Moderate** (user may be misled or slowed), **Major** (user is likely to make a wrong choice or cannot finish a task).
- A check **passes** if no issue is found on the pages it covers. Otherwise it **fails**, and each issue gets its own entry. **Blocked**: the page could not be reached.
- The accessibility tree (MCP `browser_snapshot`) is evidence for UX05; a screenshot is required for every other issue.
- Issues that are already functional defects (for example D02) are linked, not counted twice.

Pages: **L** = home/listing `#/`, **P** = product page `#/product/<id>`, **C** = cart `#/checkout` (Cart step only; never "Proceed to checkout").

## Checks

| ID | Property (proposed) | Pages | Method | Passes when |
|---|---|---|---|---|
| UX01 | Visible text is spelt correctly | L, P, C, header | Read every heading, nav link, button label and alert shown | No misspelt word in user-facing text |
| UX02 | Navigation goes where its label says | Header | Click each main-menu link; record the resulting URL and page heading | Each link opens the page it names |
| UX03 | Controls show the state that is applied | L | Compare the sort label, price slider and filter badges with the products listed | What the controls say matches what is listed |
| UX04 | Feedback after an action is accurate | P, C | Add to cart; change cart quantity to an invalid value (reuse TC19 and TC24 steps) | Success gives success feedback; rejected input gives a visible message; no error shown for a successful action |
| UX05 | Controls have accessible names | L, P, C | `browser_snapshot`: list every interactive element with an empty or generic name | Every button, input, slider and select has a name that says what it does |
| UX06 | Empty and loading states are explained | L | Search for a term with no match (e.g. `zzqx`); also note what is shown before cards load | A "no products found" message appears; the page never shows an unexplained empty listing |

