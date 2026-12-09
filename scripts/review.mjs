// Appends one review record for one run record. Run it yourself after checking the evidence;
// a review is a person's decision. AI-assisted records are allowed only if the reviewer name says so ("AI check for <name>").
// Example:
//   node scripts/review.mjs --run 2026-12-08T215321Z_mcp_nocommit --case TC20a --reviewer "Krishna Kumar" \
//     --decision confirmed --class "application defect" --defects D01 --checked TC20a.png --note "Screenshot shows qty 2"
import { appendFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT } from '../lib/recorder.mjs';
import { CLASSIFICATIONS, DECISIONS, ROLES, STATUSES, key, readRuns } from '../lib/reviews.mjs';

const { values: a } = parseArgs({
  options: {
    run: { type: 'string' }, case: { type: 'string' }, reviewer: { type: 'string' }, role: { type: 'string', default: 'reviewer' },
    decision: { type: 'string' }, status: { type: 'string' }, class: { type: 'string' }, defects: { type: 'string', default: '' },
    checked: { type: 'string', default: '' }, note: { type: 'string', default: '' },
  },
});
const fail = (m) => { console.error(`review: ${m}`); process.exit(1); };
const oneOf = (v, list, name) => list.includes(v) || fail(`--${name} must be one of: ${list.join(', ')}`);

if (!a.run || !a.case) fail('--run and --case are required');
if (!a.reviewer?.trim()) fail('--reviewer (your name) is required');
oneOf(a.role, ROLES, 'role');
oneOf(a.decision, DECISIONS, 'decision');
const record = readRuns().find((r) => key(r) === `${a.run} ${a.case}`);
if (!record) fail(`no run record ${a.run} / ${a.case} in results/runs/`);
// Compare names case-insensitively, with spaces collapsed, and in both directions, so that
// "krishna kumar", "Karthik " or a longer form of the operator's name is still recognised.
const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
const [reviewer, operator] = [norm(a.reviewer), norm(record.operator ?? '')];
if (a.decision !== 'superseded' && a.role === 'reviewer' && operator && (operator.includes(reviewer) || reviewer.includes(operator))) {
  fail('the operator of a run cannot review it (PRD 14.2)');
}

let status = a.decision === 'confirmed' ? record.status : a.status;
if (a.decision === 'confirmed' && a.status && a.status !== record.status) fail(`"confirmed" keeps ${record.status}; use --decision changed to set ${a.status}`);
if (a.decision === 'changed') { oneOf(a.status, STATUSES, 'status'); if (a.status === record.status) fail('status is unchanged; use --decision confirmed'); }
if (a.decision === 'superseded') status = null;
if (status && status !== 'Pass') oneOf(a.class, CLASSIFICATIONS, 'class');
if (a.decision !== 'confirmed' && !a.note.trim()) fail('--note is required to explain a change or a superseded result');
const defects = a.defects.split(',').map((d) => d.trim()).filter(Boolean);
if (defects.some((d) => !/^D\d{2,}$/.test(d))) fail('--defects takes IDs like D01,D03');

const review = {
  run_id: a.run, case_id: a.case, reviewer: a.reviewer.trim(), role: a.role, reviewed_at: new Date().toISOString(),
  decision: a.decision, recorded_status: record.status, status, failure_classification: status && status !== 'Pass' ? a.class : null,
  defect_ids: defects, evidence_checked: a.checked.split(',').map((s) => s.trim()).filter(Boolean), notes: a.note.trim() || null,
};
const dir = path.join(ROOT, 'results/reviews');
mkdirSync(dir, { recursive: true });
const file = path.join(dir, `${review.reviewer.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jsonl`);
appendFileSync(file, JSON.stringify(review) + '\n');
console.log(`${a.case}: ${a.decision}${status ? ` (${status})` : ''} -> ${path.relative(ROOT, file)}`);
