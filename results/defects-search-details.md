# Search and product-details defect candidates (Karthik, TC01–TC12)

**Draft.** State of all: **New**. Each needs a reviewer (Dereck) and a human reproduction before it is marked Reproduced. IDs are provisional (SD = search/details); agree the final numbering with Ashok, since `results/defects.md` holds the cart defects D01–D06.
Environment: https://with-bugs.practicesoftwaretesting.com (v5.0 with bugs), headless Chrome via Playwright MCP 0.0.86, 1280×900, guest, 9 Dec 2026.
Run: `2026-12-09T175520Z_mcp_82d5362`; evidence in `evidence/2026-12-09T175520Z_mcp_82d5362/<case>/`. Severity follows PRD 13.2 as the team reads it; suggestions only.

| ID | Title | Cases | Suggested severity | Depends on |
|---|---|---|---|---|
| SD01 | "hammer" misses Sledgehammer, while "ham" finds it | TC03b (TC03a for contrast) | Medium | S1 |
| SD02 | A multi-word search lists products matching any one word ("Thor Hammer" → 6 hammers) | TC01, TC02 | Low | S1; see note |
| SD03 | Searching "%" does nothing: no caption, no message, unfiltered listing | TC05b | Low | – |
| SD04 | Submitting an empty search after a search keeps the old results | TC06b | Low | SE4 reading |
| SD05 | An unknown product ID shows an empty page with no "not found" message | TC07b | Low | D5 |
| SD06 | The "+" and "−" quantity buttons do not change the quantity | TC08a, TC08b | Medium | D2 |

## Details

**SD01.** Steps: OPEN; type `hammer` in the search field; click "Serch"; wait 3 s.
Expected (SE1, S1): all 7 catalog products whose name contains "hammer", Sledgehammer included. Actual: 6 products, Sledgehammer missing. The same search for `ham` lists all 7 (TC03a), so the product is searchable. Design note: the API's `/products/search?q=hammer` also returns 6, so the cause is likely server-side; not established.
Evidence: `TC03/TC03b.png`, `TC03/transcript.jsonl`.

**SD02.** Steps: search `Thor Hammer` (TC01) or `thor hammer` (TC02).
Expected (S1): only Thor Hammer. Actual: 6 products: Thor Hammer first, then Hammer, Claw Hammer with Fiberglass Handle, Court Hammer, Claw Hammer with Shock Reduction Grip, Claw Hammer. **This is a defect only if the team confirms S1** (whole term in the name). If a multi-word search may match any word, it is expected behaviour, but then SD01 also needs a second look, because "Sledgehammer" is still not matched by "hammer".
Evidence: `TC01/TC01.png`, `TC02/TC02.png`.

**SD03.** Steps: search `%`. Expected (SE1, SE3): caption "Searched for: %" and a "no products found" message (no catalog name contains "%"). Actual: the field shows `%`, but no caption, no message, and the unfiltered first page with pages 1–3 stays listed. Whether a request was sent is unknown (the agent could not read network or console). Design note: `<b>x</b>` behaved the same way.
Evidence: `TC05/TC05b.png`.

**SD04.** Steps: search `Pliers` (4 results); clear the field; click "Serch"; wait 3 s.
Expected (SE4): unfiltered listing, no caption. Actual: "Searched for: Pliers" and the same 4 results stay. The reset button ("X") does restore the listing (TC06a), so there is a workaround.
Evidence: `TC06/TC06b.png`, `TC06/transcript.jsonl`.

**SD05.** Steps: open `/#/product/999999` directly. Expected (D5): a visible "not found" style message. Actual: no product data (correct), but only an empty "Reltded products" section; nothing tells the user the product does not exist. The console error count rose from 4 to 8 (messages not read).
Evidence: `TC07/TC07b.png`.

**SD06.** Steps: open Combination Pliers; click "+" once (TC08a), or type 3 and click "−" once (TC08b).
Expected (PD2, D2): 2 in both. Actual: the quantity stays 1 and 3. Typing a quantity works (TC09, TC12), so there is a workaround. Also seen with a scripted click while designing the cases (8 Dec–9 Dec).
Evidence: `TC08/TC08a.png`, `TC08/TC08b.png`, `TC08/transcript.jsonl`.

## Seen, not counted here

- "Reltded products" heading (TC07–TC11), the "Serch" button, and "Add to favourites" covering part of "Add to cart" (TC07a.png): usability findings; pass to Krishna's UX01–UX06 if not already listed there.
- Cart line total `$00.00` in TC12: cart defect D02 (Ashok).
- "Home" links to `#/contact`: already noted in `results/defects.md`.
- 4 console errors on every page load: not inspected (the agent may not read the console). Worth one look in DevTools during MV02.
- On the listing, the Slip Joint Pliers card shows no image (TC05b.png, TC06a.png), while its details page shows one (TC11b). Check by hand before listing it.
