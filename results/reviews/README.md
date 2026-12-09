# Review records

Run records in `results/runs/` are append-only and are never edited. A person's decision about one of them is a separate **review record** here. `npm run report:summary` shows the two side by side.

Add one with `node scripts/review.mjs` **after looking at the evidence yourself**. A review is a person's judgement.

**AI-assisted records** are allowed if they are labelled: the reviewer name must start with `AI check for` followed by the member's name, and the note must say what the AI looked at. They are not human reviews, and the report must disclose them (PRD 9.1). Ashok's defect links and the superseded records in `ai-check-for-ashok-kumar-meena.jsonl` were made this way on 9 Dec 2026, at his decision.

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
