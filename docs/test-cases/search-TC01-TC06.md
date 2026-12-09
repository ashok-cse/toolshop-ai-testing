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

## Design notes (observed 9 Dec 2026 while designing; not results)

These shaped the cases. Each needs an MCP run and a human check before it is reported as a defect.

- `Thor Hammer` listed 6 products (every hammer except Sledgehammer); the API's `/products/search?q=Thor Hammer` gave the same 6. `Thor` alone gave only Thor Hammer.
- `hammer` listed 6 products without Sledgehammer, while `ham` listed all 7. The API search agreed with both.
- `%` and `<b>x</b>`: the full first page stayed listed; `%` showed no caption.
- `zzzz-no-such-tool`: no cards and the text "0 products found for 'zzzz-no-such-tool'".
- `  Thor  ` was trimmed: caption "Searched for: Thor", one result.
- Reset emptied the field, removed the caption and restored 9 cards.
- One scripted search for `Pliers` in a fresh page showed the unfiltered 9 cards, while an earlier one showed the 4 pliers. The cause is unknown; check timing before reporting it.
- The listing has category and brand filters; they belong to TC13–TC18 (Krishna Kumar), not here.

## Revisions after the first run

- **E6 (draft 2, 9 Dec):** in run `2026-12-09T175520Z_mcp_82d5362` the agent marked TC06a Blocked because the snapshot does not show an empty field's value. E6 now names what to observe (a screenshot of the field). Rerun of TC06 below.

## Execution status (MCP, awaiting human review)

Run `2026-12-09T175520Z_mcp_82d5362`, 9 Dec 2026, operator Karthik, model `claude-opus-5-5`, Playwright MCP 0.0.86, headless Chrome 1280×900. Records: `results/runs/2026-12-09T175520Z_mcp_82d5362.jsonl`; evidence: `evidence/2026-12-09T175520Z_mcp_82d5362/`. **Every verdict awaits human review.** The "first check" column is an AI-assisted look at the stored screenshots and records, not the review itself.

| Child | Verdict | Failed or open checks | What was seen | First check of the evidence |
|---|---|---|---|---|
| TC01 | Fail | E3 | `Thor Hammer`: 6 products, Thor Hammer first, then 5 other hammers | Agrees (record) |
| TC02 | Fail | E3 | `thor hammer`: the same 6; letter case made no difference | Agrees (record) |
| TC03a | Pass | – | `ham`: all 7 hammers, Sledgehammer included | Agrees (record) |
| TC03b | Fail | E2 | `hammer`: 6 products, Sledgehammer missing | Agrees (record) |
| TC04 | Pass | – | No cards; "0 products found for 'zzzz-no-such-tool'" | Agrees (record) |
| TC05a | Pass | – | `  Thor  ` trimmed: caption "Searched for: Thor", Thor Hammer only | Agrees (record) |
| TC05b | Fail | E1, E4, E5 | `%`: no caption, no message, the unfiltered first page stayed listed | Agrees (TC05b.png: `%` in the field, 9 cards, pages 1–3) |
| TC06a | Blocked | E6 not observed | Reset removed the caption and restored the initial 9 cards in order; the agent could not read the field's value from the accessibility snapshot | TC06a.png shows an empty search field, so E6 looks true: **suggest Pass after review** |
| TC06b | Fail | E7, E8 (E6 not observed) | After clearing the field and clicking Search, the "Pliers" caption and its 4 results stayed | Agrees (record) |

Notes for the reviewer:
- TC01 and TC02 fail only through assumption S1 (whole term in the name). If the team decides that a multi-word search may match any word, both become Pass; the exact product was listed first in both.
- E6 cannot be read through the accessibility snapshot. For the next draft, reword it as "the field shows no text in the screenshot", or let the reviewer decide it from the screenshot.
- The search button is labelled "Serch" (UX finding, see Krishna's UX cases).

### Rerun of TC06 after the E6 revision

Run `2026-12-09T185610Z_mcp_85ecf61` (`claude-sonnet-5-5`, operator Karthik, $0.21 for the session).

| Child | Verdict | Checks | Observation | Human check of evidence (draft, for the reviewer) |
|---|---|---|---|---|
| TC06a | Blocked | E6 not judged; E7, E8 true | Reset restored the initial 9 cards in order and removed the caption | The agent reported that the screenshot tool returned no image to it, so the rewording did not help. `TC06a.png` shows an empty search field: E6 looks true, **suggest Pass after review** |
| TC06b | Fail | E7, E8 false (E6 not judged) | After clearing the field and clicking Search, "Searched for: Pliers" and its 4 results stayed | Agrees with the first run (D15) |

**Lesson:** in this runner the agent can save a screenshot but cannot see it, so a check can only be judged from the accessibility snapshot. A check the snapshot cannot show (an empty field's value) stays Blocked and is settled by a person from the screenshot. Rewording the check is not enough; a runner that returns screenshot images to the agent would be.

