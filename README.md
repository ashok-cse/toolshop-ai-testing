# toolshop-ai-testing

Quality assurance of the Toolshop "with bugs" demo site: an AI agent (Claude) connected to Playwright MCP, plus a small Cypress and Selenium comparison. Course: Software Quality Assurance, WS 2026–27.

| Target | URL |
|---|---|
| Website | https://with-bugs.practicesoftwaretesting.com |
| API | https://api-with-bugs.practicesoftwaretesting.com |

The scripts refuse any other host. Guest use only: no accounts, checkout, payment or load testing.

## Install

Needs Node.js 24 (24.22.1 or newer), Google Chrome, Git and, for MCP runs, Claude Code or Claude Desktop.

```sh
npm ci
```

Tested on 8 December 2026 with macOS 27.2.1, Node 24.22.1, npm 11.19.1, Chrome 158.0.8127.108, Claude Code 2.1.339, Playwright MCP 0.0.86, Cypress 16.5.1 and selenium-webdriver 4.54.0. Other platforms are untested.

## Run

| Command | What it does |
|---|---|
| `npm run test:cypress` | Runs all four comparison scenarios in Chrome (CMP01–CMP04) |
| `npm run test:selenium` | Runs the same four scenarios with Selenium (CMP01–CMP04) |
| `npm run test:cmp02:cypress` | Runs Dereck's TC07 listing/detail comparison in Cypress |
| `npm run test:cmp02:selenium` | Runs Dereck's TC07 listing/detail comparison in Selenium |
| `OPERATOR="Your Name" npm run test:api` | Runs Dereck's twelve read-only API/data/schema cases and saves requests, responses and result records |
| `npm run test:unit` | Checks search/detail/API oracles, pagination and API transport against false-pass cases |
| `npm run typecheck` | Checks the Cypress specs and configuration with TypeScript |
| `OPERATOR="Your Name" node scripts/run-mcp-case.mjs TC19` | Runs a cart case (TC19–TC24) through Claude and Playwright MCP. Uses your Claude account. |
| `npm run report:summary` | Rebuilds `results/SUMMARY.md` from the recorded results |

For an interactive, supervised MCP session, open this folder in Claude Code and approve the `playwright` server from `.mcp.json`. In Claude Desktop, add that same entry to your existing MCP settings.

## Where things are

| Path | Content |
|---|---|
| `docs/setup.md` | Install and MCP connection check for each member |
| `report/sections/`, `presentation/` | Report and presentation drafts per member |
| `docs/team-responsibilities.md` | Who owns, reviews and presents what |
| `docs/test-cases/cart-TC19-TC24.md` | Reviewed cart cases and corrections to the AI draft |
| `docs/comparison-CMP02.md` | Dereck's TC07/FR03 scenario, evidence and integration notes |
| `docs/test-cases/api-API01-API12.md` | Dereck's API case design, contract sources, local assumptions and run instructions |
| `prompts/` | Cart execution prompt (P03) and the P02 refinement experiment |
| `fixtures/comparison-scenarios.json` | Frozen comparison scenarios |
| `evidence/{run-id}/{case-id}/` | Transcripts and screenshots |
| `results/runs/` | One record per attempt, including failures |
| `results/manual/` | Manual verification records |
| `results/reviews/` | Review records; add one with `npm run review` |

Failed attempts are never deleted or retried automatically. Every automated verdict still needs a human reviewer. Contribution rules are in [CONTRIBUTING.md](CONTRIBUTING.md).
