// Writes result records in the PRD section 10.3 schema: one JSON line per attempt.
// Automated runs never fill in `reviewer` or decide the cause of a failure; people do.
import { execSync } from 'node:child_process';
import { appendFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function commit() {
  try {
    const sha = execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    const dirty = execSync('git status --porcelain -- . ":!evidence" ":!results"', { cwd: ROOT }).toString().trim();
    return dirty ? `${sha}-dirty` : sha;
  } catch {
    return 'nocommit';
  }
}

export function newRunId(tool) {
  return `${new Date().toISOString().replace(/\.\d+Z$/, 'Z').replace(/:/g, '')}_${tool}_${commit()}`;
}

export function evidenceDir(runId, caseId) {
  const dir = path.join(ROOT, 'evidence', runId, caseId);
  mkdirSync(dir, { recursive: true });
  return dir;
}

// Always '/' so records and Markdown links are the same on Windows and macOS.
export const relative = (p) => path.relative(ROOT, p).split(path.sep).join('/');

export function writeRecord(r) {
  const failed = r.status === 'Fail' || r.status === 'Blocked';
  const record = {
    run_id: r.run_id, case_id: r.case_id, requirement_ids: r.requirement_ids ?? [],
    testing_area: r.testing_area, execution_mode: r.execution_mode, tool: r.tool, target: r.target,
    operator: process.env.OPERATOR ?? null, reviewer: null,
    started_at: r.started_at, ended_at: r.ended_at, duration_ms: r.duration_ms ?? null,
    test_data: r.test_data ?? null, expected_result: r.expected_result, actual_result: r.actual_result,
    status: r.status, failure_classification: failed ? 'unreviewed' : null,
    evidence_paths: r.evidence_paths ?? [], tool_call_refs: r.tool_call_refs ?? [], defect_ids: [],
    retry_of: process.env.RETRY_OF ?? null, notes: r.notes ?? null,
  };
  const dir = path.join(ROOT, 'results', 'runs');
  mkdirSync(dir, { recursive: true });
  appendFileSync(path.join(dir, `${r.run_id}.jsonl`), JSON.stringify(record) + '\n');
}

// Network, browser and precondition problems prevent a verdict; they are not application failures.
export const BLOCKED = /^(?:\w*Error: )?BLOCKED:|ECONNREFUSED|ECONNRESET|ENOTFOUND|ETIMEDOUT|ERR_(?:INTERNET|NAME|CONNECTION)|session not created/m;
export const verdict = (passed, message = '') => (passed ? 'Pass' : BLOCKED.test(message) ? 'Blocked' : 'Fail');
