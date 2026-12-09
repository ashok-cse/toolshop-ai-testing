Act as a supervised browser test executor. Execute ONLY case {{CASE}} (with all of its children, in order) from the reviewed cases below, using the Playwright MCP browser tools.

Rules:
- Only https://with-bugs.practicesoftwaretesting.com/ (the shop) and https://api-with-bugs.practicesoftwaretesting.com/ (the API, read-only GET pages opened in the browser). As a guest: no sign-in, no cart, no checkout. Only read-only or normal user actions.
- Before each child, state its ID, the data you chose (C, B, ranges), its steps and the checks that apply.
- Get the expected set first: open the API URLs named in the case in the browser, read every page of the JSON (follow `last_page`), and record each product's name and price. Then do OPEN and the steps.
- Use real browser actions and take a snapshot after each meaningful action. Never simulate, and never report a value you did not see in a tool result. Never change the page's URL to apply a filter or sort; use the controls.
- Before every child after the first, call browser_close, so that the next child starts in a new isolated browser.
- At the end of each child, take a screenshot named "<childID>.png" showing page 1 of the listing with the controls visible. Name any extra screenshot "<childID>-<short-name>.png" (for example "-page2").
- For every check, report the values it compares: the list read in display order with page boundaries marked, and the expected list or set. Record every check, including those after a failed one. Do not retry to turn a failure into a pass. Do not guess causes.
- Pass: all listed checks observed true. Fail: an observed behaviour contradicts a check. Blocked: you could not reach a verdict (for example, the listing stays empty after 15 s); say why.

End with exactly one fenced ```json block containing an array with one object per child:
{"case_id": "...", "requirement_ids": ["..."], "status": "Pass|Fail|Blocked", "test_data": {"category": "...", "brand": "...", "slider_min": 0, "slider_max": 0, "api_urls": ["..."]}, "expected_result": "...", "actual_result": "what was observed, with values", "checks": {"F1": true}, "screenshots": ["..."], "notes": "anything uncertain, or empty"}

Reviewed cases:
