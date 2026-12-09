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
      // Leave enough room for the 1280x900 app viewport and the Cypress runner;
      // otherwise headless Chrome clips viewport screenshots vertically.
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.name === 'chrome' && browser.isHeadless) {
          launchOptions.args.push('--window-size=1600,1200', '--force-device-scale-factor=1');
        }
        return launchOptions;
      });
      // Keyed by scenario ID ({ CMP04: {...} }), so one scenario's data is not recorded under another.
      const testData: Record<string, unknown> = {};
      const observations = new Map<string, { actual: unknown; evidence: string }>();
      on('task', {
        testData(d: Record<string, unknown>) { Object.assign(testData, d); return null; },
        observation({ case_id, actual }: { case_id: string; actual: unknown }) {
          if (!scenarios[case_id]) throw new Error(`Unknown comparison scenario: ${case_id}`);
          const file = path.join(evidenceDir(runId, case_id), 'observed.json');
          writeFileSync(file, JSON.stringify(actual, null, 2) + '\n');
          observations.set(case_id, { actual, evidence: relative(file) });
          return null;
        },
      });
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
          const observation = observations.get(id);
          if (observation) evidence.push(observation.evidence);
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
            actual_result: error ? error.slice(0, 1500) : observation ? JSON.stringify(observation.actual) : 'All assertions held.',
            status: t.state === 'pending' || t.state === 'skipped' ? 'Blocked' : verdict(t.state === 'passed', error),
            evidence_paths: evidence, notes: `Reuses ${s.case}. Start/end times are for the whole spec; duration_ms is this test.`,
          });
          observations.delete(id);
          delete testData[id];
        }
        console.log(`Records: results/runs/${runId}.jsonl`);
      });
    },
  },
});

const CYPRESS_VERSION = JSON.parse(readFileSync('node_modules/cypress/package.json', 'utf8')).version;
