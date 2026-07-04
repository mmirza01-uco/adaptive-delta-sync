// Orchestrator: for each (scenario x seed), builds ONE connectivity trace and
// ONE student answer schedule, then runs all three algorithms against that
// exact same trace+schedule pair (fair A/B/C comparison — only the sync
// strategy differs). Writes raw per-run rows to measurements/results.csv and
// an aggregated comparison table to measurements/summary.md.
'use strict';

const fs = require('fs');
const path = require('path');

const { mulberry32 } = require('./rng');
const { buildTrace } = require('./network-sim');
const { buildAnswerSchedule } = require('./student-sim');
const { SCENARIOS } = require('./scenarios');
const { runDeltaTrial } = require('./delta-client');
const { runFullSyncTrial } = require('./full-sync-client');

const EXAM_DURATION_MS = 60 * 60 * 1000;
const GRACE_MS = 5 * 60 * 1000;
const SYNC_INTERVAL_MS = 15 * 1000;
const LEVEL = 4; // arbitrary — question count (40) is the same across all 10 levels
const SEEDS_PER_SCENARIO = 30;

function runOne(scenarioName, seed) {
  const cfg = SCENARIOS[scenarioName];
  const traceRng = mulberry32(seed * 2 + 1);
  const studentRng = mulberry32(seed * 2 + 2);

  const trace = buildTrace(cfg, traceRng, EXAM_DURATION_MS + GRACE_MS);
  const answerEvents = buildAnswerSchedule(studentRng, LEVEL, EXAM_DURATION_MS);

  const shared = { trace, answerEvents, examDurationMs: EXAM_DURATION_MS, graceMs: GRACE_MS, syncIntervalMs: SYNC_INTERVAL_MS, networkParams: cfg };

  const delta = runDeltaTrial(shared);
  const baselineA = runFullSyncTrial({ ...shared, periodicBeforeDeadline: false });
  const baselineB = runFullSyncTrial({ ...shared, periodicBeforeDeadline: true });

  return [delta, baselineA, baselineB].map((r) => ({ scenario: scenarioName, seed, ...r }));
}

function main() {
  const rows = [];
  for (const scenarioName of Object.keys(SCENARIOS)) {
    for (let seed = 1; seed <= SEEDS_PER_SCENARIO; seed++) {
      rows.push(...runOne(scenarioName, seed));
    }
  }

  const outDir = path.join(__dirname, '..', 'measurements');
  fs.mkdirSync(outDir, { recursive: true });

  writeCsv(path.join(outDir, 'results.csv'), rows);
  writeSummary(path.join(outDir, 'summary.md'), rows);

  console.log(`Wrote ${rows.length} rows across ${Object.keys(SCENARIOS).length} scenarios x ${SEEDS_PER_SCENARIO} seeds x 3 algorithms.`);
}

function writeCsv(filePath, rows) {
  const cols = ['scenario', 'seed', 'algorithm', 'uplinkBytes', 'downlinkBytes', 'attempts', 'successes', 'failures', 'gradedAt', 'gradingFailed', 'totalAnswered', 'preservedOnServer', 'preservedFraction'];
  const lines = [cols.join(',')];
  for (const r of rows) {
    lines.push(cols.map((c) => r[c]).join(','));
  }
  fs.writeFileSync(filePath, lines.join('\n') + '\n');
}

function mean(arr) { return arr.reduce((a, b) => a + b, 0) / arr.length; }

function writeSummary(filePath, rows) {
  const scenarios = Object.keys(SCENARIOS);
  const algorithms = ['delta', 'baselineA_endonly_full', 'baselineB_periodic_full'];
  const labels = { delta: 'Delta-sync', baselineA_endonly_full: 'Baseline A (end-only full)', baselineB_periodic_full: 'Baseline B (periodic full)' };

  let md = '# Measurement Summary — Delta-Sync vs Full-Sync Baselines\n\n';
  md += `Runs: ${SEEDS_PER_SCENARIO} seeds x ${scenarios.length} scenarios x 3 algorithms. `;
  md += `Exam window ${EXAM_DURATION_MS / 60000} min + ${GRACE_MS / 60000} min grace, periodic sync interval ${SYNC_INTERVAL_MS / 1000}s.\n\n`;

  for (const scenarioName of scenarios) {
    md += `## Scenario: ${scenarioName} — ${SCENARIOS[scenarioName].label}\n\n`;
    md += '| Algorithm | Avg uplink bytes | Avg attempts | Success rate | Grading success rate | Avg data preserved | \n';
    md += '|---|---|---|---|---|---|\n';
    for (const algo of algorithms) {
      const subset = rows.filter((r) => r.scenario === scenarioName && r.algorithm === algo);
      const avgUplink = mean(subset.map((r) => r.uplinkBytes));
      const avgAttempts = mean(subset.map((r) => r.attempts));
      const successRate = mean(subset.map((r) => (r.attempts === 0 ? 1 : r.successes / r.attempts)));
      const gradingRate = mean(subset.map((r) => (r.gradingFailed ? 0 : 1)));
      const avgPreserved = mean(subset.map((r) => r.preservedFraction));
      md += `| ${labels[algo]} | ${avgUplink.toFixed(0)} | ${avgAttempts.toFixed(1)} | ${(successRate * 100).toFixed(1)}% | ${(gradingRate * 100).toFixed(1)}% | ${(avgPreserved * 100).toFixed(1)}% |\n`;
    }
    md += '\n';
  }

  fs.writeFileSync(filePath, md);
}

main();
