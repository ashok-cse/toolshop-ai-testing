# Review records

Run records in `results/runs/` are append-only and are never edited. A person's decision about one of them is a separate **review record** here. `npm run report:summary` shows the two side by side.

Add one with `node scripts/review.mjs` **after looking at the evidence yourself**. A review is a person's judgement: never generate review records with an AI tool or a script loop.

| Option | Meaning |
|---|---|
| `--run`, `--case` | The run record being reviewed, e.g. `2026-12-08T215321Z_mcp_nocommit` and `TC20a` |
| `--reviewer` | Your name. The run's operator cannot review their own run |
| `--role` | `reviewer` (default) for the review itself; `author` to link defects to your own cases. Only `reviewer` counts as reviewed |
| `--decision` | `confirmed` keeps the verdict; `changed` sets a new `--status`; `superseded` means the result should not be counted (for example the old CMP02 search runs, or a pilot) |
| `--class` | Required for Fail and Blocked: one of `application defect`, `locator or synchronization fault`, `AI reasoning error`, `data drift`, `environment blocker`, `unclear requirement`, `unresolved` |
| `--defects` | Defect IDs, e.g. `D01,D03` |
| `--checked` | Evidence you opened, e.g. `TC20a.png,transcript.jsonl` |
| `--note` | Why; required for `changed` and `superseded` |

Example:

```sh
node scripts/review.mjs --run 2026-12-08T215321Z_mcp_nocommit --case TC20a --reviewer "Krishna Kumar" \
  --decision confirmed --class "application defect" --defects D01 --checked TC20a.png \
  --note "Screenshot shows quantity 2, total 28.30, badge 2"
```

Records go to `results/reviews/<your-name>.jsonl`. The latest record per role wins, so to correct a review, add a new one.
