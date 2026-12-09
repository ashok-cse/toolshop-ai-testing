# Setup and MCP connection check (every member, by 11 Dec 2026)

Goal: each member installs the project, connects Claude to Playwright MCP, makes one real browser action and records their versions. This is the PRD entry criterion "Claude demonstrates a real MCP browser action, with saved supporting evidence".

## 1. Install

Needs Node.js 24.22.1 or newer 24.x, Google Chrome, Git, and Claude Code or Claude Desktop.

```sh
git clone git@github.com:ashok-cse/toolshop-ai-testing.git
cd toolshop-ai-testing
npm ci
```

`npm ci` installs the pinned versions and turns on the commit-message hook. Check that the scripted baseline works:

```sh
npm run test:cypress
npm run test:selenium
```

Both should report CMP04 passing. A real failure is a valid result too; do not change the site, host or test to make it pass.

## 2. Connect Playwright MCP

**Claude Code:** run `claude` in the project folder and approve the `playwright` server when asked. It comes from `.mcp.json`. `/mcp` should then list it as connected.

**Claude Desktop:** in Settings → Developer → Edit Config, add this entry to `mcpServers`, keeping your other entries, then restart Claude Desktop:

```json
"playwright": {
  "command": "npx",
  "args": ["@playwright/mcp@0.0.86", "--browser", "chrome", "--isolated"]
}
```

## 3. Make one real browser action

Send this prompt:

> Use the Playwright MCP browser tools to open https://with-bugs.practicesoftwaretesting.com/, take a snapshot, and report the page title and the names of the first three products exactly as shown. Then take a screenshot named mcp-check.png. Do not do anything else.

Check that the reply shows real tool calls (`browser_navigate`, `browser_snapshot`, `browser_take_screenshot`), not only a description.

Save the evidence under `evidence/setup-<your-first-name>/`:
- the screenshot,
- the conversation, exported or copied as text, including the tool calls.

## 4. Record your versions

Copy `results/environment/TEMPLATE.md` to `results/environment/<your-first-name>.md` and fill it in.

```sh
node --version; npm --version; git --version
claude --version
npx cypress --version
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --version   # macOS
```

On Windows, Chrome's version is under `chrome://version`. Open a pull request with the evidence and the versions file; Ashok reviews it.

## Problems

| Symptom | Try |
|---|---|
| `npm ci` complains about the engine | Install Node 24.22.1 or newer 24.x |
| Cypress fails to verify | `npx cypress install`, then `npx cypress verify` |
| Selenium: "session not created" | Update Chrome; Selenium Manager downloads a matching driver |
| MCP server not listed | Claude Code: approve it with `/mcp`. Desktop: check the JSON is valid, then restart |
| Claude describes steps without tool calls | Say so, ask it to use the browser tools, and keep both answers as evidence |

Record anything unresolved in your versions file; it counts as an installation finding for the report.
