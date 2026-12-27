// Sus or Safe (formerly Scam Shield). Copyright (c) 2026 Dinesh Kumar (Nash), https://github.com/DineshVco/scam-shield
// Released under the PolyForm Noncommercial License 1.0.0 (see LICENSE). No commercial use. If you copy or reuse this code, keep this notice.

// Load one country's scam knowledge for the command-line scripts.
import fs from 'node:fs';
import { HOME, buildKnowledge, isCountry } from '../web/country.js';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));

export function loadCountry(code = HOME) {
  if (!isCountry(code)) throw new Error(`Unknown country "${code}"`);
  if (code === HOME) return read('../web/data/knowledge.json');
  return buildKnowledge(read('../web/data/world.json'), read(`../web/data/countries/${code}.json`));
}
