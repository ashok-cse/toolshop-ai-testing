import { defineConfig } from 'cypress';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { resolveTargets } from './lib/targets.mjs';
import { evidenceDir, newRunId, relative, verdict, writeRecord } from './lib/recorder.mjs';

const targets = resolveTargets();
const scenarios = JSON.parse(readFileSync('fixtures/comparison-scenarios.json', 'utf8'));
const runId = newRunId('cypress');

export default defineConfig({
  video: false,
  screenshotsFolder: 'test-results/cypress',
  viewportWidth: scenarios.viewport.width,
  viewportHeight: scenarios.viewport.height,
  e2e: {
    baseUrl: targets.ui,
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: false,
    retries: 0,
    defaultCommandTimeout: 15_000,
    expose: { api: targets.api },
    setupNodeEvents(on) {
      // Keyed by scenario ID ({ CMP04: {...} }), so one scenario's data is not recorded under another.
      const testData: Record<string, unknown> = {};
      on('task', { testData(d: Record<string, unknown>) { Object.assign(testData, d); return null; } });
      on('after:spec', (_spec, results) => {
        for (const t of results?.tests ?? []) {
          const id = t.title.at(-1)!.split(' ')[0];
          const s = scenarios[id];
          if (!s) continue;
          const dir = evidenceDir(runId, id);
          const evidence = results.screenshots.filter((x) => path.basename(x.path).includes(id)).map((x) => {
            const to = path.join(dir, path.basename(x.path));
            copyFileSync(x.path, to);
            return relative(to);
          });
          const error = t.displayError ?? '';
          if (error) {
            const f = path.join(dir, 'error.txt');
            writeFileSync(f, error + '\n');
            evidence.push(relative(f));
          }
          writeRecord({
            run_id: runId, case_id: id, requirement_ids: s.requirements, testing_area: 'Functional UI (comparison)',
            execution_mode: 'scripted', tool: `cypress ${CYPRESS_VERSION}`, target: targets.ui,
            started_at: results.stats.startedAt, ended_at: results.stats.endedAt, duration_ms: t.duration,
            test_data: testData[id] ?? null, expected_result: s.expected,
            actual_result: error ? error.slice(0, 1500) : 'All assertions held.',
            status: t.state === 'pending' || t.state === 'skipped' ? 'Blocked' : verdict(t.state === 'passed', error),
            evidence_paths: evidence, notes: `Reuses ${s.case}. Start/end times are for the whole spec; duration_ms is this test.`,
          });
        }
        console.log(`Records: results/runs/${runId}.jsonl`);
      });
    },
  },
});

const CYPRESS_VERSION = JSON.parse(readFileSync('node_modules/cypress/package.json', 'utf8')).version;
