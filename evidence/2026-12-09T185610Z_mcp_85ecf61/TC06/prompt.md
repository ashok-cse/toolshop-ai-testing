Act as a supervised browser test executor. Execute ONLY case TC06 (with all of its children, in order) from the reviewed cases below, using the Playwright MCP browser tools.

Rules:
- Only https://with-bugs.practicesoftwaretesting.com/, product search and product details as a guest. No sign-in, and never click "Proceed to checkout". Only read-only or normal user actions.
- Before each child, state its ID, preconditions, steps and expected result.
- Use real browser actions and take a snapshot after each meaningful action. Never simulate, and never report a value you did not see in a tool result.
- Before every child after the first, call browser_close, so that the next child starts in a new isolated browser with an empty cart.
- At the end of each child, take a screenshot with filename "<childID>.png" showing the final page (full page if needed). Name any extra screenshot "<childID>-<short-name>.png".
- Record every check, including those after a failed one. Do not retry to turn a failure into a pass. Do not guess causes.
- In "requirement_ids", list only IDs from the case's "PRD ID" column (for example FR03). If it says "pending", give an empty list and name the local label (for example SE1) in "notes".
- Pass: all listed checks observed true. Fail: an observed behavior contradicts a check. Blocked: you could not reach a verdict; say why.

End with exactly one fenced ```json block containing an array with one object per child:
{"case_id": "...", "requirement_ids": ["..."], "status": "Pass|Fail|Blocked", "test_data": {...}, "expected_result": "...", "actual_result": "what was observed, with values", "checks": {"E1": true}, "screenshots": ["..."], "notes": "anything uncertain, or empty"}

Reviewed cases:

# Product search cases TC01–TC06 (draft 1)

Author: Karthik. Reviewer: Dereck (**review pending**).
Designed from the live site on 9 December 2026 (guest, headless Chrome, 1280×900). What was seen while designing is listed at the end as design notes, not as results.

**Traceability (deferred):** SE1–SE4 are local working labels, not PRD IDs. The "PRD ID" column holds only confirmed IDs; "pending" means not yet confirmed, and no ID is guessed. Result records list only confirmed PRD IDs in `requirement_ids` (empty while pending, with a note naming the local label). Records made before this rule (run `2026-12-09T175520Z_mcp_82d5362` and the TC09 rerun `2026-12-09T181351Z_mcp_590fcef`) carry local labels in `requirement_ids`; they are kept as recorded and are not verified mappings. The report must state this until the PRD mapping is applied.

## Shared rules

Working requirements (map to PRD IDs):

| ID | Working requirement (local label) | PRD ID |
|---|---|---|
| SE1 | Searching for a term lists every product whose name matches it, and only those. | pending |
| SE2 | Matching ignores letter case and leading or trailing spaces. | pending |
| SE3 | A search with no match says so visibly, without listing products. | pending |
| SE4 | Clearing the search restores the unfiltered listing. | pending |

Assumptions (team to confirm):

| ID | Assumption |
|---|---|
| S1 | A product matches when its name contains the whole search term, ignoring case and surrounding spaces. Description text is not searched. |
| S2 | The expected result sets come from the catalog of 9 Dec 2026 (26 products, `GET /products` pages 1–3), not from the site's search output. |
| S3 | Every expected set has at most 9 products, so all results fit on the first page. |

Expected sets from the catalog (S1, S2):

| Term | Products whose name contains it |
|---|---|
| `Thor Hammer`, `thor hammer`, `Thor` | Thor Hammer |
| `ham`, `hammer` | Claw Hammer with Shock Reduction Grip, Hammer, Claw Hammer, Thor Hammer, Sledgehammer, Claw Hammer with Fiberglass Handle, Court Hammer (7) |
| `Pliers` | Combination Pliers, Pliers, Long Nose Pliers, Slip Joint Pliers (4) |
| `zzzz-no-such-tool`, `%` | none |

- **OPEN**: new isolated browser; go to `https://with-bugs.practicesoftwaretesting.com/#/`; wait until product cards are shown; record the names of all cards shown, in order (the initial listing).
- **SEARCH(t)**: click the search field, clear it, type t exactly (including any spaces), click the "Search" button, wait 3 s.
- **RESET**: click the "X" (reset) button next to the search field, wait 3 s.

Checks:

| Check | True when |
|---|---|
| E1 | A caption shows the search term (e.g. "Searched for: t"), spaces trimmed |
| E2 | Every product in the expected set is listed |
| E3 | Every listed product is in the expected set (S1) |
| E4 | No product cards are listed |
| E5 | A visible message says that no products were found |
| E6 | The search field shows no text. The accessibility snapshot may omit an empty field's value, so judge E6 from a screenshot of the search field taken after the last step: true if the field is visibly empty |
| E7 | The listing shows the same names, in the same order, as the initial listing |
| E8 | No search caption is shown |

Start each child with OPEN. A child fails if any listed check is false; report every check, so that one failure does not hide another. If the listing cannot be reached, the child is Blocked.

## Cases

| ID | Local req. | PRD ID | Steps | Expected | Technique |
|---|---|---|---|---|---|
| TC01 | SE1 | pending | SEARCH(`Thor Hammer`) | E1, E2, E3: {Thor Hammer} | Positive; exact full name |
| TC02 | SE2 | pending | SEARCH(`thor hammer`) | E1, E2, E3: {Thor Hammer} | Equivalence; letter case |
| TC03a | SE1 | pending | SEARCH(`ham`) | E1, E2, E3: the 7 hammers | Partial term inside words |
| TC03b | SE1 | pending | SEARCH(`hammer`) | E1, E2, E3: the 7 hammers, Sledgehammer included | Whole word that is also part of a word |
| TC04 | SE3 | pending | SEARCH(`zzzz-no-such-tool`) | E1, E4, E5 | Negative; no match |
| TC05a | SE2 | pending | SEARCH(`  Thor  `) (two spaces either side) | E1, E2, E3: {Thor Hammer} | Boundary; surrounding spaces |
| TC05b | SE1, SE3 | pending | SEARCH(`%`) | E1, E4, E5 | Negative; special character |
| TC06a | SE4 | pending | SEARCH(`Pliers`); RESET | E6, E7, E8 | State transition; filtered → unfiltered |
| TC06b | SE4 | pending | SEARCH(`Pliers`); clear the search field; click "Search", wait 3 s | E6, E7, E8 | Empty term after a search |

