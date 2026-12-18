import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { analyze } from './helpers.js';

// The practice set must stay perfect, so a daily update can never make things worse.
// (The sealed holdout set is only measured by scripts/benchmark.mjs, never tested here.)
const dev = JSON.parse(fs.readFileSync(new URL('../bench/dev.json', import.meta.url), 'utf8'));

test('every scam in the practice set is rated HIGH', () => {
  const missed = dev.scam.filter((m) => analyze(m).level !== 'high');
  assert.deepEqual(missed, []);
});

test('no normal message in the practice set is flagged', () => {
  const flagged = dev.legit.filter((m) => analyze(m).level !== 'low');
  assert.deepEqual(flagged, []);
});
