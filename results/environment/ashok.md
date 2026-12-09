# Environment: Ashok Kumar Meena

| Item | Value |
|---|---|
| Date checked | 8–9 Dec 2026 |
| Operating system and version | macOS 27.2.1 |
| Node.js | 24.22.1 |
| npm | 11.19.1 |
| Git | 2.56.0 |
| Chrome | 158.0.8127.108 |
| Claude client and version | Claude Code 2.1.339 (headless sessions started by `scripts/run-mcp-case.mjs`) |
| Model shown, if any | claude-opus-5-5 (from the session transcripts) |
| Playwright MCP | 0.0.86 (from `.mcp.json`) |
| Cypress (`npx cypress --version`) | 16.5.1 |
| `npm ci` worked? | Yes, from a clean clone of `main` on 9 Dec 2026 (hook enabled, typecheck passed). Another member must still repeat this on their machine. |
| CMP04 Cypress / Selenium result | Pass / Pass (8 Dec 2026) |
| MCP check done? Evidence folder | Yes: TC19–TC24 runs in `evidence/*_mcp_*` |
| Problems and fixes | The Mac sleeping with the lid closed stalled MCP runs. Run on power with the lid open, using `caffeinate -dis`. |
