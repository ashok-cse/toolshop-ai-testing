// Runs search, product-details, filter/sort, cart and usability cases through a real AI session connected to Playwright MCP and keeps the raw transcript.
// Usage: OPERATOR="Your Name" [MCP_MODEL=haiku] node scripts/run-mcp-case.mjs TC19 [TC16 ...]
// Executing a reviewed case is step-following and list comparison, so Sonnet is the default;
// set MCP_MODEL (an alias or a model ID) for a cheaper pilot run or a stronger rerun.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { evidenceDir, newRunId, relative, ROOT, writeRecord } from '../lib/recorder.mjs';
import { resolveTargets } from '../lib/targets.mjs';

const { ui } = resolveTargets();
const cases = process.argv.slice(2);
// Each case family has its own prompt, and only the part of its case file before `cut` is
// shown to the agent (later sections hold review notes and observations).
const SUITES = [
  { ids: /^TC0[1-6]$/, prompt: 'prompts/P03-search-details-execution.md', cases: 'docs/test-cases/search-TC01-TC06.md', cut: '## Design notes' },
  { ids: /^TC(0[7-9]|1[0-2])$/, prompt: 'prompts/P03-search-details-execution.md', cases: 'docs/test-cases/product-details-TC07-TC12.md', cut: '## Design notes' },
  { ids: /^TC(19|2[0-4])$/, prompt: 'prompts/P03-cart-execution.md', cases: 'docs/test-cases/cart-TC19-TC24.md', cut: '## Corrections' },
  { ids: /^TC1[3-8]$/, prompt: 'prompts/P03-filter-sort-execution.md', cases: 'docs/test-cases/filter-sort-TC13-TC18.md', cut: '## Open questions' },
  { ids: /^UX0[1-6]$/, prompt: 'prompts/P03-usability-execution.md', cases: 'docs/test-cases/usability-UX01-UX06.md', cut: '## Observations', area: 'Usability' },
];
const suiteOf = (id) => SUITES.find((s) => s.ids.test(id));
const MODEL = process.env.MCP_MODEL || 'claude-sonnet-5-5';
if (!cases.length || cases.some((c) => !suiteOf(c))) throw new Error('Give one or more of TC01-TC24, UX01-UX06');

const mcp = JSON.parse(readFileSync(path.join(ROOT, '.mcp.json'), 'utf8')).mcpServers.playwright;
// No evaluate/run-code tools: the agent must act as a user would.
const TOOLS = ['navigate', 'click', 'type', 'press_key', 'select_option', 'snapshot', 'take_screenshot', 'wait_for', 'find', 'close'].map((t) => `mcp__playwright__browser_${t}`);
const runId = newRunId('mcp');

for (const id of cases) {
  const dir = evidenceDir(runId, id);
  const suite = suiteOf(id);
  const prompt = readFileSync(path.join(ROOT, suite.prompt), 'utf8').replaceAll('{{CASE}}', id)
    + readFileSync(path.join(ROOT, suite.cases), 'utf8').split(suite.cut)[0];
  writeFileSync(path.join(dir, 'prompt.md'), prompt);
  const config = JSON.stringify({ mcpServers: { playwright: { ...mcp, args: [...mcp.args, '--headless', '--viewport-size', '1280x900', '--image-responses', 'omit', '--output-dir', dir] } } });
  const started = new Date();
  // Run in an empty folder so no project or personal instructions influence the session.
  const cwd = mkdtempSync(path.join(tmpdir(), 'mcp-case-'));
  const run = spawnSync('claude', ['-p', '--model', MODEL, '--tools', '', '--strict-mcp-config', '--mcp-config', config, '--setting-sources', 'project',
    '--allowedTools', TOOLS.join(','), '--max-budget-usd', '5', '--verbose', '--output-format', 'stream-json'],
  { cwd, input: prompt, encoding: 'utf8', timeout: 20 * 60_000, maxBuffer: 1 << 28 });
  const ended = new Date();
  // Named screenshots are saved in the session's working folder.
  for (const f of readdirSync(cwd).filter((n) => n.endsWith('.png'))) copyFileSync(path.join(cwd, f), path.join(dir, f));
  const transcript = path.join(dir, 'transcript.jsonl');
  writeFileSync(transcript, run.stdout ?? '');
  if (run.stderr) writeFileSync(path.join(dir, 'stderr.txt'), run.stderr);

  const events = (run.stdout ?? '').split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  const calls = events.filter((e) => e.type === 'assistant').flatMap((e) => e.message.content).filter((c) => c.type === 'tool_use' && c.name.startsWith('mcp__playwright__'));
  const final = events.findLast((e) => e.type === 'result');
  const model = events.find((e) => e.type === 'system' && e.subtype === 'init')?.model ?? 'unknown model';
  let children;
  try {
    children = JSON.parse([...(final?.result ?? '').matchAll(/```json\s*([\s\S]*?)```/g)].at(-1)[1]);
  } catch {
    children = [{ case_id: id, status: 'Blocked', actual_result: `No result block (exit ${run.status}, ${final?.subtype ?? run.error?.message ?? 'no result event'})` }];
  }
  for (const c of children) {
    const unsupported = c.status === 'Pass' && calls.length === 0;
    const shots = (c.screenshots ?? []).map((s) => path.join(dir, path.basename(s)));
    const missing = shots.filter((s) => !existsSync(s)).map((s) => path.basename(s));
    writeRecord({
      run_id: runId, case_id: c.case_id, requirement_ids: c.requirement_ids, testing_area: suite.area ?? 'Functional UI', execution_mode: 'AI agent via Playwright MCP',
      tool: `${mcp.args[0]} / ${model}`, target: ui, started_at: started.toISOString(), ended_at: ended.toISOString(),
      test_data: c.test_data, expected_result: c.expected_result, actual_result: c.actual_result, status: unsupported ? 'Blocked' : c.status,
      evidence_paths: [transcript, ...shots.filter((s) => existsSync(s))].map(relative), tool_call_refs: calls.map((t) => t.id),
      notes: [`checks: ${JSON.stringify(c.checks ?? {})}`, 'Times and tool calls cover the whole parent case. Awaiting human review.', missing.length && `missing screenshots: ${missing}`, unsupported && 'Pass rejected: no browser tool calls', c.notes].filter(Boolean).join(' | '),
    });
    console.log(id, c.case_id, c.status, `${calls.length} MCP calls`);
  }
}
console.log(`Records: results/runs/${runId}.jsonl`);
