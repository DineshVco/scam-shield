// Scam Shield. Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// Check a message, link or file from the command line, using the same engine as the website.
//   node scripts/check.mjs "message text"
//   node scripts/check.mjs --link "https://example.com"
//   node scripts/check.mjs --file path/to/file
import fs from 'node:fs';
import { createEngine } from '../web/engine.js';
import { analyzeLink } from '../web/link.js';
import { analyzeFileBytes } from '../web/file.js';

const K = JSON.parse(fs.readFileSync(new URL('../web/data/knowledge.json', import.meta.url), 'utf8'));
const [flag, ...rest] = process.argv.slice(2);

let r;
if (flag === '--link') r = analyzeLink(rest.join(' '), K);
else if (flag === '--file') r = analyzeFileBytes(rest[0], new Uint8Array(fs.readFileSync(rest[0])));
else r = createEngine(K).analyze([flag, ...rest].join(' '));

console.log(`${String(r.level).toUpperCase()}  score ${r.score}`);
for (const f of r.findings || []) console.log(`  - ${f.id}${f.critical ? ' (critical)' : ''}: ${(f.matched || [f.detail]).filter(Boolean).join(', ')}`);
for (const c of r.combos || []) console.log(`  + combo ${c.id}`);
