// Sus or Safe (formerly Scam Shield). Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// Check a message, link or file from the command line, using the same engine as the website.
//   node scripts/check.mjs "message text"
//   node scripts/check.mjs --link "https://example.com"
//   node scripts/check.mjs --file path/to/file
//   node scripts/check.mjs --country sg "message text"      (sg, gb, au, us or int; works with --link too)
import fs from 'node:fs';
import { createEngine } from '../web/engine.js';
import { analyzeLink } from '../web/link.js';
import { analyzeFileBytes } from '../web/file.js';
import { loadCountry } from './load.mjs';

const args = process.argv.slice(2);
const at = args.indexOf('--country');
const [, code] = at >= 0 ? args.splice(at, 2) : [];
const K = loadCountry(code);
const [flag, ...rest] = args;

let r;
if (flag === '--link') r = analyzeLink(rest.join(' '), K);
else if (flag === '--file') r = analyzeFileBytes(rest[0], new Uint8Array(fs.readFileSync(rest[0])));
else r = createEngine(K).analyze([flag, ...rest].join(' '));

console.log(`${String(r.level).toUpperCase()}  score ${r.score}`);
for (const f of r.findings || []) console.log(`  - ${f.id}${f.critical ? ' (critical)' : ''}: ${(f.matched || [f.detail]).filter(Boolean).join(', ')}`);
for (const c of r.combos || []) console.log(`  + combo ${c.id}`);
