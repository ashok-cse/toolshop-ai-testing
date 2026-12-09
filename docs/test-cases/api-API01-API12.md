# API01–API12: read-only API, discovery and schema checks

Author: Dereck Boateng. **Draft 1, 9 December 2026; peer review by Ashok pending.**
Prepared and executed with AI assistance. This suite is a scripted API baseline,
not an AI-agent/MCP execution or a manual check. Results are provisional until
the cases, assumptions and recorded evidence have independent review.

## Sources and traceability

- The team file assigns API01–API12 to Dereck, without individual definitions.
  The source PRD table is still absent. These are proposed case definitions;
  reconcile them with the PRD before claiming requirement coverage.
- The deployed [OpenAPI document](https://api-with-bugs.practicesoftwaretesting.com/docs)
  (API 5.0.0, retrieved 9 December) describes public GET operations and field types.
  Selected operations and referenced schemas are frozen in
  [fixtures/api-contract.json](../../fixtures/api-contract.json), with the original
  document's SHA-256. It is an API specification, not the course PRD.
- AR1–AR11 below are **local labels**, not PRD IDs. All execution records use
  `requirement_ids: []` until a source mapping is verified. Search AR8 also depends
  on Kartik's local whole-phrase name-containment assumption S1.

The upstream schemas do not declare required fields. The separate
`local_required_fields` profile makes consumer requirements explicit: identity,
name, description, price, flags, embedded resources and their core fields.
Search uses a separate projection profile requiring only id/name/price, while
checking other advertised fields when present. Catalog/detail require expanded
resources because those cases test cross-resource discovery.
Undocumented `stock`, foreign IDs, `last_page` and `from` are checked under local
discovery/pagination assumptions. Optional advertised fields are checked when
present; extra fields are allowed. This is a bounded schema subset, not a complete
OpenAPI conformance validator.

Two specification gaps are retained rather than silently corrected: the product
detail operation advertises `BrandResponse`, and pagination omits `last_page/from`
while giving URL-like fields integer types. API03 explicitly applies the local
product profile; omitted optional URL fields are not failures. These gaps need
maintainer clarification and do not establish application defects by themselves.

## Cases and independent expectations

Every request uses the allowed API host, `GET` and `Accept: application/json`.
Every case checks the stated HTTP status and JSON content type/parsing. There
are no accounts, mutations, checkout, performance claims or load tests.

| Case | Local label | Action and expected checks | Technique/source |
|---|---|---|---|
| API01 | AR1 | Fetch catalog page 1. HTTP 200; consistent page metadata; product field types, required consumer fields, safe nonnegative cent prices, stock, flags and matching embedded/foreign IDs | Schema/consumer profile; positive |
| API02 | AR2 | Fetch every unfiltered catalog page. Correct page numbers/ranges/lengths; stable totals and page size; total distinct positive product IDs; every product meets the profile | Pagination boundaries and discovery integrity |
| API03 | AR3 | Discover a catalog ID, then fetch its detail. HTTP 200; local product profile; id/name/description/price/stock/relationship IDs and flags agree with the catalog | Cross-endpoint consistency; mutable data limitation |
| API04 | AR4 | Fetch the reserved missing-product ID `999999999`. HTTP 404; nonempty JSON message; no returned product ID | Negative; documented 404; assumes reserved ID remains unused |
| API05 | AR5 | Fetch brands. HTTP 200; nonempty typed array; positive unique IDs and nonempty name/slug | Canonical data discovery/schema |
| API06 | AR6 | Fetch categories. HTTP 200; typed nonempty array; unique positive IDs; nonempty names/slugs; every non-null parent exists; no parent cycles | Nullable boundary and hierarchy integrity |
| API07 | AR7 | Resolve every catalog product's brand/category in the canonical lists. Embedded id/name/slug must agree | Referential integrity across endpoints |
| API08 | AR8 | Search `Thor Hammer`. Valid paginated products; returned IDs equal those independently computed by whole-phrase, case-insensitive name containment in the unfiltered catalog | Positive exact-set oracle; S1 pending |
| API09 | AR8 | Search `thor hammer`. The same independently computed name-containment rule; no extra or missing IDs | Case-insensitive equivalence; S1/SE2 pending |
| API10 | AR9 | Confirm `zzzz-no-such-tool` is absent from the catalog, then search it. No products; total zero; consistent empty page with null range | Negative and empty boundary |
| API11 | AR10 | Fetch `sort=price,asc` across every page. Exact catalog ID and price multisets; finite prices never decrease across page boundaries; ties allowed | Ordering independent of the sort endpoint |
| API12 | AR11 | Discover a populated leaf category and filter `by_category=<id>` across all pages. Exactly the unfiltered catalog members of that category | Partition/filter; leaf avoids descendant ambiguity |

Pagination uses `last_page = max(1, ceil(total/per_page))`, with at most 20 pages.
A valid larger catalog is Blocked by this local coverage limit, not a Fail.
Empty results are a valid page 1 with null `from/to`. Required test data is found
at run time; names, counts, stock and selected IDs are recorded rather than
assumed constant. Search requires an existing whole-phrase match; API10 requires
an absent term. If those preconditions disappear, the corresponding case is
Blocked. The default catalog excludes rentals. API04 therefore does not infer a missing
ID from its maximum. The reserved high ID was observed as 404 during design; if
it is created later, revise the test data after review rather than declaring a
valid resource to be a defect.

## Execution and evidence

```sh
npm run typecheck
npm run test:unit
OPERATOR="Dereck Boateng" npm run test:api
# Explicit partial run, if needed; no implicit retry:
OPERATOR="Dereck Boateng" npm run test:api -- API03 API07
npm run report:summary
```

Use the required Node 24 runtime. Requests run sequentially, with a 20-second
transport timeout, no retries and redirects disabled. The host/route guard stops
misconfiguration before a request. No test follows a redirect off the allowed
host. An invalid command or missing operator exits before recording a run.

Each attempted case appends a PRD-schema-compatible record under `results/runs/`.
`evidence/<run-id>/<case-id>/` holds numbered request/response metadata, verbatim
response bodies and `checks.json`. Catalog prerequisites are cached for that
run; dependent case records link the original evidence files, so they can be
inspected without repeating the request. Timings are per case and may include
discovery; cached and uncached cases are not a performance comparison.

HTTP/status/schema/assertion disagreements are Fail. Network/timeout failures
and an unusable discovery prerequisite are Blocked. A malformed response from
the feature being tested is Fail, not missing evidence. The runner continues to
record later cases after either verdict, exits nonzero for any Fail/Blocked,
leaves reviewers empty and causes unreviewed, and does not modify prior attempts.
Saved response bodies should be inspected alongside checks before accepting a
verdict; data drift and unconfirmed assumptions are alternatives to a defect.

Twelve new unit regressions cover missing/nested fields, invalid money, nullable
parents, malformed/empty pages, cross-page duplicate IDs, drifting totals,
truncated pages, bounded traversal, extra/missing result members, sorting,
canonical references, target guards, redirect handling and transport evidence.
Together with the existing thirteen oracle checks, all 25 pass.

## Execution status

Both attempts are retained, with blank reviewers and unreviewed causes:

| Run / implementation | Pass | Fail | Blocked | Interpretation |
|---|---|---|---|---|
| `2026-12-09T203250Z_api_323816a` / `323816a` | 9 | 3 | 0 | API04 used a real rental ID; API08/API09 required catalog expansions from search as well as exact membership. These design problems do not establish three application defects. |
| `2026-12-09T203857Z_api_51fe159` / `51fe159` | 10 | 2 | 0 | API04 uses the reserved missing ID; search uses its projection profile. API08/API09 still fail exact membership. This explicit full-suite rerun links the first attempt through `retry_of`. |

Default catalog: 26 non-rental products across three pages. API03 matched
Combination Pliers, ID 1, price 14.15. API04's first ID 27 returned the rental
Excavator, which explains the invalid absence assumption; the corrected reserved
ID returned 404. API08/API09 expected only ID 9, but received IDs 6, 7, 8, 9, 11
and 12. Both failures depend on the whole-phrase assumption S1. API11 returned
all 26 catalog products in ascending price order, 4.92 through 125.23. API12's
selected leaf was Hammer (ID 3), returning the seven expected product IDs.

The code, assertions and raw evidence remain available for Ashok's review. The
first result rows are not rewritten or presented as confirmed defects. See
[Dereck's report](../../report/sections/dereck.md), sections E and F, for the
outcomes and P04 author analysis.
