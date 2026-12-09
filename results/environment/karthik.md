# Environment: Karthik

| Item | Value |
|---|---|
| Date checked | 9 Dec 2026 |
| Operating system and version | macOS 26.6 (build 25G72), Apple silicon |
| Node.js | 24.23.0 (installed with `n` in `~/.n`; the system default is still 26.14.0, see problems) |
| npm | 11.21.3 |
| Git | 2.54.0 (Apple Git-157) |
| Chrome | 158.0.8127.109 |
| Claude client and version | Claude Code 2.1.340 (headless `claude -p` for the MCP check) |
| Model shown, if any | claude-opus-5-5 (from the session transcript) |
| Playwright MCP | 0.0.86 (from `.mcp.json`) |
| Cypress (`npx cypress --version`) | 16.5.1 (binary 16.5.1, Electron 43.8.4) |
| `npm ci` worked? | Yes under Node 24.23.0: 196 packages, 0 vulnerabilities, no engine warning, Cypress verified, typecheck passed. |
| CMP04 Cypress / Selenium result | Pass / Pass on 9 Dec 2026 under Node 24 (runs `2026-12-09T170422Z_cypress_d52eeb6` and `2026-12-09T170442Z_selenium_d52eeb6`, recorded on branch `kartik/product-details`); CMP01 also passed in both |
| MCP check done? Evidence folder | Yes: `evidence/setup-karthik/` (screenshot `mcp-check.png`, raw `transcript.jsonl`, readable `conversation.md`). Three real tool calls: browser_navigate, browser_snapshot, browser_take_screenshot. Reported title "Practice Software Testing - Toolshop - v5.0 with bugs" and first products Combination Pliers, Pliers, Bolt Cutters, matching the snapshot and screenshot. |
| Problems and fixes | 1. Node 26.14.0 was installed system-wide in `/usr/local`, outside the required 24.x; `npm ci` warned `EBADENGINE`. Fixed by installing Node 24.23.0 with `N_PREFIX=$HOME/.n npx n 24.23.0` (no admin rights needed) and putting `~/.n/bin` first on `PATH`. 2. The MCP check ran headless with only the three browser tools allowed, instead of an interactive approval with `/mcp`; the Playwright server came from `.mcp.json` either way. 3. The page snapshot saved by browser_navigate (`page-*.yml`) was taken before the products loaded; the product names are in the browser_snapshot result inside `transcript.jsonl`. |
