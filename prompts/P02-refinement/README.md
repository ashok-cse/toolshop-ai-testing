# Prompt refinement experiment (P02, cart cases)

Run on 8 December 2026 in two fresh Claude sessions (`claude-opus-5-5`, no tools). The prompts and responses here are the real, unedited ones; the `.json` files hold the raw session output.

| | Prompt | Response |
|---|---|---|
| Version 1 | [v1-prompt.md](v1-prompt.md) | [v1-response.md](v1-response.md) |
| Version 2 | [v2-prompt.md](v2-prompt.md) | [v2-response.md](v2-response.md) |

## What was weak in version 1, and what changed

| Weakness in response 1 | Change to the prompt | Result in response 2 |
|---|---|---|
| TC22 linked to FR08/FR09 instead of FR10 | Fixed the requirement links | Linked to FR10 |
| TC22 used one of each product, so a total that ignores quantity would pass | Required unequal quantities | Uses 2 × P1 and 1 × P2 |
| TC21c (upper limit) marked Blocked: no sourced maximum | Supplied the field's observed max of 10, as an assumption | Tests 9 and 10 |
| TC24 passed on keeping, resetting or removing | Required a strict rule | 0 and -1 each have a defined outcome |
| Header badge never checked | Required a badge check | Checked as E6/E10 |
| Vague commit step ("leave the field or use the update control, if any") | Required exact keys | "Press Tab" |

Version 2 was still not usable as is. It assumed a working header link to the listing, but "Home" leads to Contact. It also checked every amount in every case, so one fault would have failed all of them. These corrections are in [the reviewed cases](../../docs/test-cases/cart-TC19-TC24.md). Part of the gain comes from giving version 2 more facts about the site, not only from better wording.

## Rubric scores (0 absent, 1 partial, 2 complete)

To be scored by the team after reading both responses.

| Criterion | V1 | V2 | Notes |
|---|---|---|---|
| Source support | | | |
| Requirement linkage | | | |
| Preconditions, data and steps | | | |
| Observable oracle | | | |
| Negative and boundary coverage | | | |
| Reproducibility | | | |
| Permitted scope | | | |
| Evidence discipline | | | |
