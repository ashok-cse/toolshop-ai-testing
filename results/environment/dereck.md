# Environment: Dereck Boateng

Checked 9 December 2026 with AI assistance. This records the actual environment;
the required interactive MCP browser check is **not complete**.

| Item | Value |
|---|---|
| Date checked | 9 December 2026 |
| Operating system and version | macOS 26.3, build 25D125, Apple silicon |
| Node.js | 24.24.0, installed task runtime under `/tmp/node-v24.24.0-darwin-arm64/bin`; commands explicitly prepend it to PATH |
| npm | 11.21.3 |
| Git | 2.50.1 (Apple Git-155) |
| Chrome | 158.0.8127.109 |
| Required interactive client/version | Not installed on this machine; checked PATH and standard installation locations |
| Model shown, if any | No model session run for this setup check; direct scripted MCP transport under Codex |
| Playwright MCP | Package 0.0.86 from the lockfile/config; initialization reports bundled Playwright server 1.66.0-alpha-2026-11-18 |
| Cypress | Package/binary 16.5.1; Electron 43.8.4; bundled Node 24.22.1 |
| `npm ci` worked? | Yes under Node 24.24.0: 196 packages added, 197 audited, zero vulnerabilities; log in `evidence/setup-dereck/install.txt` |
| CMP04 Cypress / Selenium result | Pass / Pass in Dereck's recorded integration runs `2026-12-09T184534Z_cypress_0004e28` and `2026-12-09T184534Z_selenium_0004e28`; those full suites also retain CMP01/CMP03 failures |
| API result | Corrected scripted run `2026-12-09T203857Z_api_51fe159`: 10 Pass, 2 Fail, 0 Blocked; provisional, awaiting independent review |
| MCP check done? Evidence folder | **Blocked, not done.** `evidence/setup-dereck/` contains installation output, server/tool discovery and the failed direct-transport transcript. No successful browser action or screenshot is claimed |
| Problems and fixes | Node 24 is selected explicitly. The direct MCP transport initialized and listed tools, then ENOSPC interrupted saving the navigate response; no page observation was retained. The required interactive client is also unavailable. Free disk space and complete the documented client/browser check before marking setup done |

The saved helper is a supplemental direct stdio check, not an interactive agent
session and not manual verification. The evidence cannot establish the course's
client-connected real-browser entry criterion. Follow `docs/setup.md` once the
client and disk-space issues are resolved; retain this failed attempt separately.
