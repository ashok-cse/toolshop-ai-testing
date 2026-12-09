# Product search cases TC01–TC06 (draft 1)

Author: Karthik. Reviewer: Dereck (**review pending**).
Designed from the live site on 9 December 2026 (guest, headless Chrome, 1280×900). What was seen while designing is listed at the end as design notes, not as results.

**OPEN before review:** the PRD's search requirement IDs are not in this repository. The cases cite working requirements SE1–SE4 below; replace them with the PRD IDs once confirmed.

## Shared rules

Working requirements (map to PRD IDs):

| ID | Working requirement | PRD ID |
|---|---|---|
| SE1 | Searching for a term lists every product whose name matches it, and only those. | ? |
| SE2 | Matching ignores letter case and leading or trailing spaces. | ? |
| SE3 | A search with no match says so visibly, without listing products. | ? |
| SE4 | Clearing the search restores the unfiltered listing. | ? |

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
| E6 | The search field is empty |
| E7 | The listing shows the same names, in the same order, as the initial listing |
| E8 | No search caption is shown |

Start each child with OPEN. A child fails if any listed check is false; report every check, so that one failure does not hide another. If the listing cannot be reached, the child is Blocked.

## Cases

| ID | Req. | Steps | Expected | Technique |
|---|---|---|---|---|
| TC01 | SE1 | SEARCH(`Thor Hammer`) | E1, E2, E3: {Thor Hammer} | Positive; exact full name |
| TC02 | SE2 | SEARCH(`thor hammer`) | E1, E2, E3: {Thor Hammer} | Equivalence; letter case |
| TC03a | SE1 | SEARCH(`ham`) | E1, E2, E3: the 7 hammers | Partial term inside words |
| TC03b | SE1 | SEARCH(`hammer`) | E1, E2, E3: the 7 hammers, Sledgehammer included | Whole word that is also part of a word |
| TC04 | SE3 | SEARCH(`zzzz-no-such-tool`) | E1, E4, E5 | Negative; no match |
| TC05a | SE2 | SEARCH(`  Thor  `) (two spaces either side) | E1, E2, E3: {Thor Hammer} | Boundary; surrounding spaces |
| TC05b | SE1, SE3 | SEARCH(`%`) | E1, E4, E5 | Negative; special character |
| TC06a | SE4 | SEARCH(`Pliers`); RESET | E6, E7, E8 | State transition; filtered → unfiltered |
| TC06b | SE4 | SEARCH(`Pliers`); clear the search field; click "Search", wait 3 s | E6, E7, E8 | Empty term after a search |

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
