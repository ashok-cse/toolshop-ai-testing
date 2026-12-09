// Review records: people's decisions about automated results, kept apart from the
// append-only run records in results/runs/. See results/reviews/README.md.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './recorder.mjs';

export const DECISIONS = ['confirmed', 'changed', 'superseded'];
export const ROLES = ['reviewer', 'author'];
// PRD 9.3 and 13.2: the causes a failed or blocked result can have.
export const CLASSIFICATIONS = ['application defect', 'locator or synchronization fault', 'AI reasoning error', 'data drift', 'environment blocker', 'unclear requirement', 'unresolved'];
export const STATUSES = ['Pass', 'Fail', 'Blocked'];

const readJsonl = (dir) => existsSync(dir)
  ? readdirSync(dir).filter((f) => f.endsWith('.jsonl')).sort()
    .flatMap((f) => readFileSync(path.join(dir, f), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l)))
  : [];

export const readRuns = () => readJsonl(path.join(ROOT, 'results/runs'));
export const readReviews = () => readJsonl(path.join(ROOT, 'results/reviews'));
export const key = (r) => `${r.run_id} ${r.case_id}`;

/** The latest review by role for each run record: { reviewer, author }. */
export function latestReviews(reviews = readReviews()) {
  const latest = new Map();
  for (const r of [...reviews].sort((a, b) => a.reviewed_at.localeCompare(b.reviewed_at))) {
    latest.set(key(r), { ...latest.get(key(r)), [r.role]: r });
  }
  return latest;
}
