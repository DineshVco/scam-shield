// Scam Shield. Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// Measure accuracy on the benchmark sets.
//   node scripts/benchmark.mjs            -> dev + holdout summary
//   node scripts/benchmark.mjs --show     -> also list every miss and false alarm
import fs from 'node:fs';
import { createEngine } from '../web/engine.js';

const K = JSON.parse(fs.readFileSync(new URL('../web/data/knowledge.json', import.meta.url), 'utf8'));
const { analyze } = createEngine(K);
const show = process.argv.includes('--show');

export function measure(set) {
  const out = { scam: set.scam.length, legit: set.legit.length, high: 0, medium: 0, missed: [], falseAlarms: [] };
  for (const m of set.scam) {
    const r = analyze(m);
    if (r.level === 'high') out.high++;
    else if (r.level === 'medium') out.medium++;
    if (r.level !== 'high') out.missed.push({ level: r.level, score: r.score, text: m });
  }
  for (const m of set.legit) {
    const r = analyze(m);
    if (r.level !== 'low') out.falseAlarms.push({ level: r.level, score: r.score, rules: r.findings.map((f) => f.id), text: m });
  }
  const correct = out.high + (out.legit - out.falseAlarms.length);
  out.accuracy = correct / (out.scam + out.legit);
  out.warned = (out.high + out.medium) / out.scam;
  return out;
}

const pct = (x) => `${(x * 100).toFixed(1)}%`;
for (const name of ['dev', 'holdout']) {
  const set = JSON.parse(fs.readFileSync(new URL(`../bench/${name}.json`, import.meta.url), 'utf8'));
  const m = measure(set);
  console.log(`${name.padEnd(8)} accuracy ${pct(m.accuracy)} | scams red ${m.high}/${m.scam}, warned ${pct(m.warned)} | false alarms ${m.falseAlarms.length}/${m.legit}`);
  if (show) {
    for (const x of m.missed) console.log(`   miss ${x.level} ${x.score}: ${x.text.slice(0, 90)}`);
    for (const x of m.falseAlarms) console.log(`   FALSE ${x.level} ${x.score} [${x.rules}]: ${x.text.slice(0, 90)}`);
  }
}
