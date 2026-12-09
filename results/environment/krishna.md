# Environment: Krishna Kumar

| Item | Value |
|---|---|
| Date checked | 9 Dec 2026 |
| Operating system and version | Windows 11 Home Single Language 10.0.26300 |
| Node.js | 24.22.3 (installed on 9 Dec with `winget install OpenJS.NodeJS.24`; the winget default "LTS" package is Node 26, which the project's `engines` field rejects) |
| npm | 11.19.1 |
| Git | 2.56.1.windows.1 |
| Chrome | 159.0.8154.58 (Ashok's baseline used 158.0.8127.108) |
| Claude client and version | Claude Code 2.1.340 |
| Model shown, if any | claude-opus-5-5 (from the MCP transcripts) |
| Playwright MCP | 0.0.86 (from `.mcp.json`) |
| Cypress (`npx cypress --version`) | 16.5.1 (binary 16.5.1, Electron 43.8.4) |
| `npm ci` worked? | Partly. Packages installed from `main`, but the Cypress binary download hung: `%TEMP%\cypress-*.zip` stayed at 0 bytes for about 40 minutes. I stopped it and ran `npx cypress install`, which then succeeded and verified. Because `npm ci` was stopped, its `prepare` step did not run; I enabled the hook by hand with `git config core.hooksPath .githooks`. |
| CMP04 Cypress / Selenium result | Pass / Pass (9 Dec 2026; runs `2026-12-09T171457Z_cypress_df1048d`, `2026-12-09T170015Z_selenium_8e79a00-dirty`) |
| MCP check done? Evidence folder | Yes, 9 Dec 2026, through `scripts/run-mcp-case.mjs`: real browser actions in runs `2026-12-09T172941Z_mcp_eb6ebaf-dirty` (TC16, 26 browser calls), `2026-12-09T173114Z_mcp_bdf1736` and `2026-12-09T174518Z_mcp_1438621-dirty`. No separate `evidence/setup-krishna/` folder. |
| Problems and fixes | 1. Node.js was missing (see above). 2. The Cypress binary download hung (see above). 3. Git warns that LF will be replaced by CRLF in new text files on Windows; no effect on the tests seen so far. 4. After Node.js was installed, it was still not on the shell's PATH (`node` not found), so the Playwright MCP server could not start in Claude Code. Fix: add `C:\Program Files\nodejs` to PATH (done per command during the runs). |
