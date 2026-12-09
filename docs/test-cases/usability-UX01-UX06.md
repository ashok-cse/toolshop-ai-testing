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

## Observations from stored evidence (candidates, not yet check results)

Source: run `2026-12-08T215321Z_mcp_nocommit`, folder `TC19/` (snapshots `page-*.yml`, `TC19.png`), and the CMP03 screenshots. Each needs to be confirmed in the UX run before it counts.

| Check | Where | Observed | Suggested severity | Evidence |
|---|---|---|---|---|
| UX01 | Header | Nav link "Contakt" | Minor | `page-2026-12-08T21-53-25-603Z.yml` |
| UX01 | L, sidebar | Heading "Sorth" | Minor | same |
| UX01 | L, search | Search button labelled "Serch" (the heading above it reads "Search") | Minor | same |
| UX01 | P | Heading "Reltded products" | Minor | `page-2026-12-08T21-53-49-672Z.yml` |
| UX01 | P | Alert "Oeps, something went wrong." (also UX04) | Minor (text) | same |
| UX02 | Header | "Home" links to `#/contact`, same as "Contakt" (noted in `defects.md`, not counted there) | Moderate | `page-2026-12-08T21-53-25-603Z.yml` |
| UX03 | L | "Price (Low - High)" lists prices from high to low (CMP03; every sort label is the reverse of its value) | Major | CMP03 screenshots in `evidence/2026-12-09T170015Z_selenium_8e79a00-dirty/` and `evidence/2026-12-09T171457Z_cypress_df1048d/` |
| UX03 | L | Slider shows 1–100 while $100.79–$125.23 products are listed (TC15a) | Moderate | same screenshots |
| UX03 | L | Some cards show an "ECO" badge and some do not (e.g. Circular Saw, Belt Sander, Cordless Drill 24V have none), yet the API's eco filter returned all 26 products on 9 Dec. Badge and filter may disagree | Minor; check against the data first | `evidence/2026-12-09T172941Z_mcp_eb6ebaf-dirty/TC16/TC16.png` |
| UX04 | P | "Oeps, something went wrong." after a successful Add to cart (= D06) | Moderate | `page-2026-12-08T21-53-49-672Z.yml` |
| UX04 | C | Quantity 0 and -1 accepted without a message (= D04, D05) | Linked, not counted again | `evidence/2026-12-09T052004Z_mcp_nocommit/TC24/` |
| UX05 | L | Sort select has no name (`combobox`); its first option is empty | Moderate | `page-2026-12-08T21-53-25-603Z.yml` |
| UX05 | L | Search field has no name (`textbox`); clear button is named only "X" | Moderate | same |
| UX05 | L | Price handles are named "ngx-slider" and "ngx-slider-max" | Moderate | same |
| UX05 | P | Quantity "minus" button has an empty name; quantity field has no name | Moderate | `page-2026-12-08T21-53-49-672Z.yml` |
| UX05 | C | Remove button has no name; its column header reads "Total", the same as the line-total column; one header is empty | Moderate | last `page-*.yml` in the folder (cart) |
| UX05 | C | Header cart link is named "cart" with the count only as a number | Minor | same |
| UX05 | Header | Logo is a broken image on every page (console: 404 for `/broken.png`) | Moderate | every cart screenshot, e.g. `evidence/2026-12-08T215321Z_mcp_nocommit/TC20/TC20b.png`; `console-*.log` |
| UX06 | L | Not observed yet. An earlier run found an empty listing after 3 s (see TC13–TC18 OPEN step), so check whether a loading indicator is shown | — | — |

Related, not usability: every cart line total reads `$00.00` (D02); the value also has a malformed leading zero.

## Execution plan

1. Run UX01–UX06 through MCP once the filter/sort execution prompt exists (`run-mcp-case.mjs` currently accepts only TC19–TC24; agree the change with Ashok). Each check takes one fresh browser, a snapshot per page and a screenshot per issue.
2. Confirm at least one issue by hand in a normal browser for the usability and manual summary.
3. Move confirmed issues with severity Moderate or higher into `results/defects.md` as D07 onwards, after review.

## Open questions for the reviewer

1. Do the proposed titles match the PRD's UX01–UX06? If not, which observations move where?
2. Should UX05 count each unnamed control as a separate issue, or one issue per page?
3. Is the ECO badge in scope, or should it wait until someone covers the eco-friendly filter?
